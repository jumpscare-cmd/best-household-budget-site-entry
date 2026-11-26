// Charts drawn with our own code as inline SVG — no chart library.
// Each function takes plain data and returns an SVG string.

import { yen } from './format.js';

// A donut of spending by category. Slices are drawn as stroked circle arcs;
// the centre shows the total. `rows` is [{ label, value, color }].
export function donutChart(rows, size = 220) {
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  if (!total) return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"></svg>`;
  const radius = size / 2 - 14;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const slices = rows
    .filter((r) => r.value > 0)
    .map((r) => {
      const fraction = r.value / total;
      const dash = `${(fraction * circumference).toFixed(1)} ${(circumference - fraction * circumference).toFixed(1)}`;
      const circle = `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${r.color}" stroke-width="26" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += fraction * circumference;
      return circle;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${yen(total)}" class="donut">
    <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="#e9e2d4" stroke-width="26" />
    ${slices}
    <text x="50%" y="47%" text-anchor="middle" class="donut-total">${yen(total)}</text>
    <text x="50%" y="58%" text-anchor="middle" class="donut-label">spent in November</text>
  </svg>`;
}

// Horizontal bars comparing what was spent against the budget limit, one row
// per category. `rows` is [{ label, spent, limit, color }].
export function budgetBars(rows) {
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.limit)), 1);
  return rows
    .map((r) => {
      const spentPct = Math.min(100, (r.spent / max) * 100);
      const limitPct = (r.limit / max) * 100;
      const over = r.spent > r.limit;
      return `<div class="bar-row">
        <div class="bar-head"><span>${r.label}</span><span class="bar-figures">${yen(r.spent)} of ${yen(r.limit)}</span></div>
        <div class="bar-track">
          <div class="bar-fill${over ? ' over' : ''}" style="width:${spentPct.toFixed(1)}%;background:${r.color}"></div>
          <div class="bar-limit" style="left:${limitPct.toFixed(1)}%"></div>
        </div>
      </div>`;
    })
    .join('');
}

// Six-month column chart: monthly spending with a savings marker on each bar.
// `months` is [{ label, spending, savings }].
export function trendChart(months) {
  const max = Math.max(...months.map((m) => Math.max(m.spending, m.savings)), 1);
  const width = 560;
  const height = 190;
  const base = height - 26;
  const slot = width / months.length;
  const barWidth = 44;
  const bars = months
    .map((m, i) => {
      const x = i * slot + (slot - barWidth) / 2;
      const h = (m.spending / max) * (height - 60);
      const s = (m.savings / max) * (height - 60);
      return `<g>
        <rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${barWidth}" height="${h.toFixed(1)}" rx="4" fill="#2e5e4e" />
        <rect x="${x.toFixed(1)}" y="${(base - s).toFixed(1)}" width="${barWidth}" height="${Math.max(3, s).toFixed(1)}" rx="2" fill="#c2703d" opacity="0.9" />
        <text x="${(i * slot + slot / 2).toFixed(1)}" y="${(base + 18).toFixed(1)}" text-anchor="middle" class="chart-axis">${m.label}</text>
        <text x="${(i * slot + slot / 2).toFixed(1)}" y="${(base - h - 6).toFixed(1)}" text-anchor="middle" class="chart-value">${yen(m.spending)}</text>
      </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly spending, June to November 2026" class="trend">
    <line x1="0" y1="${base}" x2="${width}" y2="${base}" stroke="#d8cfbd" stroke-width="1" />
    ${bars}
  </svg>`;
}

// A thin progress bar for a savings goal, 0–100%.
export function goalBar(saved, target) {
  const pct = Math.min(100, (saved / target) * 100);
  return `<div class="bar-track slim"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:#2e5e4e"></div></div>`;
}
