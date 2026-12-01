"""Mocap position source: Motive Y-up -> NED conversion, course frame from the first pose, SITL stand-in stream."""
import math
import time

import numpy as np
import pytest

from clearance_sources import load_config
from flight.mocap import CourseFrame, MocapPositionSource, quat_to_R, yup_to_ned
from flight.position_sources import make_position_source


def quat_about_y(theta):
    """Rotation about Motive's +Y (up) axis, quaternion (x, y, z, w)."""
    return (0.0, math.sin(theta / 2), 0.0, math.cos(theta / 2))


def test_quaternion_matrix_is_a_rotation():
    R = quat_to_R(0.1, -0.3, 0.2, 0.9)
    assert np.allclose(R @ R.T, np.eye(3)) and np.isclose(np.linalg.det(R), 1.0)


def test_yup_position_maps_to_ned():
    # Motive: X north, Y up, Z east (right-handed, Y-up). 1 m north, 0.5 m up, 2 m east.
    n, e, d, yaw = yup_to_ned((1.0, 0.5, 2.0), (0, 0, 0, 1))
    assert (n, e, d) == (1.0, 2.0, -0.5) and yaw == 0.0


@pytest.mark.parametrize("deg", [30, -45, 120])
def test_turning_left_about_up_is_negative_ned_yaw(deg):
    """A positive rotation about +Y (up) turns X towards -Z (west): counter-clockwise seen from above,
    which is a NEGATIVE NED yaw."""
    _, _, _, yaw = yup_to_ned((0, 0, 0), quat_about_y(math.radians(deg)))
    assert math.isclose(yaw, -math.radians(deg), abs_tol=1e-9)


def test_course_frame_from_the_first_pose():
    f = CourseFrame()
    # drone on the start mark at (2, 3) facing north-east (yaw +45 deg NED)
    assert f(2.0, 3.0, -0.1, math.radians(45)) == pytest.approx((0, 0, 0, 0))
    s = math.sqrt(0.5)
    x, y, z, yaw = f(2.0 + s, 3.0 + s, -0.4, math.radians(45))       # 1 m straight ahead, 30 cm up
    assert x == pytest.approx(1.0) and y == pytest.approx(0.0) and z == pytest.approx(-0.3) and yaw == pytest.approx(0)
    x, y, _, yaw = f(2.0 - s, 3.0 + s, -0.1, math.radians(60))       # 1 m to the right of the course line, turned right
    assert x == pytest.approx(0.0, abs=1e-9) and y == pytest.approx(1.0) and yaw == pytest.approx(math.radians(15))


class FakeSitlVehicle:
    ground_truth = True

    def __init__(self):
        self.sent = []
        self.t0 = time.monotonic()

    def true_pose(self):
        t = time.monotonic() - self.t0
        return (0.2 * t, 0.0, -0.3, 0.0, 0.0, 0.0)

    def send_vision_position(self, x, y, z, yaw, t, **_):
        self.sent.append((time.monotonic(), t, x, y, z, yaw))


def test_sim_stream_rate_latency_and_noise():
    cfg = load_config("10cm")
    v = FakeSitlVehicle()
    src = make_position_source("mocap", cfg, v, None, seed=1)
    assert isinstance(src, MocapPositionSource) and src.sim
    src.start()
    time.sleep(1.0)
    src.stop()
    assert 40 <= len(v.sent) <= 55                                     # ~50 Hz
    delays = [now - t for now, t, *_ in v.sent]
    assert 0.009 <= np.median(delays) < 0.03                           # ~10 ms latency
    z = np.array([s[4] for s in v.sent])
    assert np.std(z) < 0.003 and abs(z.mean() + 0.3) < 0.002          # mm-level noise
