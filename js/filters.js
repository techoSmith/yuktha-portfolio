"use strict";

/*
 * filters.js - the three work filters above the project grid.
 * Cards are hidden with the `hidden` attribute (works without transitions),
 * and the result is announced through the polite #filter-status live region.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { $, all, motionAllowed } = Y;
  const cards = all("#project-grid [data-kind]");
  const filters = all("[data-filter]");

  // Counts are derived from actual cards, never a second project list.
  filters.forEach((button) => {
    const count = cards.filter((card) =>
      button.dataset.filter === "all" || card.dataset.kind === button.dataset.filter
    ).length;
    const badge = button.querySelector("[data-filter-count]");
    if (badge) badge.textContent = String(count).padStart(2, "0");

    button.addEventListener("click", () => {
      let count = 0;
      filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
      cards.forEach((card) => {
        card.hidden = button.dataset.filter !== "all" && card.dataset.kind !== button.dataset.filter;
        card.classList.remove("filter-enter");
        if (!card.hidden) {
          count += 1;
          card.classList.add("is-visible");
          if (motionAllowed()) {
            void card.offsetWidth;
            card.classList.add("filter-enter");
          }
        }
      });
      $("filter-status").textContent = `Showing ${count} ${count === 1 ? "project" : "projects"}.`;
      Y.scheduleScroll();
    });
  });
  $("filter-status").textContent = `Showing ${cards.length} projects.`;
})();
