// Small formatting helpers, one job each: yen amounts, percentages and dates.

const yenFormat = new Intl.NumberFormat('ja-JP');

export function yen(amount) {
  return `¥${yenFormat.format(Math.round(amount))}`;
}

export function yenSigned(amount) {
  return amount < 0 ? `−${yen(-amount)}` : yen(amount);
}

export function pct(part, whole) {
  if (!whole) return '0%';
  return `${Math.round((part / whole) * 100)}%`;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
