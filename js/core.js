"use strict";

/*
 * core.js - the shared namespace. Loaded first, before every other module.
 *
 * Provides the small helpers ($, all), safe localStorage access, the motion
 * gate (motionAllowed) and a tiny event bus so modules loaded later can be
 * told about motion changes and page visibility. Also flips on .js-enabled
 * and reveals [data-js] controls, so everything after this file can assume
 * JavaScript is alive.
 *
 * The page-level guard lives here: reading pages load only js/site.js.
 */
(() => {
  const body = document.body;
  const studio = body.classList.contains("studio-home");
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

  // The in-memory cache keeps toggles working even when storage is unavailable.
  const visitPreferences = new Map();
  const preferences = {
    get(key) {
      if (visitPreferences.has(key)) return visitPreferences.get(key);
      let value = null;
      try {
        value = localStorage.getItem(`yuktha-studio-${key}`);
      } catch {
        // Continue with this visit's default.
      }
      visitPreferences.set(key, value);
      return value;
    },
    set(key, value) {
      visitPreferences.set(key, value);
      try {
        localStorage.setItem(`yuktha-studio-${key}`, value);
      } catch {
        // In-memory preferences still apply until the page is closed.
      }
    },
  };

  // --time-* tokens are milliseconds; keep UI timing out of feature modules.
  const timing = (name) =>
    parseFloat(getComputedStyle(body).getPropertyValue(`--time-${name}`));

  // The single answer to "may anything animate right now?".
  const motionAllowed = () =>
    body.dataset.motion === "on" && !reducedMotion.matches && !document.hidden;

  // Cross-module bus. Scripts load in a fixed order, so earlier modules
  // (motion, visibility) can reach the later ones (playground, clock).
  const listeners = { motion: [], hide: [], show: [] };
  const bus = {
    onMotionChange(fn) {
      listeners.motion.push(fn);
    },
    onPageHide(fn) {
      listeners.hide.push(fn);
    },
    onPageShow(fn) {
      listeners.show.push(fn);
    },
    emit(name) {
      listeners[name].forEach((fn) => fn());
    },
  };

  window.Yuktha = Object.assign(
    { body, studio, $, all, reducedMotion, finePointer, preferences, motionAllowed, timing, heroVisible: true },
    bus,
  );

  if (!studio) return;

  // Initialisation preserves all ordinary navigation when JavaScript is unavailable.
  body.classList.add("js-enabled");
  body.dataset.pageVisible = String(!document.hidden);
  all("[data-js]").forEach((element) => {
    element.hidden = false;
  });

  document.addEventListener("visibilitychange", () => {
    body.dataset.pageVisible = String(!document.hidden);
    bus.emit(document.hidden ? "hide" : "show");
  });
})();
