// render.js — turns a deal into a card, and a list of deals into the grid.
// All numbers on a card are computed from the deal's own sale and was
// prices, so the discount can never disagree with the two prices.

import { CATEGORIES } from "./data.js";

export const VERDICT_LABELS = {
  "new-low": "New low",
  strong: "Strong deal",
  good: "Good deal",
  routine: "Routine sale",
};

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.sale) return 0;
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.was - deal.sale);
}

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const saved = savedAmount(deal);
  const label = VERDICT_LABELS[deal.verdict] || "Good deal";
  return (
    '<article class="card" data-id="' +
    esc(deal.id) +
    '">' +
    '<div class="card-top"><span class="cat-' +
    esc(deal.category) +
    '">' +
    esc(categoryLabel(deal.category)) +
    '</span><span class="store-pill">' +
    esc(deal.store) +
    "</span></div>" +
    '<div class="card-body">' +
    "<h2>" +
    esc(deal.name) +
    "</h2>" +
    '<div class="prices"><span class="sale">' +
    money(deal.sale) +
    '</span><span class="was">' +
    money(deal.was) +
    '</span><span class="off">-' +
    pct +
    "%</span></div>" +
    '<p class="save">You save ' +
    money(saved) +
    "</p>" +
    '<div class="verdict verdict-' +
    esc(deal.verdict) +
    '"><b>' +
    esc(label) +
    "</b>" +
    esc(deal.verdictNote) +
    "</div>" +
    '<p class="deal-note">' +
    esc(deal.note) +
    "</p>" +
    '<p class="checked">Checked ' +
    esc(deal.checked) +
    " · Source: " +
    esc(deal.source) +
    "</p>" +
    '<a class="deal-link" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">View deal at ' +
    esc(deal.store) +
    " →</a>" +
    '<p class="link-kind">' +
    (deal.linkKind === "product"
      ? "Opens the product page"
      : "Opens the store search for this product") +
    "</p>" +
    "</div></article>"
  );
}

export function renderGrid(deals) {
  if (!deals.length) {
    return (
      '<div class="empty"><p><b>No deals match that search.</b></p>' +
      "<p>Try a different word, a wider category, or a lower discount.</p>" +
      '<button type="button" id="clear-filters">Clear all filters</button></div>'
    );
  }
  return deals.map(dealCard).join("");
}
