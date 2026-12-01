"""Horizontal position, height and heading from the lab's motion-capture system (mocap_exp branch).

    mocap PC (OptiTrack Motive, NatNet streaming) --Wi-Fi--> Pi 4 (this module) --TELEM2--> Pixhawk
                                                             VISION_POSITION_ESTIMATE (VISO_TYPE 1)

Real lab (bridge without ground truth): OptiTrack's official Python NatNet client (NatNetClient.py,
DataDescriptions.py, MoCapData.py from the NatNet SDK's samples/PythonClient folder, copied into
third_party/natnet/; see Debug/Mocap_Setup.md) delivers the drone's rigid body. Motive streams Y-up by default:
    north = X, east = Z, down = -Y            (Motive X axis = the course direction is NOT required, see below)
The course frame is the drone's pose when the first sample arrives: put the drone on the start mark facing the
course before starting the Pi, so x = along the course, y = right, z = down from the gear on the floor.

SITL (bridge with ground_truth): the simulator's true pose stands in for the mocap, with a mocap-like 1 mm / 0.2 deg
noise, 10 ms latency, at 50 Hz.

Only the drone's STATE comes from the mocap (allowed by the brief: "other sensors for general state estimation").
The clearance stays vision-only (clearance_sources/aruco.py); mocap heights are used for scoring only.
"""
from __future__ import annotations

import math
import sys
import threading
import time
from collections import deque
from pathlib import Path

import numpy as np
import yaml

CONFIG_PATH = Path(__file__).resolve().parent.parent / "config" / "mocap.yaml"
NATNET_DIR = Path(__file__).resolve().parent.parent / "third_party" / "natnet"


def quat_to_R(qx: float, qy: float, qz: float, qw: float) -> np.ndarray:
    n = math.sqrt(qx * qx + qy * qy + qz * qz + qw * qw) or 1.0
    x, y, z, w = qx / n, qy / n, qz / n, qw / n
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def yup_to_ned(position, quat_xyzw) -> tuple[float, float, float, float]:
    """Motive Y-up (X, Y up, Z) position + rigid-body quaternion -> (north, east, down, yaw NED).
    Yaw = heading of the rigid body's local +X axis (create the rigid body with the drone's nose along +X)."""
    x, y, z = position
    fwd = quat_to_R(*quat_xyzw) @ np.array([1.0, 0.0, 0.0])
    return x, z, -y, math.atan2(fwd[2], fwd[0])


class CourseFrame:
    """Mocap NED -> course frame, fixed by the first pose (drone on the start mark, facing the course)."""

    def __init__(self):
        self.origin = None

    def __call__(self, n, e, d, yaw):
        if self.origin is None:
            self.origin = (n, e, d, yaw)
        n0, e0, d0, y0 = self.origin
        c, s = math.cos(y0), math.sin(y0)
        dn, de = n - n0, e - e0
        rel_yaw = math.atan2(math.sin(yaw - y0), math.cos(yaw - y0))
        return c * dn + s * de, -s * dn + c * de, d - d0, rel_yaw


class MocapPositionSource:
    """start() -> streams the drone's pose to the autopilot until stop()."""

    def __init__(self, cfg: dict, vehicle, clearance_source=None, seed: int = 0, rate_hz: float = 50.0,
                 latency_s: float = 0.010, noise_pos_m: float = 0.001, noise_yaw_deg: float = 0.2,
                 config_path: Path = CONFIG_PATH, **_):
        self.vehicle = vehicle
        self.sim = bool(getattr(vehicle, "ground_truth", False))
        self.rate, self.latency = rate_hz, latency_s
        self.noise_pos, self.noise_yaw = noise_pos_m, math.radians(noise_yaw_deg)
        self.rng = np.random.default_rng(seed + 500)
        self.conf = yaml.safe_load(Path(config_path).read_text()) if Path(config_path).exists() else {}
        self.frame = CourseFrame()
        self.sent = 0
        self.dropped = 0
        self._run = False
        self._q: deque = deque()
        self._client = None

    # -- common --
    def _send(self, t_cap: float, x: float, y: float, z: float, yaw: float):
        self.vehicle.send_vision_position(x, y, z, yaw, t_cap)
        self.sent += 1

    # -- SITL stand-in --
    def _sim_loop(self):
        period = 1.0 / self.rate
        nxt = time.monotonic()
        while self._run:
            now = time.monotonic()
            try:
                x, y, z, _, _, yaw = self.vehicle.true_pose()
                n = self.rng.normal(0.0, self.noise_pos, 3)
                self._q.append((now, x + n[0], y + n[1], z + n[2], yaw + self.rng.normal(0.0, self.noise_yaw)))
            except RuntimeError:
                self.dropped += 1
            while self._q and self._q[0][0] <= now - self.latency:
                self._send(*self._q.popleft())
            nxt += period
            time.sleep(max(0.0, nxt - time.monotonic()))

    # -- real mocap (OptiTrack NatNet) --
    def _on_rigid_body(self, body_id, position, rotation):
        if body_id != int(self.conf.get("rigid_body_id", 1)):
            return
        t = time.monotonic()
        n, e, d, yaw = yup_to_ned(position, rotation)
        x, y, z, rel_yaw = self.frame(n, e, d, yaw)
        self._send(t, x, y, z, rel_yaw)

    def _start_natnet(self):
        sys.path.insert(0, str(NATNET_DIR))
        try:
            from NatNetClient import NatNetClient            # OptiTrack NatNet SDK, samples/PythonClient
        except ImportError as e:
            raise RuntimeError(f"OptiTrack NatNetClient.py not found in {NATNET_DIR} (see Debug/Mocap_Setup.md)") from e
        c = NatNetClient()
        c.set_client_address(self.conf.get("client_ip", "0.0.0.0"))
        c.set_server_address(self.conf.get("server_ip", "127.0.0.1"))
        c.set_use_multicast(bool(self.conf.get("multicast", True)))
        c.rigid_body_listener = self._on_rigid_body
        try:
            ok = c.run("d")                                      # SDK 4.1+: thread option
        except TypeError:
            ok = c.run()                                         # SDK 4.0
        if ok is False:
            raise RuntimeError("NatNet client could not start (server IP / network?)")
        self._client = c

    def start(self):
        self._run = True
        if self.sim:
            threading.Thread(target=self._sim_loop, daemon=True).start()
        else:
            self._start_natnet()

    def stop(self):
        self._run = False
        if self._client is not None:
            try:
                self._client.shutdown()
            except Exception:                                    # noqa: BLE001
                pass

    def stats(self) -> dict:
        return {"pos_msgs_sent": self.sent, "mocap_dropped": self.dropped}
