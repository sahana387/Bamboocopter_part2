(() => {
  "use strict";

  const INITIAL_TAKEOFF_ALTITUDE = 20;
  const BATTERY_TICK_MS = 250;
  const BASE_DRAIN_PER_TICK = 0.22; // ~0.88%/sec base hover drain
  const ALTITUDE_DRAIN_FACTOR = 0.16; // up to +0.64%/sec at 100 m

  const state = {
    isFlying: false,
    altitude: 0,
    battery: 100,
    drainTimerId: null,
    emergencyTimerId: null,
  };

  const els = {
    body: document.body,
    headerStatusBadge: document.getElementById("header-status-badge"),
    headerStatusText: document.getElementById("header-status-text"),
    telemetryStatus: document.getElementById("telemetry-status"),
    telemetryStatusSub: document.getElementById("telemetry-status-sub"),
    batteryValue: document.getElementById("battery-value"),
    batteryBar: document.getElementById("battery-bar"),
    rechargeBtn: document.getElementById("recharge-btn"),
    altitudeValue: document.getElementById("altitude-value"),
    altitudeBar: document.getElementById("altitude-bar"),
    altitudeZone: document.getElementById("altitude-zone"),
    liveAltitudeChip: document.getElementById("live-altitude-chip"),
    sliderReadout: document.getElementById("slider-readout"),
    altitudeSlider: document.getElementById("altitude-slider"),
    sliderHint: document.getElementById("slider-hint"),
    flightToggleBtn: document.getElementById("flight-toggle-btn"),
    flightToggleLabel: document.getElementById("flight-toggle-label"),
    resetBtn: document.getElementById("reset-btn"),
    emergencyBtn: document.getElementById("emergency-btn"),
    skyStage: document.getElementById("sky-stage"),
    copterWrapper: document.getElementById("copter-wrapper"),
    copterShadow: document.getElementById("copter-shadow"),
    stageMessage: document.getElementById("stage-message"),
  };

  function getAltitudeZone(altitude) {
    if (altitude <= 0) return "Grounded";
    if (altitude <= 30) return "Low Hover";
    if (altitude <= 70) return "Cruising";
    return "High Altitude";
  }

  function setStageMessage(htmlText) {
    els.stageMessage.innerHTML = htmlText;
  }

  function clearEmergencyHighlight() {
    if (state.emergencyTimerId !== null) {
      clearTimeout(state.emergencyTimerId);
      state.emergencyTimerId = null;
    }
    els.body.classList.remove("is-emergency");
  }

  function updateCopterPosition() {
    const stageHeight = els.skyStage.clientHeight || 360;
    const copterHeight = els.copterWrapper.offsetHeight || 110;
    const minBottom = 36;
    const maxBottom = Math.max(minBottom, stageHeight - copterHeight - 16);
    const ratio = state.altitude / 100;
    const bottomPx = minBottom + ratio * (maxBottom - minBottom);

    els.copterWrapper.style.bottom = `${bottomPx.toFixed(1)}px`;

    const shadowScale = 1 - ratio * 0.55;
    const shadowOpacity = 0.9 - ratio * 0.68;
    els.copterShadow.style.transform = `scale(${shadowScale.toFixed(2)})`;
    els.copterShadow.style.opacity = shadowOpacity.toFixed(2);
  }

  function renderUI() {
    const statusLabel = state.isFlying ? "FLYING" : "STANDBY";
    const displayBattery = Math.max(0, Math.round(state.battery));

    els.body.classList.toggle("is-flying", state.isFlying);

    // Status indicators
    els.headerStatusBadge.dataset.status = statusLabel;
    els.headerStatusText.textContent = statusLabel;
    els.telemetryStatus.textContent = statusLabel;
    els.telemetryStatusSub.textContent = state.isFlying
      ? "Propeller Active"
      : displayBattery === 0
        ? "Battery Empty"
        : "Rotor Idle";

    // Toggle button
    els.flightToggleBtn.setAttribute("aria-pressed", String(state.isFlying));
    els.flightToggleBtn.classList.toggle("is-active", state.isFlying);
    els.flightToggleBtn.querySelector(".btn-icon").textContent = state.isFlying ? "■" : "▶";
    els.flightToggleLabel.textContent = state.isFlying ? "Stop Flight" : "Start Flight";
    els.flightToggleBtn.disabled = !state.isFlying && displayBattery === 0;

    // Altitude displays & slider
    const altText = `${state.altitude} m`;
    els.altitudeValue.textContent = altText;
    els.liveAltitudeChip.textContent = altText;
    els.sliderReadout.textContent = altText;
    els.altitudeBar.style.width = `${state.altitude}%`;
    els.altitudeZone.textContent = getAltitudeZone(state.altitude);

    els.altitudeSlider.value = String(state.altitude);
    els.altitudeSlider.disabled = !state.isFlying;
    els.sliderHint.textContent = state.isFlying
      ? "Drag slider (0–100 m) to adjust altitude in real time."
      : "Start flight to adjust altitude in real time.";

    // Battery displays
    els.batteryValue.textContent = `${displayBattery}%`;
    els.batteryBar.style.width = `${displayBattery}%`;
    els.batteryBar.classList.toggle("is-medium", displayBattery <= 35 && displayBattery > 15);
    els.batteryBar.classList.toggle("is-low", displayBattery <= 15);

    const canShowRecharge = !state.isFlying && displayBattery < 100;
    els.rechargeBtn.hidden = !canShowRecharge;
    els.rechargeBtn.disabled = state.isFlying;

    updateCopterPosition();
  }

  function stopBatteryDrain() {
    if (state.drainTimerId !== null) {
      clearInterval(state.drainTimerId);
      state.drainTimerId = null;
    }
  }

  function startBatteryDrain() {
    stopBatteryDrain();
    state.drainTimerId = setInterval(() => {
      if (!state.isFlying) return;

      const altitudeLoad = (state.altitude / 100) * ALTITUDE_DRAIN_FACTOR;
      state.battery = Math.max(0, state.battery - (BASE_DRAIN_PER_TICK + altitudeLoad));

      if (state.battery <= 0) {
        state.battery = 0;
        state.isFlying = false;
        state.altitude = 0;
        stopBatteryDrain();
        setStageMessage("<strong>Battery depleted!</strong> Safe auto-landing complete. Recharge to fly again.");
      }

      renderUI();
    }, BATTERY_TICK_MS);
  }

  function startFlight() {
    if (Math.round(state.battery) <= 0) {
      setStageMessage("<strong>Battery empty.</strong> Click <strong>Recharge</strong> to restore power to 100%.");
      renderUI();
      return;
    }

    clearEmergencyHighlight();
    state.isFlying = true;
    if (state.altitude === 0) {
      state.altitude = INITIAL_TAKEOFF_ALTITUDE;
    }

    startBatteryDrain();
    setStageMessage(`Takeoff successful! Hovering at <strong>${state.altitude} m</strong>.`);
    renderUI();
  }

  function stopFlight() {
    state.isFlying = false;
    state.altitude = 0;
    stopBatteryDrain();
    setStageMessage("Flight stopped. Bamboo-copter returned to <strong>STANDBY</strong>.");
    renderUI();
  }

  function toggleFlight() {
    if (state.isFlying) {
      stopFlight();
    } else {
      startFlight();
    }
  }

  function handleAltitudeInput(event) {
    if (!state.isFlying) return;
    clearEmergencyHighlight();
    const nextAltitude = Number(event.target.value);
    state.altitude = Math.min(100, Math.max(0, Math.round(nextAltitude)));

    setStageMessage(
      state.altitude === 0
        ? "Hovering near ground pad at <strong>0 m</strong>."
        : `Cruising at <strong>${state.altitude} m</strong> (${getAltitudeZone(state.altitude)}).`
    );
    renderUI();
  }

  function executeEmergencyLanding() {
    clearEmergencyHighlight();
    state.isFlying = false;
    state.altitude = 0;
    stopBatteryDrain();

    els.body.classList.add("is-emergency");
    setStageMessage("<strong>EMERGENCY LANDING EXECUTED</strong> — Flight stopped and altitude reset to 0 m.");
    renderUI();

    state.emergencyTimerId = setTimeout(() => {
      els.body.classList.remove("is-emergency");
      state.emergencyTimerId = null;
    }, 2000);
  }

  function rechargeBattery() {
    if (state.isFlying) return;
    clearEmergencyHighlight();
    state.battery = 100;
    setStageMessage("Battery recharged to <strong>100%</strong>. Ready for takeoff.");
    renderUI();
  }

  function resetSystem() {
    clearEmergencyHighlight();
    stopBatteryDrain();
    state.isFlying = false;
    state.altitude = 0;
    state.battery = 100;
    setStageMessage("System reset. Ready for takeoff.");
    renderUI();
  }

  els.flightToggleBtn.addEventListener("click", toggleFlight);
  els.altitudeSlider.addEventListener("input", handleAltitudeInput);
  els.emergencyBtn.addEventListener("click", executeEmergencyLanding);
  els.rechargeBtn.addEventListener("click", rechargeBattery);
  els.resetBtn.addEventListener("click", resetSystem);
  window.addEventListener("resize", updateCopterPosition);

  renderUI();
})();
