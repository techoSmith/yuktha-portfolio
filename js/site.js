"use strict";

/*
 * site.js - the two bits of behaviour shared by EVERY page: the footer
 * year and the copy-email button. Loads without the Yuktha namespace, so
 * it is safe on reading pages (this is the only script they load).
 */
(() => {
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const copyButton = document.querySelector("[data-copy-email]");
  if (!copyButton) return;

  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    const status = document.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText("cm.yuktha13@gmail.com");
      status.textContent = "Email copied — ready for your message.";
      copyButton.textContent = "Copied ✓";
    } catch {
      status.textContent = "Select and copy the email address above, or click it to open your email app.";
    }
  });
})();
