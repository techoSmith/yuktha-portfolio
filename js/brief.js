"use strict";

/*
 * brief.js - the enquiry builder in the contact section.
 * Validates locally, writes a readable draft into #brief-preview, and only
 * then encodes it into a mailto: link. Nothing is ever sent automatically.
 */
(() => {
  const Y = window.Yuktha;
  if (!Y.studio) return;
  const { $, all, motionAllowed } = Y;
  const briefForm = $("brief-form");
  const clientName = $("client-name");
  const description = $("brief-description");
  const briefResult = $("brief-result");

  function resetBrief() {
    briefResult.hidden = true;
    $("send-brief").href = "mailto:cm.yuktha13@gmail.com";
    $("brief-status").textContent = "";
    Y.scheduleScroll();
  }

  [clientName, description].forEach((input) => {
    input.addEventListener("input", () => input.setCustomValidity(""));
  });
  briefForm.addEventListener("input", resetBrief);
  briefForm.addEventListener("change", resetBrief);

  // A service link on an offer card pre-selects that service.
  all("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      briefForm.elements.service.value = link.dataset.service;
      resetBrief();
    });
  });

  briefForm.addEventListener("submit", (event) => {
    event.preventDefault();
    for (const input of [clientName, description]) {
      input.setCustomValidity(input.value.trim() ? "" : "Please add a few words here.");
    }
    if (!briefForm.reportValidity()) return;

    const data = new FormData(briefForm);
    const subject = `${data.get("service")} enquiry from ${clientName.value.trim()}`;
    const draft = [
      "Hi Yuktha,", "",
      `I'm ${clientName.value.trim()} and I'd like to discuss a project.`, "",
      `Looking for: ${data.get("service")}`,
      `Timeline: ${data.get("timing")}`,
       `Budget: ${data.get("budget").trim() || "To be discussed"}`, "",
      "A little about the idea:",
      description.value.trim(), "",
      "Could we discuss the scope and next steps?", "",
      clientName.value.trim(),
    ].join("\n");

    $("brief-preview").textContent = draft;
    $("send-brief").href = `mailto:cm.yuktha13@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;
    briefResult.hidden = false;
    $("brief-status").textContent = "Your draft is ready. Open your email app to send it, or copy the draft.";
    $("send-brief").focus({ preventScroll: true });
    briefResult.scrollIntoView({ behavior: motionAllowed() ? "smooth" : "instant", block: "nearest" });
    Y.scheduleScroll();
  });

  $("copy-brief").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("brief-preview").textContent);
      $("brief-status").textContent = "Draft copied. Paste it into an email whenever you’re ready.";
    } catch {
      // Clipboard blocked: select the draft so the reader can copy manually.
      const range = document.createRange();
      range.selectNodeContents($("brief-preview"));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $("brief-preview").focus({ preventScroll: true });
      $("brief-status").textContent = "Draft selected. Use your device’s copy command, then paste it into an email.";
    }
  });
})();
