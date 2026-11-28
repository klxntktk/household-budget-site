/* SVG charts, drawn by hand: a donut for category shares, grouped bars
   for the monthly income-versus-spending trend, and horizontal bars for
   budget against actual. Every chart is a plain SVG string, so it works
   offline and stays tiny. */

import { money0 } from "./state.js";

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return "M " + x1.toFixed(2) + " " + y1.toFixed(2) +
    " A " + r + " " + r + " 0 " + large + " 1 " + x2.toFixed(2) + " " + y2.toFixed(2);
}

/* Donut: segments is [{ label, value, color }]. The hole shows the total. */
export function donut(segments, size, thickness) {
  const total = segments.reduce((s, g) => s + g.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  let angle = 0;
  let parts = "";
  for (const g of segments) {
    if (g.value <= 0) continue;
    const sweep = (g.value / total) * 360;
    const end = angle + sweep;
    /* a tiny gap between slices so they read as separate pieces */
    const gap = 1.2;
    const a0 = angle + gap / 2;
    const a1 = Math.max(a0 + 0.1, end - gap / 2);
    parts += '<path d="' + arcPath(cx, cy, r, a0, a1) +
      '" fill="none" stroke="' + g.color + '" stroke-width="' + thickness +
      '" stroke-linecap="butt"><title>' + g.label + ": " + money0(g.value) +
      "</title></path>";
    angle = end;
  }
  const center =
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">' +
    money0(total) +
    '</text><text x="' + cx + '" y="' + (cy + 16) +
    '" text-anchor="middle" class="donut-label">spent in Nov</text>';
  return '<svg viewBox="0 0 ' + size + " " + size +
    '" style="width:' + size + "px;height:" + size + 'px;flex:0 0 auto" role="img" aria-label="Spending by category" class="chart-svg">' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r +
    '" fill="none" stroke="#eef1f4" stroke-width="' + thickness + '"/>' +
    parts + center + "</svg>";
}

/* Grouped vertical bars. series is [{ name, color, values: number[] }],
   labels is the x labels. Returns an SVG string. */
export function groupedBars(series, labels, opts) {
  const o = Object.assign({ width: 720, height: 260, max: 0, format: money0 }, opts || {});
  const padL = 52;
  const padB = 28;
  const padT = 18;
  const plotW = o.width - padL - 12;
  const plotH = o.height - padT - padB;
  let max = o.max;
  if (!max) {
    for (const s of series) for (const v of s.values) max = Math.max(max, v);
  }
  max = max * 1.08;
  const groupW = plotW / labels.length;
  const barW = Math.max(6, Math.min(26, (groupW - 14) / series.length));
  const y = (v) => padT + plotH - (v / max) * plotH;
  let grid = "";
  for (let i = 0; i <= 4; i++) {
    const gy = padT + (plotH / 4) * i;
    const val = max * (1 - i / 4);
    grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (o.width - 12) +
      '" y2="' + gy + '" class="grid-line"/>' +
      '<text x="' + (padL - 8) + '" y="' + (gy + 4) +
      '" text-anchor="end" class="axis-label">' + o.format(val) + "</text>";
  }
  let bars = "";
  labels.forEach((lab, i) => {
    const gx = padL + groupW * i;
    series.forEach((s, j) => {
      const v = s.values[i];
      const bw = barW;
      const bx = gx + (groupW - barW * series.length) / 2 + j * bw;
      const by = y(v);
      bars += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) +
        '" width="' + (bw - 2) + '" height="' + Math.max(0, padT + plotH - by).toFixed(1) +
        '" rx="3" fill="' + s.color + '"><title>' + s.name + " · " + lab +
        ": " + o.format(v) + "</title></rect>";
    });
    bars += '<text x="' + (gx + groupW / 2) + '" y="' + (o.height - 8) +
      '" text-anchor="middle" class="axis-label">' + lab + "</text>";
  });
  return '<svg viewBox="0 0 ' + o.width + " " + o.height +
    '" role="img" aria-label="Monthly income and spending" class="chart-svg">' +
    grid + bars + "</svg>";
}

/* Horizontal bars: one row per item, budget as a track and actual as a
   filled bar. rows is [{ label, budget, actual, color }]. Over-budget
   rows are flagged in red by the caller through the color. */
export function budgetBars(rows, opts) {
  const o = Object.assign({ width: 720, rowH: 30, format: money0 }, opts || {});
  const padL = 128;
  const padR = 96;
  const plotW = o.width - padL - padR;
  const height = rows.length * o.rowH + 12;
  let max = 0;
  for (const r of rows) max = Math.max(max, r.budget, r.actual);
  max = max * 1.05;
  let out = "";
  rows.forEach((r, i) => {
    const y = 8 + i * o.rowH;
    const cy = y + 11;
    const bw = (r.budget / max) * plotW;
    const aw = (r.actual / max) * plotW;
    const over = r.actual > r.budget;
    out += '<text x="0" y="' + (cy + 4) + '" class="bar-label">' + r.label + "</text>";
    out += '<rect x="' + padL + '" y="' + y + '" width="' + bw.toFixed(1) +
      '" height="12" rx="6" fill="#e8edf1"/>';
    out += '<rect x="' + padL + '" y="' + y + '" width="' + aw.toFixed(1) +
      '" height="12" rx="6" fill="' + (over ? "#e05252" : r.color) + '">' +
      "<title>" + r.label + ": spent " + o.format(r.actual) + " of " +
      o.format(r.budget) + " budgeted</title></rect>";
    out += '<text x="' + (padL + plotW + 10) + '" y="' + (cy + 4) +
      '" class="bar-value' + (over ? " over" : "") + '">' +
      o.format(r.actual) + " / " + o.format(r.budget) + "</text>";
  });
  return '<svg viewBox="0 0 ' + o.width + " " + height +
    '" role="img" aria-label="Budget against actual" class="chart-svg">' + out + "</svg>";
}

/* Small legend list for a donut: color dot, name, amount, share. */
export function legend(items, total) {
  return items
    .map((g) => {
      const share = total > 0 ? Math.round((g.value / total) * 100) : 0;
      return '<div class="legend-row"><span class="legend-dot" style="background:' +
        g.color + '"></span><span class="legend-name">' + g.label +
        '</span><span class="legend-val">' + money0(g.value) +
        '</span><span class="legend-share">' + share + "%</span></div>";
    })
    .join("");
}
