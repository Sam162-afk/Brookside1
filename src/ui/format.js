export function formatMoney(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatQty(qty) {
  return typeof qty === 'number' ? qty.toLocaleString('en-US') : String(qty);
}
