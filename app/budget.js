// AssignEveryDollar — state, totals, zero-based plan math, forecast, pace.
let state = loadState();
let month = "2026-11"; // YYYY-MM, the month on screen
let txnFilter = { category: "All", text: "" };

function monthOf(dateStr) { return dateStr.slice(0, 7); }
function daysInMonth(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}
function monthName(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
function shortMonth(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short" });
}
function money(n) {
  const sign = n < 0 ? "-" : "";
  return sign + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
}
function money2(n) {
  const sign = n < 0 ? "-" : "";
  return sign + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function txnsIn(ym) {
  return state.transactions.filter((t) => monthOf(t[0]) === ym);
}
function incomeIn(ym) {
  return txnsIn(ym).filter((t) => t[2] === "Income").reduce((s, t) => s + t[3], 0);
}
function spentByCategory(ym) {
  const out = {};
  for (const t of txnsIn(ym)) {
    if (t[2] === "Income") continue;
    out[t[2]] = (out[t[2]] || 0) + t[3];
  }
  return out;
}
function expensesIn(ym) {
  return Object.values(spentByCategory(ym)).reduce((a, b) => a + b, 0);
}
function plannedTotal() {
  return state.envelopes.reduce((s, e) => s + e.planned, 0);
}
function leftToAssign(ym) {
  return incomeIn(ym) - plannedTotal();
}
// Days elapsed in the on-screen month (demo "today" inside November).
function dayOfMonth() {
  if (month === "2026-11") return 28;
  return daysInMonth(month);
}
// Straight-line pace: how much of each envelope "should" be spent by today.
function paceExpected(planned) {
  return (planned * dayOfMonth()) / daysInMonth(month);
}
// End-of-month forecast from the daily burn rate so far.
function forecastBalance(ym) {
  const days = daysInMonth(ym);
  const elapsed = dayOfMonth();
  const spent = expensesIn(ym);
  const daily = spent / Math.max(elapsed, 1);
  const projectedSpent = daily * days;
  return { projectedSpent, endBalance: incomeIn(ym) - projectedSpent, daily };
}
// Money in envelopes not yet spent, spread over the days left.
function safeToSpendToday(ym) {
  const spent = spentByCategory(ym);
  let unspent = 0;
  for (const e of state.envelopes) unspent += Math.max(e.planned - (spent[e.name] || 0), 0);
  const daysLeft = Math.max(daysInMonth(ym) - dayOfMonth(), 1);
  return { perDay: unspent / daysLeft, unspent, daysLeft };
}
function prevMonth(ym) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}
function deltaPct(now, before) {
  if (!before) return null;
  return ((now - before) / before) * 100;
}
// Cumulative daily spend for the pace chart (Nov 1..28).
function cumulativeSpend(ym) {
  const days = daysInMonth(ym);
  const perDay = new Array(days + 1).fill(0);
  for (const t of txnsIn(ym)) {
    if (t[2] === "Income") continue;
    perDay[Number(t[0].slice(8, 10))] += t[3];
  }
  const cum = [0];
  for (let d = 1; d <= days; d++) cum.push(cum[d - 1] + perDay[d]);
  return cum;
}
function envelopeSpent(name, ym) {
  return spentByCategory(ym)[name] || 0;
}
function goalFinish(goal, extraPerMonth) {
  const rate = goal.monthly + (extraPerMonth || 0);
  if (rate <= 0) return null;
  const monthsLeft = Math.ceil((goal.target - goal.saved) / rate);
  const base = new Date(2026, 10, 28);
  base.setMonth(base.getMonth() + monthsLeft);
  return { monthsLeft, date: base.toLocaleDateString("en-US", { month: "short", year: "numeric" }) };
}
function persist() { saveState(state); }
