"use strict";

(() => {
  if (new URLSearchParams(location.search).get("embed") === "1") {
    document.body.classList.add("embedded-demo");
  }
  const STORAGE_KEY = "yuktha-portfolio-little-ledger-v1";
  const categories = ["Food", "Travel", "Home", "Learning", "Other"];
  const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
  const dateLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" });
  const $ = (id) => document.getElementById(id);
  const form = $("expense-form");
  const message = $("ledger-message");
  const dateInput = $("expense-date");
  const amountInput = $("expense-amount");
  const nameInput = $("expense-name");
  const categoryFilter = $("filter-category");
  const monthFilter = $("filter-month");
  const searchInput = $("search-expenses");
  let entries = [];
  let canSave = true;
  let shown = [];

  function localDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function isDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T12:00:00`);
    return !Number.isNaN(date.getTime()) && localDate(date) === value && value >= "1900-01-01" && value <= "2100-12-31";
  }

  function validEntry(entry) {
    return entry && typeof entry === "object" && typeof entry.id === "string" &&
      /^[a-zA-Z0-9-]{1,90}$/.test(entry.id) && typeof entry.description === "string" &&
      entry.description.trim().length > 0 && entry.description.length <= 80 &&
      Number.isSafeInteger(entry.paise) && entry.paise > 0 && entry.paise <= 99999999 &&
      categories.includes(entry.category) && isDate(entry.date) && typeof entry.sample === "boolean";
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function load() {
    let saved;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      canSave = false;
      $("storage-status").textContent = "Storage is blocked. Entries will last only for this open page; export a CSV to keep them.";
      return;
    }
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length > 10000) throw new Error("Invalid saved data");
      const ids = new Set();
      if (parsed.some((entry) => !validEntry(entry) || ids.has(entry.id) || !ids.add(entry.id))) {
        throw new Error("Invalid saved entry");
      }
      entries = parsed;
    } catch {
      // Keep the unreadable original intact rather than overwriting it.
      canSave = false;
      $("storage-status").textContent = "Saved data could not be read and has been left untouched. This session is temporary; export any new entries.";
    }
  }

  function persist() {
    if (!canSave) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      canSave = false;
      $("storage-status").textContent = "This browser could not save your latest changes. Export a CSV before leaving the page.";
    }
  }

  function resetFilters() {
    searchInput.value = "";
    categoryFilter.value = "all";
    monthFilter.value = "all";
  }

  function refreshMonths() {
    const previous = monthFilter.value;
    const months = [...new Set(entries.map((entry) => entry.date.slice(0, 7)))].sort().reverse();
    monthFilter.replaceChildren(new Option("All months", "all"));
    for (const month of months) {
      monthFilter.add(new Option(monthLabel.format(new Date(`${month}-01T12:00:00`)), month));
    }
    monthFilter.value = months.includes(previous) ? previous : "all";
  }

  function render() {
    refreshMonths();
    const search = searchInput.value.trim().toLocaleLowerCase();
    shown = entries.filter((entry) =>
      (categoryFilter.value === "all" || entry.category === categoryFilter.value) &&
      (monthFilter.value === "all" || entry.date.startsWith(monthFilter.value)) &&
      entry.description.toLocaleLowerCase().includes(search)
    ).sort((a, b) => b.date.localeCompare(a.date));

    const totals = Object.fromEntries(categories.map((category) => [category, 0]));
    let total = 0;
    for (const entry of shown) {
      total += entry.paise;
      totals[entry.category] += entry.paise;
    }
    $("total-amount").textContent = currency.format(total / 100);
    $("expense-count").textContent = String(shown.length);
    $("count-caption").textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"} saved in this session`;
    const top = categories.reduce((best, category) => totals[category] > totals[best] ? category : best, categories[0]);
    $("top-category").textContent = total ? top : "—";
    $("top-amount").textContent = total ? `${currency.format(totals[top] / 100)} in this view` : "No spending to show";
    $("export-csv").disabled = shown.length === 0;

    const list = $("expense-list");
    list.replaceChildren();
    for (const entry of shown) {
      const row = element("div", "expense-row");
      const details = element("div", "expense-details");
      details.append(element("h3", "expense-description", entry.description));
      const meta = element("div", "expense-meta");
      meta.append(element("span", "", entry.category));
      const date = element("time", "", dateLabel.format(new Date(`${entry.date}T12:00:00`)));
      date.dateTime = entry.date;
      // Wrap the time for consistent separators, while retaining its semantics.
      const dateWrap = element("span");
      dateWrap.append(date);
      meta.append(dateWrap);
      if (entry.sample) meta.append(element("span", "", "Sample"));
      details.append(meta);
      const remove = element("button", "delete-expense", "×");
      remove.type = "button";
      remove.dataset.id = entry.id;
      remove.setAttribute("aria-label", `Remove ${entry.description}, ${currency.format(entry.paise / 100)}`);
      row.append(details, element("span", "expense-value", currency.format(entry.paise / 100)), remove);
      list.append(row);
    }

    const empty = $("empty-state");
    empty.hidden = shown.length > 0;
    empty.querySelector("h3").textContent = entries.length ? "No matches here." : "A fresh page.";
    empty.querySelector("p").textContent = entries.length
      ? "Try another search, category, or month to find your entries."
      : "Add your first expense, or load the sample entries to give it a try.";

    const breakdown = $("category-breakdown");
    breakdown.replaceChildren();
    for (const category of categories) {
      const row = element("div", "breakdown-row");
      const label = element("div", "breakdown-label");
      label.append(element("span", "", category), element("span", "", currency.format(totals[category] / 100)));
      const track = element("div", "breakdown-track");
      track.setAttribute("aria-hidden", "true");
      const fill = element("div", "breakdown-fill");
      fill.style.width = `${total ? (totals[category] / total) * 100 : 0}%`;
      track.append(fill);
      row.append(label, track);
      breakdown.append(row);
    }
  }

  function makeId() {
    return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const description = nameInput.value.trim();
    if (!description) {
      nameInput.setCustomValidity("Please describe this expense.");
      nameInput.reportValidity();
      return;
    }
    const rawAmount = amountInput.value;
    if (!/^\d+(?:\.\d{1,2})?$/.test(rawAmount)) {
      amountInput.setCustomValidity("Enter a positive amount with up to two decimal places.");
      amountInput.reportValidity();
      return;
    }
    const [rupees, fraction = ""] = rawAmount.split(".");
    const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
    const entry = { id: makeId(), description, paise, category: $("expense-category").value, date: dateInput.value, sample: false };
    if (!validEntry(entry) || entry.date > localDate()) {
      message.textContent = "Check the amount and date. Use a valid expense date up to today.";
      return;
    }
    if (entries.length >= 10000) {
      message.textContent = "This small demo holds up to 10,000 entries. Export your data before making room.";
      return;
    }
    entries.unshift(entry);
    persist();
    resetFilters();
    render();
    message.textContent = `${description} added. ${canSave ? "Saved in this browser." : "This entry is temporary; export it to keep a copy."}`;
    form.reset();
    dateInput.value = localDate();
    nameInput.focus();
  });

  [nameInput, amountInput].forEach((input) => input.addEventListener("input", () => input.setCustomValidity("")));
  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  monthFilter.addEventListener("change", render);

  $("expense-list").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    const index = entries.findIndex((entry) => entry.id === button.dataset.id);
    if (index < 0) return;
    const [removed] = entries.splice(index, 1);
    persist();
    render();
    message.textContent = `${removed.description} removed.`;
    const nextButton = $("expense-list").querySelector("button");
    (nextButton || nameInput).focus();
  });

  $("load-samples").addEventListener("click", () => {
    const samples = [
      { id: "sample-food", description: "Lunch with a friend", paise: 18000, category: "Food" },
      { id: "sample-travel", description: "Bus fare", paise: 5000, category: "Travel" },
      { id: "sample-home", description: "Groceries", paise: 45000, category: "Home" },
    ];
    let added = 0;
    for (const sample of samples) {
      if (!entries.some((entry) => entry.id === sample.id) && entries.length < 10000) {
        entries.push({ ...sample, date: localDate(), sample: true });
        added += 1;
      }
    }
    persist();
    resetFilters();
    render();
    message.textContent = added ? `${added} labelled sample entries added. Try filtering or adding your own.` : "The sample entries are already loaded, or this demo is full.";
  });

  function csvCell(value) {
    let text = String(value);
    // Spreadsheet applications can interpret a leading =, +, -, or @ as a formula.
    if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  }

  $("export-csv").addEventListener("click", () => {
    if (!shown.length) return;
    const rows = [["Date", "Description", "Category", "Amount (INR)", "Sample"]];
    for (const entry of shown) rows.push([entry.date, entry.description, entry.category, (entry.paise / 100).toFixed(2), entry.sample ? "Yes" : "No"]);
    const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = element("a");
    link.href = url;
    link.download = `little-ledger-${localDate()}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    message.textContent = `Exported ${shown.length} ${shown.length === 1 ? "expense" : "expenses"} from the current view.`;
  });

  dateInput.value = localDate();
  dateInput.max = localDate();
  load();
  render();
  $("ledger-app").hidden = false;
})();
