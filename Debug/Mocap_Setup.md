# Motion-capture setup (mocap_exp branch)

The lab's motion-capture system gives the drone its **position, height and heading** indoors. The **clearance**
still comes only from the camera and the ArUco markers, as the brief requires. Software: `flight/mocap.py`,
parameters: `ardupilot/params_pushpak.parm` (this branch), link settings: `config/mocap.yaml`.

```
Motive PC --(NatNet, lab Wi-Fi)--> Raspberry Pi 4 (flight/mocap.py) --(TELEM2, MAVLink)--> Pixhawk EKF
                                   VISION_POSITION_ESTIMATE, 50+ Hz
```

Written for OptiTrack (Motive + NatNet). For a Vicon lab, the same `flight/mocap.py` structure applies, but the
receive part changes (Vicon DataStream SDK or VRPN). Tell us which system the lab has.

---

## 1. On the drone (battery unplugged)

1. Stick **4–5 reflective markers** on the frame top and arms in an **asymmetric** pattern (no two distances the
   same), at least 3 cm from the props. Not on the camera mount.
2. **Remove the TF-Luna** (or cover its lens). Its 850 nm laser shows up as a marker in the mocap cameras.
3. Cover any shiny surface that reflects infrared (bare aluminium, glossy stickers) with matte tape.

## 2. In Motive

1. Calibrate the cameras (wanding + ground plane) as the lab normally does.
2. Put the drone **on the course's start mark, nose pointing along the course**.
3. Select the drone's markers → **Create Rigid Body**. Note its **Streaming ID** (put it in `config/mocap.yaml`).
4. **Streaming** settings (Edit → Settings → Streaming):
   - Broadcast frame data: **on**; Rigid bodies: **on**
   - Local interface: the lab network address of the Motive PC (not loopback)
   - Up axis: **Y up** (the default; `flight/mocap.py` converts Y-up to NED)
   - Transmission type: multicast or unicast, and set `multicast:` in `config/mocap.yaml` to match.
5. Check that the rigid body is tracked everywhere over the course, **down to the floor**, and while the drone is
   over the tallest box. The drone flies only 10–20 cm above the surfaces, so low camera angles matter.

## 3. On the Raspberry Pi 4

1. Join the **lab Wi-Fi** (same subnet as the Motive PC; 5 GHz if possible). Test with `ping <Motive PC>`.
2. Copy **`NatNetClient.py`, `DataDescriptions.py`, `MoCapData.py`** from the OptiTrack **NatNet SDK**
   (`samples/PythonClient/`) into `third_party/natnet/` in the repo.
3. Edit `config/mocap.yaml`: `server_ip`, `client_ip` (the Pi's address), `multicast`, `rigid_body_id`.
4. Firewall: NatNet uses UDP ports **1510** (commands) and **1511** (data).

## 4. Pixhawk parameters (QGC, battery unplugged)

Load `ardupilot/params_pushpak.parm` **twice with a reboot in between** (the `VISO_*` parameters appear only after
`VISO_TYPE` is set and the board rebooted). The mocap-specific values:

| Parameter | Value | Why |
|---|---|---|
| `VISO_TYPE` | 1 | Position from the companion over MAVLink |
| `EK3_SRC1_POSXY` / `POSZ` / `YAW` | 6 / 6 / 6 | Horizontal position, height and heading from the mocap |
| `EK3_SRC1_VELXY` / `VELZ` | 0 / 0 | No velocity source (the EKF derives it) |
| `COMPASS_USE`, `COMPASS_USE2`, `COMPASS_USE3` | 0 | Indoor compass interference; the mocap gives the heading |
| `GPS1_TYPE`, `FLOW_TYPE` | 0 | Neither exists indoors |
| `VISO_DELAY_MS` | 10 | Mocap + Wi-Fi delay. Measure it and adjust |
| `VISO_POS_M_NSE` / `VISO_YAW_M_NSE` | 0.02 / 0.05 | Trust the mocap |

## 5. Checks before flying (in this order)

1. **Battery unplugged**, Pi on a USB-C supply: start `python -m flight.main` with the drone on the start mark.
   In QGC's MAVLink Inspector, `VISION_POSITION_ESTIMATE` arrives at 50+ Hz and `LOCAL_POSITION_NED` exists.
2. Carry the drone 1 m along the course, then 0.5 m to the right, then lift it 30 cm: QGC's local position must
   show **+x, then +y, then −z**, within a few cm of a tape measure. A sign or axis swap here means the
   Y-up conversion or the rigid-body orientation is wrong: fix it before arming.
3. Turn the drone 90° to the right by hand: the heading must increase by 90°.
4. **Infrared interference check:** with the mocap running, look at the OV9281 images (`rpicam-still`). The
   OV9281 has **no IR-cut filter**, and the mocap strobes are 850 nm. If the image flickers or washes out, lower
   the mocap strobe/exposure, shorten the camera exposure, or fit an M12 IR-cut (650 nm) filter, then repeat the
   ArUco distance bench test (§7 step 4 of Indoor_Autonomy_ArUco.md).
5. Battery in, props on, net closed: **Loiter** hover with the RC in hand. It must hold within ~5 cm for 30 s.
6. Then the GUIDED mission over the course (20 → 15 → 10 cm).

## 6. References

- ArduPilot, OptiTrack for Non-GPS Navigation: https://ardupilot.org/copter/docs/common-optitrack.html
- ArduPilot, Non-GPS Position Estimation: https://ardupilot.org/dev/docs/mavlink-nongps-position-estimation.html
- ArduPilot, Using a Vicon indoor positioning system: https://ardupilot.org/copter/docs/common-vicon-for-nongps-navigation.html
- OptiTrack NatNet SDK (Python sample client): https://optitrack.com/downloads/developer-tools.html
