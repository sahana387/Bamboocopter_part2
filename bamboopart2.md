# BambooCop — Part 2 Documentation

**BambooCop** is a lightweight, responsive, sky-blue and white futuristic flight dashboard inspired by Doraemon's **Bamboo-copter**, built exclusively with HTML, CSS, and Vanilla JavaScript.

## Files Included

- [`index.html`](index.html) — Semantic dashboard structure containing the top status bar, interactive Flight Viewport, telemetry cards, and Flight Controls panel.
- [`style.css`](style.css) — Sky-blue and white glassmorphic card layout, 3D-perspective spinning propeller animation, hover bob, drifting clouds, airflow rings, and mobile-responsive rules.
- [`script.js`](script.js) — Flight state management (`STANDBY` / `FLYING`), real-time altitude control (`0–100 m`), continuous battery drain and recharge logic, and emergency landing behavior.
- [`README.md`](README.md) — Original project overview.
- [`bamboopart2.md`](bamboopart2.md) — Detailed feature & usage guide.

## Functional Controls & Telemetry

1. **Start / Stop Flight (`#flight-toggle-btn`)**
   - Toggles flight status between `STANDBY` and `FLYING`.
   - On takeoff, lifts the Bamboo-copter to `20 m`, activates the spinning propeller, enables the altitude slider, and starts battery consumption.
   - Stopping flight returns status to `STANDBY` and lowers altitude back to `0 m`.

2. **Altitude Control (`#altitude-slider`)**
   - Active while `FLYING`; adjusts altitude smoothly from `0 m` to `100 m` in real time.
   - Updates the telemetry readout, progress bar, flight zone label (`Grounded`, `Low Hover`, `Cruising`, `High Altitude`), and the Bamboo-copter's vertical position and ground shadow inside the Flight Viewport.

3. **Battery Telemetry (`#battery-value`, `#recharge-btn`)**
   - Starts at `100%` and drains continuously while flying (higher altitude draws slightly more power).
   - If the battery reaches `0%`, the unit performs an automatic safe landing and resets altitude to `0 m`.
   - A **Recharge** button appears on standby whenever battery is below `100%` to restore power back to `100%`.

4. **Emergency Landing (`#emergency-btn`)**
   - Immediately stops flight, cuts propeller rotation, sets status to `STANDBY`, and resets altitude to `0 m`.

5. **System Reset (`#reset-btn`)**
   - Resets the entire dashboard back to initial defaults: sets status to `STANDBY`, altitude to `0 m`, slider to `0` (disabled), and battery to `100%`.

## How to Run

Open `index.html` directly in a browser, or run any static server inside `C:\Users\sahan\OneDrive\Desktop\Bamboocopter`:

```bash
python -m http.server 4174
```

Then visit `http://127.0.0.1:4174/`.
