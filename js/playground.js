"use strict";

/*
 * playground.js - the playable hero: headline cycle, three studio tabs,
 * colour swatches, tone switcher, make-it-pop particles, the terminal
 * simulation and the pointer tilt.
 *
 * Everything here is local and decorative. It listens on the Yuktha bus:
 * motion changes and tab visibility stop timers and tilt immediately.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { body, $, all, motionAllowed, finePointer, timing } = Y;
  const heroWord = $("hero-word");
  const stage = $("creation-stage");
  const studioCard = $("playground-card");
  const dialog = $("project-dialog");

  let headlineTimer;
  let tiltFrame = 0;
  let demoTimers = [];
  let demoRunning = false;
  let popTimer;

  function clearTilt() {
    cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    studioCard.style.removeProperty("--tilt-x");
    studioCard.style.removeProperty("--tilt-y");
  }

  function changeWord(word) {
    if (heroWord.textContent === word) return;
    heroWord.textContent = word;
    heroWord.classList.remove("word-enter");
    if (motionAllowed()) {
      void heroWord.offsetWidth;
      heroWord.classList.add("word-enter");
    }
  }

  function startHeadline() {
    clearInterval(headlineTimer);
    if (!motionAllowed()) return;
    const words = ["click.", "connect.", "flow."];
    headlineTimer = setInterval(() => {
      if (!Y.heroVisible || !motionAllowed() || dialog.open) return;
      const current = words.indexOf(heroWord.textContent);
      changeWord(words[(current + 1) % words.length]);
    }, timing("headline"));
  }

  // --- studio tabs ------------------------------------------------------
  const studioWords = { write: "connect.", build: "click.", tools: "flow." };
  all("[data-studio]").forEach((button) => {
    button.addEventListener("click", () => {
      all("[data-studio]").forEach((tab) => tab.setAttribute("aria-pressed", String(tab === button)));
      all(".studio-panel").forEach((panel) => {
        panel.hidden = panel.id !== `studio-${button.dataset.studio}`;
      });
      changeWord(studioWords[button.dataset.studio]);
      if (button.dataset.studio !== "tools" && demoRunning) finishDemo();
      startHeadline();
    });
  });

  // --- colour swatches --------------------------------------------------
  all("[data-colour]").forEach((button) => {
    button.addEventListener("click", () => {
      const colour = getComputedStyle(button).getPropertyValue("--swatch").trim();
      $("mini-website").style.setProperty("--mini-accent", colour);
      all("[data-colour]").forEach((swatch) => swatch.setAttribute("aria-pressed", String(swatch === button)));
    });
  });

  // --- writing tones ----------------------------------------------------
  const copyTones = {
    clear: "A website that helps the right people find you.",
    warm: "Your next chapter deserves a lovely little home online.",
    bold: "Be hard to scroll past. Give your idea a website with presence.",
  };
  all("[data-tone]").forEach((button) => {
    button.addEventListener("click", () => {
      $("tone-output").textContent = copyTones[button.dataset.tone];
      all("[data-tone]").forEach((tone) => tone.setAttribute("aria-pressed", String(tone === button)));
    });
  });

  // --- make it pop ------------------------------------------------------
  let popCount = 0;
  $("make-pop").addEventListener("click", () => {
    const preview = $("mini-website");
    const headlines = ["More personality.", "Quite a vibe.", "Big energy."];
    preview.querySelector("h2 em").textContent = headlines[popCount++ % headlines.length];
    $("make-pop").firstChild.nodeValue = "Again? ";
    clearTimeout(popTimer);
    const particles = preview.querySelector(".pop-particles");
    particles.replaceChildren();
    preview.classList.remove("popped");
    if (!motionAllowed()) return;
    void preview.offsetWidth;
    preview.classList.add("popped");
    const palette = ["var(--brand-pink)", "var(--brand-violet-mist)", "var(--brand-ink)", "var(--brand-lime)"];
    for (let index = 0; index < 16; index += 1) {
      const particle = document.createElement("i");
      const angle = (index / 16) * Math.PI * 2;
      const distance = 75 + Math.random() * 100;
      particle.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
      particle.style.setProperty("--spin", `${Math.random() * 360}deg`);
      particle.style.setProperty("--particle-colour", palette[index % palette.length]);
      particles.append(particle);
    }
    popTimer = setTimeout(() => {
      particles.replaceChildren();
      preview.classList.remove("popped");
    }, timing("pop-cleanup"));
  });

  // --- terminal simulation ---------------------------------------------
  const demoLines = [
    "✓ Sample opportunity organised",
    "✓ Example brief prepared",
    "✓ Draft ready for a human review",
    "→ Next step: review, then send yourself",
  ];

  function appendDemoLine(text) {
    const line = document.createElement("li");
    line.textContent = text;
    $("terminal-lines").append(line);
  }

  function finishDemo() {
    demoTimers.forEach(clearTimeout);
    demoTimers = [];
    $("terminal-lines").replaceChildren();
    demoLines.forEach(appendDemoLine);
    $("terminal-status").textContent = "Simulation complete. No requests or applications sent.";
    $("run-demo").disabled = false;
    $("run-demo").textContent = "Run again ↗";
    demoRunning = false;
  }

  $("run-demo").addEventListener("click", () => {
    demoTimers.forEach(clearTimeout);
    demoTimers = [];
    $("terminal-lines").replaceChildren();
    $("terminal-status").textContent = "";
    $("run-demo").disabled = true;
    demoRunning = true;
    if (!motionAllowed()) {
      finishDemo();
      return;
    }
    demoLines.forEach((line, index) => {
      demoTimers.push(setTimeout(() => appendDemoLine(line), timing("demo-step") * (index + 1)));
    });
    demoTimers.push(setTimeout(finishDemo, timing("demo-finish")));
  });

  // --- pointer tilt ------------------------------------------------------
  stage.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || !motionAllowed() || tiltFrame) return;
    const x = event.clientX;
    const y = event.clientY;
    tiltFrame = requestAnimationFrame(() => {
      tiltFrame = 0;
      if (!motionAllowed()) return;
      const bounds = stage.getBoundingClientRect();
      studioCard.style.setProperty("--tilt-x", `${((y - bounds.top) / bounds.height - .5) * -7}deg`);
      studioCard.style.setProperty("--tilt-y", `${((x - bounds.left) / bounds.width - .5) * 9}deg`);
    });
  }, { passive: true });
  stage.addEventListener("pointerleave", clearTilt);

  // --- bus wiring -------------------------------------------------------
  // Motion switched off: stop anything mid-flight, then re-check the cycle.
  Y.onMotionChange(() => {
    if (body.dataset.motion !== "on") {
      clearTilt();
      heroWord.classList.remove("word-enter");
      if (demoRunning) finishDemo();
    }
    startHeadline();
  });
  Y.onPageHide(() => {
    clearTilt();
    if (demoRunning) finishDemo();
    startHeadline();
  });
  Y.onPageShow(() => startHeadline());

  startHeadline();
})();
