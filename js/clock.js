"use strict";

/*
 * clock.js - the live India local time in the about section.
 * Refreshes every minute, and restarts when the tab becomes visible again
 * so the time is correct after a long background nap.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { $ } = Y;
  let clockTimer;

  function updateClock() {
    const clock = $("india-clock");
    clock.textContent = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date()).toUpperCase();
    clock.dateTime = new Date().toISOString();
  }

  function startClock() {
    clearInterval(clockTimer);
    updateClock();
    if (!document.hidden) clockTimer = setInterval(updateClock, 60000);
  }

  startClock();
  Y.onPageHide(startClock);
  Y.onPageShow(startClock);
})();
