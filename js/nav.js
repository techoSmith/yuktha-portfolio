"use strict";

/*
 * nav.js - keyboard-accessible mobile navigation.
 * The desktop links are plain anchors; this only manages the slide-down
 * panel below 740px: open/close state, focus return and Escape.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { $ } = Y;
  const menuButton = $("menu-toggle");
  const nav = $("main-nav");

  function closeMenu(returnFocus = false) {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    if (returnFocus) menuButton.focus();
  }

  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    nav.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", `${open ? "Close" : "Open"} navigation`);
  });

  // Choosing a section closes the panel; clicking anywhere else too.
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".studio-header")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") closeMenu(true);
  });
})();
