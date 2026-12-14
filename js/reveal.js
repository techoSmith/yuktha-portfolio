"use strict";

/*
 * reveal.js - scroll reveals, the reading-progress bar and the nav scrollspy.
 *
 * One rAF-scheduled update per scroll frame (never a render loop): it writes
 * --page-progress for the bar and sets aria-current on the nav link whose
 * section has crossed 43% of the viewport. Also owns heroVisible, which the
 * playground reads before cycling the headline.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { $, all } = Y;
  const stage = $("creation-stage");
  let scrollFrame = 0;

  const revealElements = all("[data-reveal]");
  if ("IntersectionObserver" in window) {
    Y.body.classList.add("reveal-enabled");
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });
    revealElements.forEach((element) => revealObserver.observe(element));
    new IntersectionObserver(([entry]) => {
      Y.heroVisible = entry.isIntersecting;
    }).observe(stage);
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  const links = all("[data-nav]");

  function updateScroll() {
    scrollFrame = 0;
    const distance = document.documentElement.scrollHeight - innerHeight;
    const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
    document.documentElement.style.setProperty("--page-progress", String(progress));

    let active = null;
    links.forEach((link) => {
      const target = $(link.dataset.nav);
      if (target && target.getBoundingClientRect().top <= innerHeight * 0.43) active = link;
    });
    links.forEach((link) => {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  // Filters and the brief builder call this after changing layout height.
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }

  addEventListener("scroll", scheduleScroll, { passive: true });
  addEventListener("resize", scheduleScroll, { passive: true });
  if (document.fonts) document.fonts.ready.then(scheduleScroll);
  // Native details change the page height without a scroll/resize event.
  all("details").forEach((details) => details.addEventListener("toggle", scheduleScroll));
  scheduleScroll();

  Y.scheduleScroll = scheduleScroll;
})();
