import { getItem } from '../data/costCatalog.js';
import { getBundle } from '../data/hotspots.js';
import { formatMoney, formatQty } from './format.js';

let panelEl = null;

export function initInfoPopup() {
  panelEl = document.createElement('div');
  panelEl.id = 'info-popup';
  panelEl.className = 'hidden';
  document.getElementById('app').appendChild(panelEl);
}

export function hideInfoPopup() {
  panelEl.classList.add('hidden');
}

export function showInfoPopup(hotspotId) {
  const bundle = getBundle(hotspotId);
  if (!bundle) {
    hideInfoPopup();
    return;
  }

  const items = bundle.itemIds.map(getItem).filter(Boolean);
  const subtotal = items.reduce((sum, i) => sum + i.total, 0);

  const rows = items
    .map(
      (item) => `
    <div class="popup-row">
      <div class="popup-row-main">
        <span class="popup-item-name">${item.name}</span>
        <span class="popup-item-total">${formatMoney(item.total)}</span>
      </div>
      <div class="popup-row-sub">${formatQty(item.qty)} &times; ${item.unitPrice != null ? formatMoney(item.unitPrice) : '—'} &middot; ${item.description}</div>
    </div>`
    )
    .join('');

  panelEl.innerHTML = `
    <div class="popup-header">
      <span>${bundle.label}</span>
      <button id="popup-close" aria-label="Close">&times;</button>
    </div>
    <div class="popup-body">${rows}</div>
    <div class="popup-footer">
      <span>Subtotal</span>
      <span>${formatMoney(subtotal)}</span>
    </div>
  `;
  panelEl.classList.remove('hidden');
  document.getElementById('popup-close').addEventListener('click', hideInfoPopup);
}
