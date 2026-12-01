# Connecting to the Raspberry Pi (no home Wi-Fi needed)

When the Pi can't find a Wi-Fi network it knows, it makes its own Wi-Fi hotspot.

| | |
|---|---|
| Hotspot (Wi-Fi) name | `rishabhkimushkan` |
| Hotspot password | `mushkantomerihai` |
| Pi address | `10.42.0.1` |
| Pi login | user `adeeb`, the Pi's login password |

## Steps
1. Power on the Pi and wait about 1 minute.
2. On your laptop, join the Wi-Fi network `rishabhkimushkan`.
3. Open a terminal and run: `ssh adeeb@10.42.0.1`

## Good to know
- If the Pi is near a Wi-Fi network it already knows, it joins that instead and the hotspot does not appear.
  In that case, power on the Pi away from that network, or join the same Wi-Fi and run `ssh adeeb@raspberrypi.local`.
- On the hotspot, neither the Pi nor your laptop has internet. Install packages beforehand on normal Wi-Fi.
- If the hotspot does not show up, reboot the Pi (unplug its power for 5 s, plug it back in).
- If nothing works, connect a LAN cable from your laptop to the Pi and run `ssh adeeb@raspberrypi.local`.
