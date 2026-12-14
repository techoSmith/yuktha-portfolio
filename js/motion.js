"use strict";

/*
 * motion.js - the pause switch and the reduced-motion contract.
 *
 * setMotion() writes data-motion on <body> (css/motion.css reads it) and
 * then emits "motion" on the bus: the playground uses that to stop tilts,
 * demos and the headline cycle. Under prefers-reduced-motion the switch is
 * locked off, following the device preference.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { body, $, preferences, reducedMotion } = Y;
  const button = $("motion-toggle");

  function setMotion() {
    const enabled = !reducedMotion.matches && preferences.get("motion") !== "off";
    body.dataset.motion = enabled ? "on" : "off";
    button.setAttribute("aria-pressed", String(enabled));
    button.querySelector(".motion-label").textContent = reducedMotion.matches
      ? "Reduced motion"
      : `Motion ${enabled ? "on" : "off"}`;
    button.querySelector(".motion-icon").textContent = enabled ? "Ⅱ" : "▷";
    button.disabled = reducedMotion.matches;
    button.setAttribute(
      "aria-label",
      reducedMotion.matches
        ? "Reduced motion follows your device preference"
        : `${enabled ? "Pause" : "Enable"} decorative motion`,
    );
    button.title = button.getAttribute("aria-label");
    Y.emit("motion");
  }

  setMotion();

  button.addEventListener("click", () => {
    preferences.set("motion", body.dataset.motion === "on" ? "off" : "on");
    setMotion();
  });
  reducedMotion.addEventListener("change", setMotion);
})();
