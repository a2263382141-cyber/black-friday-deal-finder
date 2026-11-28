// filters.js — search, category, store and discount filtering, plus sorting.
// Pure functions over the deals list: nothing here touches the page.

import { discountPct, savedAmount } from "./render.js";

export const SORTS = {
  "best-first": "Best deals first",
  "biggest-off": "Biggest % off",
  "biggest-save": "Biggest $ saved",
  "lowest-price": "Lowest price",
  "highest-price": "Highest price",
};

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q) {
      const hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const sorted = out.slice();
  if (state.sort === "biggest-off") {
    sorted.sort((a, b) => discountPct(b) - discountPct(a));
  } else if (state.sort === "biggest-save") {
    sorted.sort((a, b) => savedAmount(b) - savedAmount(a));
  } else if (state.sort === "lowest-price") {
    sorted.sort((a, b) => a.sale - b.sale);
  } else if (state.sort === "highest-price") {
    sorted.sort((a, b) => b.sale - a.sale);
  } else {
    // Best deals first: new lows first, then by discount, then by dollars saved.
    const rank = { "new-low": 0, strong: 1, good: 2, routine: 3 };
    sorted.sort(
      (a, b) =>
        rank[a.verdict] - rank[b.verdict] ||
        discountPct(b) - discountPct(a) ||
        savedAmount(b) - savedAmount(a),
    );
  }
  return sorted;
}
