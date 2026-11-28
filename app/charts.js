// AssignEveryDollar — hand-drawn inline SVG charts (no libraries).
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function donutSVG(spent, total) {
  const cx = 90, cy = 90, r = 68, circ = 2 * Math.PI * r;
  let offset = 0;
  let arcs = "";
  const entries = Object.entries(spent).filter(([, v]) => v > 0);
  for (const [name, value] of entries) {
    const frac = value / total;
    const color = (state.envelopes.find((e) => e.name === name) || {}).color || "#888";
    arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="26" stroke-dasharray="${(frac * circ).toFixed(1)} ${(circ - frac * circ).toFixed(1)}" stroke-dashoffset="${(-offset * circ).toFixed(1)}" />`;
    offset += frac;
  }
  const legend = entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value]) => {
      const color = (state.envelopes.find((e) => e.name === name) || {}).color || "#888";
      const pct = Math.round((value / total) * 100);
      return `<div class="legend-row"><span class="dot" style="background:${color}"></span><span>${esc(name)}</span><b>${money(value)} · ${pct}%</b></div>`;
    })
    .join("");
  return `<div class="donut-wrap"><svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Spending by category"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eee7d8" stroke-width="26" />${arcs}<text x="90" y="84" text-anchor="middle" class="donut-center-num">${money(total)}</text><text x="90" y="104" text-anchor="middle" class="donut-center-lab">spent in Nov</text></svg><div class="legend">${legend}</div></div>`;
}
function barsSVG(months) {
  // months: [{label, income, expenses}] — grouped bars.
  const W = 560, H = 190, padB = 22, padT = 8;
  const max = Math.max(...months.map((m) => m.income), 1);
  const bw = 26, gap = 14;
  const groupW = bw * 2 + gap;
  const totalW = months.length * groupW + (months.length - 1) * 18;
  const x0 = (W - totalW) / 2;
  let out = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Income versus expenses, last six months">`;
  months.forEach((m, i) => {
    const x = x0 + i * (groupW + 18);
    const ih = ((H - padB - padT) * m.income) / max;
    const eh = ((H - padB - padT) * m.expenses) / max;
    out += `<rect x="${x.toFixed(0)}" y="${(H - padB - ih).toFixed(0)}" width="${bw}" height="${ih.toFixed(0)}" fill="#0e4f4a" rx="3"><title>${m.label} income ${money(m.income)}</title></rect>`;
    out += `<rect x="${(x + bw + gap).toFixed(0)}" y="${(H - padB - eh).toFixed(0)}" width="${bw}" height="${eh.toFixed(0)}" fill="#ff6b4a" rx="3"><title>${m.label} expenses ${money(m.expenses)}</title></rect>`;
    out += `<text x="${(x + groupW / 2).toFixed(0)}" y="${H - 6}" text-anchor="middle" class="chart-lab">${m.label}</text>`;
  });
  out += "</svg>";
  return out;
}
function paceSVG(ym) {
  // Cumulative spend (coral line) vs straight-line pace (dashed teal).
  const W = 560, H = 170, padL = 46, padB = 20, padT = 10, padR = 10;
  const days = daysInMonth(ym);
  const cum = cumulativeSpend(ym);
  const total = cum[cum.length - 1];
  const maxV = Math.max(plannedTotal(), total) * 1.05;
  const X = (d) => padL + ((W - padL - padR) * d) / days;
  const Y = (v) => H - padB - ((H - padB - padT) * v) / maxV;
  let spendPts = "";
  const shown = dayOfMonth();
  for (let d = 0; d <= shown; d++) spendPts += `${X(d).toFixed(1)},${Y(cum[d]).toFixed(1)} `;
  const paceEnd = (plannedTotal() * shown) / days;
  const line = `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(shown)}" y2="${Y(paceEnd)}" stroke="#0e4f4a" stroke-width="2" stroke-dasharray="5 4" />`;
  const grid = [0.5, 1].map((f) => {
    const v = maxV * f;
    return `<line x1="${padL}" y1="${Y(v)}" x2="${W - padR}" y2="${Y(v)}" stroke="#e8e0cf" stroke-width="1" /><text x="${padL - 6}" y="${Y(v) + 4}" text-anchor="end" class="chart-lab">${money(v)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Spending pace versus plan"><text x="${padL - 6}" y="${Y(0) + 4}" text-anchor="end" class="chart-lab">$0</text>${grid}${line}<polyline points="${spendPts}" fill="none" stroke="#ff6b4a" stroke-width="2.5" stroke-linejoin="round" /><circle cx="${X(shown)}" cy="${Y(cum[shown])}" r="4" fill="#ff6b4a" /><text x="${X(shown) - 4}" y="${Y(cum[shown]) - 10}" text-anchor="end" class="chart-lab">spent ${money(cum[shown])}</text><text x="${X(1)}" y="${H - 4}" class="chart-lab">Nov 1</text><text x="${X(days) - 2}" y="${H - 4}" text-anchor="end" class="chart-lab">Nov ${days}</text></svg>
  <div class="pace-key"><span><i class="swatch" style="background:#ff6b4a"></i>Actual spend</span><span><i class="swatch dash" style="background:#0e4f4a"></i>Planned pace</span></div>`;
}
