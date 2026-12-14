"use strict";

/*
 * theme.js - the light/dark switch, persisted under yuktha-studio-theme.
 * The colour variables themselves live in css/tokens.css; this file only
 * swaps data-theme on <body> and the matching theme-color meta tag.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { body, $, preferences } = Y;
  const button = $("theme-toggle");

  function setTheme(theme) {
    const light = theme === "light";
    body.dataset.theme = light ? "light" : "dark";
    document.documentElement.style.colorScheme = light ? "light" : "dark";
    button.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
    button.title = button.getAttribute("aria-label");
    button.querySelector("span").textContent = light ? "◐" : "☼";
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(body).getPropertyValue("--canvas").trim();
  }

  setTheme(preferences.get("theme") === "light" ? "light" : "dark");

  button.addEventListener("click", () => {
    const next = body.dataset.theme === "dark" ? "light" : "dark";
    preferences.set("theme", next);
    setTheme(next);
  });
})();
