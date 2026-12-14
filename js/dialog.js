"use strict";

/*
 * dialog.js - the project preview dialog.
 * Native <dialog> supplies focus containment, Escape-to-close and the
 * backdrop; this file fills in the right panel, lazily loads the live
 * Little Ledger iframe, and returns focus to the button that opened it.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { body, $, all } = Y;
  const dialog = $("project-dialog");

  const projects = {
    writing: {
      title: "A story worth finishing.",
      kind: "CONTENT WRITING / SAMPLE",
      href: "samples/learning-to-code.html",
      link: "Read the full sample ↗",
    },
    ledger: {
      title: "Meet Little Ledger.",
      kind: "WEB DEVELOPMENT / LIVE DEMO",
      href: "projects/little-ledger.html",
      link: "Open the full demo ↗",
    },
    agent: {
      title: "Inside the workflow.",
      kind: "PYTHON / PROJECT NOTES",
      href: "projects/freelance-agent.html",
      link: "Read the case study ↗",
    },
  };
  let dialogOpener;

  all("[data-preview]").forEach((button) => {
    button.addEventListener("click", () => {
      const project = projects[button.dataset.preview];
      if (typeof dialog.showModal !== "function") {
        location.assign(project.href);
        return;
      }
      dialogOpener = button;
      $("dialog-title").textContent = project.title;
      $("dialog-kind").textContent = project.kind;
      $("dialog-link").href = project.href;
      $("dialog-link").textContent = project.link;
      all("[data-project-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.projectPanel !== button.dataset.preview;
      });
      if (button.dataset.preview === "ledger" && !$("ledger-frame").hasAttribute("src")) {
        $("ledger-frame").src = $("ledger-frame").dataset.src;
      }
      body.classList.add("dialog-open");
      dialog.showModal();
      dialog.scrollTop = 0;
      $("close-dialog").focus({ preventScroll: true });
    });
  });

  $("close-dialog").addEventListener("click", () => dialog.close());

  // Click on the backdrop (the dialog element itself) closes.
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) dialog.close();
  });

  dialog.addEventListener("close", () => {
    body.classList.remove("dialog-open");
    if (dialogOpener?.isConnected) dialogOpener.focus({ preventScroll: true });
  });
})();
