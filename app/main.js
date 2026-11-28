// main.js — wires the page: reads the controls, filters the deals,
// renders the grid and the counts. No network: everything comes from data.js.

import { DEALS, CATEGORIES, STORES, CHECKED_NOTE } from "./data.js";
import { renderGrid, discountPct, savedAmount, money } from "./render.js";
import { applyFilters, SORTS } from "./filters.js";

const state = {
  query: "",
  category: "all",
  store: "all",
  minDiscount: 0,
  sort: "best-first",
};

const grid = document.getElementById("deal-grid");
const resultLine = document.getElementById("result-line");
const searchBox = document.getElementById("search");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort");
const chipRow = document.getElementById("category-chips");
const statDeals = document.getElementById("stat-deals");
const statSaved = document.getElementById("stat-saved");
const statStores = document.getElementById("stat-stores");
const statNewLows = document.getElementById("stat-newlows");

function totalSavings(deals) {
  return deals.reduce((sum, d) => sum + savedAmount(d), 0);
}

function fillSelect(select, entries, allLabel) {
  for (const [value, label] of entries) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }
  if (allLabel) {
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = allLabel;
    select.prepend(all);
    select.value = "all";
  }
}

function buildChips() {
  for (const cat of CATEGORIES) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = cat.label;
    chip.setAttribute("aria-pressed", cat.id === state.category ? "true" : "false");
    chip.addEventListener("click", () => {
      state.category = cat.id;
      for (const other of chipRow.querySelectorAll(".chip")) {
        other.setAttribute(
          "aria-pressed",
          other === chip ? "true" : "false",
        );
      }
      update();
    });
    chipRow.appendChild(chip);
  }
}

function readHash() {
  // Shareable filtered views: #q=airpods&cat=electronics&store=Amazon&min=50&sort=biggest-off
  if (!location.hash) return;
  const params = new URLSearchParams(location.hash.slice(1));
  const q = params.get("q");
  if (q) state.query = q;
  const cat = params.get("cat");
  if (cat && CATEGORIES.some((c) => c.id === cat)) state.category = cat;
  const store = params.get("store");
  if (store && STORES.includes(store)) state.store = store;
  const min = Number(params.get("min"));
  if (min >= 0 && min <= 90) state.minDiscount = min;
  const sort = params.get("sort");
  if (sort && SORTS[sort]) state.sort = sort;
}

function writeHash() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "all") params.set("cat", state.category);
  if (state.store !== "all") params.set("store", state.store);
  if (state.minDiscount > 0) params.set("min", String(state.minDiscount));
  if (state.sort !== "best-first") params.set("sort", state.sort);
  const hash = params.toString();
  history.replaceState(null, "", hash ? "#" + hash : location.pathname);
}

function update() {
  const shown = applyFilters(DEALS, state);
  grid.innerHTML = renderGrid(shown);
  const clearBtn = document.getElementById("clear-filters");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      state.query = "";
      state.category = "all";
      state.store = "all";
      state.minDiscount = 0;
      state.sort = "best-first";
      searchBox.value = "";
      storeSelect.value = "all";
      discountSelect.value = "0";
      sortSelect.value = "best-first";
      for (const chip of chipRow.querySelectorAll(".chip")) {
        chip.setAttribute(
          "aria-pressed",
          chip.textContent === "All deals" ? "true" : "false",
        );
      }
      update();
    });
  }
  const bits = [];
  bits.push("<b>" + shown.length + "</b> of " + DEALS.length + " deals");
  if (state.category !== "all") {
    bits.push(
      "in " +
        CATEGORIES.find((c) => c.id === state.category).label,
    );
  }
  if (state.store !== "all") bits.push("at " + state.store);
  if (state.minDiscount > 0) bits.push("at least " + state.minDiscount + "% off");
  if (state.query) bits.push('matching "' + state.query + '"');
  resultLine.innerHTML = "Showing " + bits.join(" · ") + ".";
  writeHash();
}

function init() {
  statDeals.textContent = String(DEALS.length);
  statSaved.textContent = money(totalSavings(DEALS));
  statStores.textContent = String(STORES.length);
  statNewLows.textContent = String(
    DEALS.filter((d) => d.verdict === "new-low").length,
  );
  document.getElementById("checked-note").textContent = CHECKED_NOTE;

  fillSelect(
    storeSelect,
    STORES.map((s) => [s, s]),
    "All stores",
  );
  fillSelect(
    discountSelect,
    [
      ["0", "Any discount"],
      ["20", "20% off or more"],
      ["30", "30% off or more"],
      ["40", "40% off or more"],
      ["50", "50% off or more"],
    ],
    null,
  );
  fillSelect(sortSelect, Object.entries(SORTS), null);

  buildChips();
  readHash();

  // Reflect a shared (hashed) view in the controls.
  searchBox.value = state.query;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  for (const chip of chipRow.querySelectorAll(".chip")) {
    chip.setAttribute(
      "aria-pressed",
      chip.textContent ===
        CATEGORIES.find((c) => c.id === state.category).label
        ? "true"
        : "false",
    );
  }

  searchBox.addEventListener("input", () => {
    state.query = searchBox.value;
    update();
  });
  storeSelect.addEventListener("change", () => {
    state.store = storeSelect.value;
    update();
  });
  discountSelect.addEventListener("change", () => {
    state.minDiscount = Number(discountSelect.value);
    update();
  });
  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    update();
  });

  update();
}

init();
