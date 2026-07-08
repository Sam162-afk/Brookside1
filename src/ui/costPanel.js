import { CATEGORIES, CATEGORY_ORDER, COST_ITEMS, categoryTotal, GRAND_TOTAL } from '../data/costCatalog.js';
import { formatMoney, formatQty } from './format.js';

let panelEl = null;
let isOpen = false;

export function initCostPanel() {
  panelEl = document.createElement('div');
  panelEl.id = 'cost-panel';
  panelEl.className = 'closed';

  const sections = CATEGORY_ORDER.map((catId) => {
    const items = COST_ITEMS.filter((i) => i.category === catId);
    const rows = items
      .map(
        (item) => `
      <div class="cost-row" data-item-id="${item.id}">
        <span class="cost-row-name">${item.name}</span>
        <span class="cost-row-qty">${formatQty(item.qty)}</span>
        <span class="cost-row-total">${formatMoney(item.total)}</span>
      </div>`
      )
      .join('');
    return `
      <section class="cost-category">
        <div class="cost-category-header">
          <span>${CATEGORIES[catId]}</span>
          <span>${formatMoney(categoryTotal(catId))}</span>
        </div>
        ${rows}
      </section>`;
  }).join('');

  panelEl.innerHTML = `
    <div class="cost-panel-header">
      <span>Full Cost Breakdown</span>
      <button id="cost-panel-close" aria-label="Close">&times;</button>
    </div>
    <div class="cost-panel-body">${sections}</div>
    <div class="cost-panel-footer">
      <span>Grand Total</span>
      <span>${formatMoney(GRAND_TOTAL)}</span>
    </div>
  `;

  document.getElementById('app').appendChild(panelEl);
  document.getElementById('cost-panel-close').addEventListener('click', closeCostPanel);
  window.__costCatalogTotal = GRAND_TOTAL;
}

export function openCostPanel() {
  isOpen = true;
  panelEl.classList.remove('closed');
}

export function closeCostPanel() {
  isOpen = false;
  panelEl.classList.add('closed');
}

export function toggleCostPanel() {
  isOpen ? closeCostPanel() : openCostPanel();
}

export function highlightCostRow(hotspotId, itemIds) {
  if (!itemIds || !itemIds.length) return;
  openCostPanel();
  let first = null;
  itemIds.forEach((id) => {
    const row = panelEl.querySelector(`[data-item-id="${id}"]`);
    if (!row) return;
    if (!first) first = row;
    row.classList.remove('row-flash');
    void row.offsetWidth; // restart the CSS animation if it's already flashing
    row.classList.add('row-flash');
  });
  first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
