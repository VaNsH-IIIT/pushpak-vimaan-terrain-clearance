# ArduCopter SITL: ArUco clearance, horizontal position from **mocap**

12/12 flights finished and landed (DONE); 0 went below the failsafe floor; 0 vision-lost hovers in total.

| course | mode | seed | result | clearance RMSE (cm) | min true clearance (cm) | vision RMS (mm) | optimistic p99 (mm) | position RMS (mm) | position max (mm) | cross-track max (mm) | lost | TF-Luna valid / RMS |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| course | 20cm | 1 | DONE | 7.7 | 18.8 | 42.8 | 17.6 | 5.8 | 9.7 | 12.0 | 0 | – |
| course | 20cm | 2 | DONE | 7.7 | 18.2 | 42.0 | 13.2 | 5.4 | 8.9 | 11.7 | 0 | – |
| course | 15cm | 1 | DONE | 7.1 | 12.7 | 47.4 | 12.4 | 4.7 | 8.1 | 11.8 | 0 | – |
| course | 15cm | 2 | DONE | 7.1 | 12.6 | 45.4 | 12.6 | 4.7 | 7.8 | 12.1 | 0 | – |
| course | 10cm | 1 | DONE | 6.6 | 7.9 | 41.2 | 8.0 | 4.7 | 7.7 | 12.4 | 0 | – |
| course | 10cm | 2 | DONE | 6.6 | 8.1 | 41.2 | 8.1 | 4.3 | 7.6 | 11.7 | 0 | – |
| landscape | 20cm | 1 | DONE | 5.6 | 15.5 | 23.7 | 17.3 | 6.3 | 10.9 | 13.3 | 0 | – |
| landscape | 20cm | 2 | DONE | 5.5 | 15.4 | 24.2 | 14.8 | 5.7 | 10.3 | 11.9 | 0 | – |
| landscape | 15cm | 1 | DONE | 4.7 | 13.3 | 22.7 | 14.2 | 5.0 | 10.5 | 11.8 | 0 | – |
| landscape | 15cm | 2 | DONE | 4.7 | 12.7 | 23.1 | 13.0 | 4.8 | 10.3 | 11.9 | 0 | – |
| landscape | 10cm | 1 | DONE | 4.4 | 8.2 | 21.5 | 12.5 | 4.3 | 7.5 | 11.5 | 0 | – |
| landscape | 10cm | 2 | DONE | 4.4 | 8.0 | 21.4 | 10.6 | 5.0 | 8.5 | 12.4 | 0 | – |

## Per mode (means; min clearance and max errors are the worst flight)

| mode | done | clearance RMSE (cm) | min true clearance (cm) | vision RMS (mm) | optimistic p99 (mm) | position RMS (mm) | position max (mm) | cross-track max (mm) |
|---|---|---|---|---|---|---|---|---|
| 20cm | 4/4 | 6.6 | 15.4 | 33.2 | 15.7 | 5.8 | 10.9 | 13.3 |
| 15cm | 4/4 | 5.9 | 12.6 | 34.7 | 13.0 | 4.8 | 10.5 | 12.1 |
| 10cm | 4/4 | 5.5 | 7.9 | 31.3 | 9.8 | 4.6 | 8.5 | 12.4 |
