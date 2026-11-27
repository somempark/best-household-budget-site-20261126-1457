// SakuRumah charts: small hand-rolled SVG charts, no library.
// One job: turn the family's figures into pictures — a donut, grouped
// bars, and a trend line — with readable labels baked into the SVG.

import { moneyShort } from './format.js';

// Donut of spending by category. slices: [{label, value, color}]
export function donutChart(slices, size = 260) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const hole = r * 0.62;
  let angle = -Math.PI / 2;
  const parts = [];
  for (const s of slices) {
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    if (frac <= 0) continue;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const ix1 = cx + hole * Math.cos(a1);
    const iy1 = cy + hole * Math.sin(a1);
    const ix0 = cx + hole * Math.cos(a0);
    const iy0 = cy + hole * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${hole} ${hole} 0 ${large} 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: ${moneyShort(s.value)}</title></path>`,
    );
  }
  return `<svg class="svg-chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${moneyShort(total)}">
    ${parts.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" fill="#57534e">Spent in November</text>
    <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="22" font-weight="700" fill="#1c1917">${moneyShort(total)}</text>
  </svg>`;
}

// Grouped bars: income vs spending per month. rows: [{label, income, spending}]
export function groupedBarChart(rows, width = 640, height = 300) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spending)), 1);
  const padL = 52;
  const padB = 30;
  const padT = 18;
  const innerW = width - padL - 12;
  const innerH = height - padT - padB;
  const groupW = innerW / rows.length;
  const barW = Math.min(26, groupW / 3);
  const y = (v) => padT + innerH - (v / max) * innerH;
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padT + innerH - f * innerH;
    return `<line x1="${padL}" y1="${gy}" x2="${width - 12}" y2="${gy}" stroke="#e7e0d4" stroke-width="1"/><text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#a8a29e">${moneyShort(max * f)}</text>`;
  });
  const bars = rows.map((r, i) => {
    const gx = padL + i * groupW + groupW / 2;
    return `<rect x="${(gx - barW - 3).toFixed(1)}" y="${y(r.income).toFixed(1)}" width="${barW}" height="${(padT + innerH - y(r.income)).toFixed(1)}" rx="4" fill="#15803d"><title>${r.label ?? r.month} income ${moneyShort(r.income)}</title></rect>
    <rect x="${(gx + 3).toFixed(1)}" y="${y(r.spending).toFixed(1)}" width="${barW}" height="${(padT + innerH - y(r.spending)).toFixed(1)}" rx="4" fill="#e07856"><title>${r.label ?? r.month} spending ${moneyShort(r.spending)}</title></rect>
    <text x="${gx}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#57534e">${r.label ?? r.month}</text>`;
  });
  return `<svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending, June to November 2026">
    ${grid.join('')}${bars.join('')}
  </svg>`;
}

// Line chart of the monthly surplus (income minus spending).
export function surplusLineChart(rows, width = 640, height = 260) {
  const values = rows.map((r) => r.income - r.spending);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const padL = 52;
  const padB = 30;
  const padT = 18;
  const innerW = width - padL - 12;
  const innerH = height - padT - padB;
  const x = (i) => padL + (i / (rows.length - 1)) * innerW;
  const y = (v) => padT + innerH - ((v - min) / (max - min)) * innerH;
  const points = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const dots = values.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="5" fill="#0f766e" stroke="#fff" stroke-width="2"><title>${rows[i].label ?? rows[i].month}: ${moneyShort(v)} left over</title></circle>`).join('');
  const labels = rows.map((r, i) => `<text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#57534e">${r.label ?? r.month}</text>`).join('');
  const zeroY = y(0);
  return `<svg class="svg-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly surplus, June to November 2026">
    <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${width - 12}" y2="${zeroY.toFixed(1)}" stroke="#e7e0d4" stroke-width="1"/>
    <polyline points="${points}" fill="none" stroke="#0f766e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${labels}
  </svg>`;
}

// Horizontal bars for the 50/30/20 rule on the dashboard.
export function ruleBars(needs, wants, savings, total) {
  const row = (label, value, color, note) => {
    const p = total ? Math.round((value / total) * 100) : 0;
    return `<div class="rule-row">
      <div class="rule-top"><span><strong>${label}</strong> <span class="muted small">— ${note}</span></span><span class="goal-amt">${moneyShort(value)} · ${p}%</span></div>
      <div class="bar"><span style="width:${Math.min(100, p)}%;background:${color}"></span></div>
    </div>`;
  };
  return (
    row('Needs', needs, '#1d4ed8', 'Bills, food, transport') +
    row('Wants', wants, '#e07856', 'Fun, dining, treats') +
    row('Savings', savings, '#15803d', 'Goals & emergency fund')
  );
}
