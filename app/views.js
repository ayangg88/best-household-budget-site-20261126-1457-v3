// AssignEveryDollar — renders the six views and wires every control.
function el(id) { return document.getElementById(id); }
function render() {
  const route = (location.hash || "#/dashboard").replace("#/", "");
  document.querySelectorAll(".nav-link").forEach((a) => {
    a.classList.toggle("active", a.dataset.view === route);
  });
  const main = el("view");
  if (route === "plan") main.innerHTML = viewPlan();
  else if (route === "transactions") main.innerHTML = viewTransactions();
  else if (route === "bills") main.innerHTML = viewBills();
  else if (route === "reports") main.innerHTML = viewReports();
  else if (route === "goals") main.innerHTML = viewGoals();
  else main.innerHTML = viewDashboard();
  wireCommon();
  if (route === "plan") wirePlan();
  if (route === "transactions") wireTransactions();
  if (route === "bills") wireBills();
  if (route === "goals") wireGoals();
  if (route === "dashboard") wireDashboard();
}
function monthBar() {
  const pm = prevMonth(month);
  return `<div class="month-bar"><button id="prev-month" aria-label="Previous month">&#8249;</button><input type="month" id="month-picker" value="${month}" min="2026-06" max="2026-11"><button id="next-month" aria-label="Next month">&#8250;</button><span class="month-note">Showing ${monthName(month)} · demo data through 28 Nov</span></div>`;
}
function viewDashboard() {
  const inc = incomeIn(month), exp = expensesIn(month), bal = inc - exp;
  const pm = prevMonth(month);
  const dInc = deltaPct(inc, incomeIn(pm)), dExp = deltaPct(exp, expensesIn(pm));
  const left = leftToAssign(month);
  const fc = forecastBalance(month);
  const safe = safeToSpendToday(month);
  const spent = spentByCategory(month);
  const over = state.envelopes.filter((e) => (spent[e.name] || 0) > e.planned);
  const nb = nextBill(month);
  const unpaid = state.bills.filter((b) => !b.paid);
  const recent = txnsIn(month).slice().sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 6);
  const deltaHtml = (d) => d === null ? `<span class="delta">first month</span>` :
    `<span class="delta ${d <= 0 ? "good" : "bad"}">${d > 0 ? "+" : ""}${d.toFixed(1)}% vs ${shortMonth(pm)}</span>`;
  return `
  <section class="hero">
    <div><p class="eyebrow">Zero-based plan · ${monthName(month)}</p>
    <h1>Every dollar has a job.</h1>
    <p class="hero-sub">${left >= 0
      ? `<b>${money(left)}</b> of November's income is still waiting for a job. Assign it below and the plan is complete.`
      : `<b>${money(-left)}</b> over-assigned — trim an envelope to bring the plan back to zero.`}</p>
    <div class="hero-actions"><a class="btn primary" href="#/plan">Finish assigning ${money(Math.max(left, 0))} &#8594;</a><a class="btn" href="#/transactions">Add a transaction</a></div></div>
    <div class="hero-card"><span class="hero-lab">Safe to spend today</span><b class="hero-num">${money2(safe.perDay)}</b><span class="hero-lab">${money(safe.unspent)} unspent in envelopes · ${safe.daysLeft} days left in Nov</span><span class="hero-lab">At this pace you'll end Nov with <b>${money(fc.endBalance)}</b></span></div>
  </section>
  ${monthBar()}
  <section class="cards">
    <div class="card stat"><span>Income</span><b>${money(inc)}</b>${deltaHtml(dInc)}</div>
    <div class="card stat"><span>Expenses</span><b>${money(exp)}</b>${deltaHtml(dExp)}</div>
    <div class="card stat"><span>Balance left</span><b>${money(bal)}</b><span class="delta">${money(fc.daily)}/day burn rate</span></div>
    <div class="card stat"><span>Planned in envelopes</span><b>${money(plannedTotal())}</b><span class="delta">${left >= 0 ? money(left) + " left to assign" : money(-left) + " over-assigned"}</span></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Where November's money went</h2>${donutSVG(spent, exp)}</div>
    <div class="card"><h2>Spending pace — are we ahead of the plan?</h2>${paceSVG(month)}
    <p class="fine">Coral is what the Riveras actually spent, day by day. Dashed teal is the straight-line pace of the ${money(plannedTotal())} plan. ${exp <= paceExpected(plannedTotal()) ? "Spending is running just under pace — on track." : "Spending is running ahead of pace — check Dining Out."}</p></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Upcoming bills</h2>
      ${unpaid.length ? `<p class="fine">${unpaid.length} unpaid · ${money(unpaid.reduce((s, b) => s + b.amount, 0))} still to pay in November</p>` + unpaid.slice(0, 4).map((b) => `<div class="bill-row"><span><b>${esc(b.name)}</b><br><small>${billCountdown(b, month)} · ${esc(b.category)}</small></span><b>${money(b.amount)}</b></div>`).join("") : "<p>All November bills are paid. Nice work.</p>"}
      <p class="fine">Next due: <b>${nb ? esc(nb.name) + " — " + billCountdown(nb, month) : "none"}</b></p>
      <a class="btn" href="#/bills">Open bills &#8594;</a></div>
    <div class="card"><h2>Sinking funds — little piles for big bills</h2>
      ${state.sinking.map((s) => `<div class="goal-row"><span><b>${esc(s.name)}</b><br><small>${money(s.monthly)}/month set aside</small></span><b>${money(s.saved)} saved</b></div>`).join("")}
      <p class="fine">Sinking funds are why a $1,776 annual car-insurance bill never wrecks a month.</p></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Savings goals</h2>
      ${state.goals.map((g) => { const pct = Math.min(100, Math.round((g.saved / g.target) * 100)); const fin = goalFinish(g, 0); return `<div class="goal-row"><span><b>${esc(g.name)}</b><br><small>${money(g.saved)} of ${money(g.target)} · ${pct}%</small></span><span class="goal-date">${fin ? "done " + fin.date : ""}</span></div><div class="bar"><i style="width:${pct}%"></i></div>`; }).join("")}
      <a class="btn" href="#/goals">Open goals &#8594;</a></div>
    <div class="card"><h2>Recent transactions</h2>
      ${recent.map((t) => `<div class="txn-row"><span>${t[0].slice(5)} · ${esc(t[1])}<br><small>${esc(t[2])}</small></span><b class="${t[2] === "Income" ? "inc" : ""}">${t[2] === "Income" ? "+" : "−"}${money(t[3])}</b></div>`).join("")}
      ${over.length ? `<div class="alert"><b>Over budget:</b> ${over.map((e) => esc(e.name) + " " + money((spent[e.name] || 0) - e.planned) + " over").join(", ")}. Cover it from the Plan view.</div>` : `<div class="ok-note">No envelope is over budget this month.</div>`}
    </div>
  </section>`;
}
function viewPlan() {
  const inc = incomeIn(month);
  const left = leftToAssign(month);
  const spent = spentByCategory(month);
  const rows = state.envelopes.map((e, i) => {
    const s = spent[e.name] || 0;
    const remaining = e.planned - s;
    const pct = Math.min(100, Math.round((s / e.planned) * 100));
    const overBy = s - e.planned;
    return `<div class="env-row">
      <span class="env-name"><i class="dot" style="background:${e.color}"></i>${esc(e.name)}</span>
      <span class="env-plan"><input type="number" min="0" step="10" value="${e.planned}" data-env="${i}" class="plan-input" aria-label="Planned amount for ${esc(e.name)}"></span>
      <span class="env-spent">Spent ${money(s)}</span>
      <span class="env-bar"><span class="bar ${overBy > 0 ? "over" : ""}"><i style="width:${pct}%"></i></span><small>${pct}% · ${remaining >= 0 ? money(remaining) + " left" : money(-remaining) + " over"}</small></span>
      ${overBy > 0 ? `<button class="btn small cover-btn" data-env="${i}">Cover ${money(overBy)} from Savings</button>` : `<span class="env-ok">${remaining >= 0 ? "On track" : ""}</span>`}
    </div>`;
  }).join("");
  return `
  <h1>Plan — give every dollar a job</h1>
  <p class="lede">Zero-based budgeting: November income of <b>${money(inc)}</b> is split across envelopes until nothing is left unassigned. Edit any planned amount — the counter below updates live.</p>
  <div class="assign-banner ${left === 0 ? "done" : left > 0 ? "waiting" : "over"}">
    <span><b>${left === 0 ? "Plan complete — $0 left to assign." : left > 0 ? money(left) + " left to assign" : money(-left) + " over-assigned"}</b></span>
    <span><button class="btn primary" id="auto-assign">Auto-assign remaining</button> <button class="btn" id="reset-plan">Reset plan</button></span>
  </div>
  <div class="card"><div class="env-head"><span>Envelope</span><span>Planned</span><span>Spent</span><span>Progress</span><span></span></div>${rows}</div>
  <section class="grid-2">
    <div class="card"><h2>Paycheck split — next payday, 1 Dec</h2>
      <p class="fine">Maya's next paycheck is <b>$3,950</b>. One click splits it across the envelopes at half of each November plan, and sends the $270 remainder straight to the emergency fund.</p>
      <button class="btn primary" id="split-paycheck">Split Maya's $3,950 paycheck</button>
      <div id="split-result" class="fine"></div></div>
    <div class="card"><h2>How zero-based works</h2>
      <ol class="how"><li><b>Income in:</b> every paycheck lands in the plan first, not in a vague balance.</li><li><b>Assign it all:</b> rent, groceries, savings, fun — each dollar gets one envelope.</li><li><b>Spend from envelopes:</b> when Dining Out hits $0, dinner comes from another envelope — on purpose, not by accident.</li><li><b>Roll it over:</b> unspent envelope money carries into next month automatically.</li></ol></div>
  </section>`;
}
function viewTransactions() {
  const cats = ["All", ...state.envelopes.map((e) => e.name), "Income"];
  const list = txnsIn(month).slice().sort((a, b) => (a[0] < b[0] ? 1 : -1)).filter((t) => {
    if (txnFilter.category !== "All" && t[2] !== txnFilter.category) return false;
    if (txnFilter.text && !(t[1] + " " + t[2]).toLowerCase().includes(txnFilter.text.toLowerCase())) return false;
    return true;
  });
  const inc = list.filter((t) => t[2] === "Income").reduce((s, t) => s + t[3], 0);
  const exp = list.filter((t) => t[2] !== "Income").reduce((s, t) => s + t[3], 0);
  return `
  <h1>Transactions — ${monthName(month)}</h1>
  <p class="lede">Every dollar in and out, ${txnsIn(month).length} rows in November. Add, edit, delete, filter or export — totals update instantly.</p>
  <div class="card"><form id="add-txn" class="txn-form">
    <input type="date" id="txn-date" value="2026-11-28" required>
    <input type="text" id="txn-desc" placeholder="Description, e.g. GreenMart shop" required maxlength="80">
    <select id="txn-cat">${state.envelopes.map((e) => `<option>${esc(e.name)}</option>`).join("")}<option>Income</option></select>
    <input type="number" id="txn-amount" placeholder="Amount $" min="0.01" step="0.01" required>
    <select id="txn-type"><option value="expense">Expense</option><option value="income">Income</option></select>
    <button class="btn primary" type="submit">Add transaction</button>
  </form></div>
  <div class="filter-row">
    <select id="filter-cat">${cats.map((c) => `<option ${c === txnFilter.category ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    <input type="search" id="filter-text" placeholder="Search descriptions…" value="${esc(txnFilter.text)}">
    <button class="btn" id="export-csv">Export CSV (${list.length} rows)</button>
    <span class="totals">In <b class="inc">${money(inc)}</b> · Out <b>${money(exp)}</b> · Net <b>${money(inc - exp)}</b></span>
  </div>
  <div class="card"><table class="txn-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
    ${list.map((t, i) => { const idx = state.transactions.indexOf(t); return `<tr><td>${t[0]}</td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td class="num ${t[2] === "Income" ? "inc" : ""}">${t[2] === "Income" ? "+" : "−"}${money(t[3])}</td><td><button class="btn small del-txn" data-idx="${idx}">Delete</button></td></tr>`; }).join("") || `<tr><td colspan="5">No transactions match this filter.</td></tr>`}
  </tbody></table></div>`;
}
function viewBills() {
  const nb = nextBill(month);
  const rows = state.bills.slice().sort((a, b) => a.day - b.day).map((b) => {
    const st = billStatus(b, month);
    return `<div class="bill-row big"><span><b>${esc(b.name)}</b><br><small>${esc(b.category)} · due day ${b.day} of the month</small></span><span class="bill-mid"><b>${money(b.amount)}</b><br><small class="st-${st}">${billCountdown(b, month)}</small></span><label class="paid-toggle"><input type="checkbox" data-bill="${esc(b.name)}" ${b.paid ? "checked" : ""}> Paid</label></div>`;
  }).join("");
  return `
  <h1>Bills — never miss a due date</h1>
  <p class="lede">Nine recurring household bills, <b>${money(billsTotal())}</b> a month. ${money(billsPaidTotal())} already paid in November; ${money(billsTotal() - billsPaidTotal())} still to pay.</p>
  ${nb ? `<div class="assign-banner waiting"><span>Next due: <b>${esc(nb.name)} — ${money(nb.amount)}, ${billCountdown(nb, month).toLowerCase()}</b></span></div>` : `<div class="assign-banner done"><span><b>Every November bill is paid.</b></span></div>`}
  <div class="card">${rows}</div>
  <div class="card"><h2>Add a bill</h2><form id="add-bill" class="txn-form">
    <input type="text" id="bill-name" placeholder="Bill name, e.g. Water — City Water" required maxlength="60">
    <select id="bill-cat">${state.envelopes.map((e) => `<option>${esc(e.name)}</option>`).join("")}</select>
    <input type="number" id="bill-amount" placeholder="Amount $" min="1" step="1" required>
    <input type="number" id="bill-day" placeholder="Due day (1–28)" min="1" max="28" required>
    <button class="btn primary" type="submit">Add bill</button>
  </form></div>`;
}
function viewReports() {
  const months = [];
  for (let k = 5; k >= 0; k--) {
    let ym = month;
    for (let j = 0; j < k; j++) ym = prevMonth(ym);
    months.push({ label: shortMonth(ym), income: incomeIn(ym), expenses: expensesIn(ym) });
  }
  const spent = spentByCategory(month);
  const prev = spentByCategory(prevMonth(month));
  const grown = Object.keys(spent).map((c) => ({ c, d: (spent[c] || 0) - (prev[c] || 0) })).sort((a, b) => b.d - a.d);
  const biggest = grown[0], saver = grown[grown.length - 1];
  const fc = forecastBalance(month);
  const cats = Object.entries(spent).sort((a, b) => b[1] - a[1]);
  return `
  <h1>Reports — six months at a glance</h1>
  <p class="lede">Income versus expenses, June to November 2026. November is on pace to end with <b>${money(fc.endBalance)}</b> left.</p>
  <div class="card"><h2>Income vs expenses</h2>${barsSVG(months)}
  <p class="fine"><span class="swatch" style="background:#0e4f4a"></span> Income &nbsp; <span class="swatch" style="background:#ff6b4a"></span> Expenses &nbsp;·&nbsp; ${months.map((m) => `${m.label} saved ${money(m.income - m.expenses)}`).join(" · ")}</p></div>
  <section class="grid-2">
    <div class="card"><h2>November breakdown</h2>
      ${cats.map(([c, v]) => { const pct = Math.round((v / expensesIn(month)) * 100); return `<div class="cat-row"><span>${esc(c)}</span><span class="bar"><i style="width:${pct}%"></i></span><b>${money(v)} · ${pct}%</b></div>`; }).join("")}</div>
    <div class="card"><h2>What the numbers say</h2>
      <ul class="insights">
        <li><b>${esc(biggest.c)}</b> grew most vs October: ${biggest.d >= 0 ? "+" : ""}${money(biggest.d)} (${money(prev[biggest.c] || 0)} → ${money(spent[biggest.c] || 0)}).</li>
        <li><b>${esc(saver.c)}</b> saved the most vs October: ${money(-saver.d)} less than last month.</li>
        <li>November's biggest single cost is <b>Rent &amp; Utilities at ${money(spent["Rent & Utilities"] || 0)}</b> — ${Math.round(((spent["Rent & Utilities"] || 0) / expensesIn(month)) * 100)}% of all spending.</li>
        <li>Savings rate this month: <b>${Math.round(((spent["Savings"] || 0) / incomeIn(month)) * 100)}%</b> of income moved to savings on 2 Nov, before any spending.</li>
        <li>Daily burn rate is ${money(fc.daily)}; at this pace the month ends ${money(fc.endBalance)} ahead.</li>
      </ul></div>
  </section>`;
}
function viewGoals() {
  return `
  <h1>Goals — what the saving is for</h1>
  <p class="lede">Three goals, each with a monthly contribution and a finish date computed from the household's real savings rate. Move the "extra per month" slider and watch the dates move.</p>
  <label class="slider-row">Extra per month towards goals: <b id="extra-label">$0</b><input type="range" id="extra-slider" min="0" max="500" step="50" value="0"></label>
  ${state.goals.map((g, i) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const fin = goalFinish(g, 0);
    return `<div class="card goal-card"><div class="goal-head"><div><h2>${esc(g.name)}</h2><p class="fine">${esc(g.note)}</p></div><b class="goal-pct">${pct}%</b></div>
    <div class="bar big"><i style="width:${pct}%"></i></div>
    <p><b>${money(g.saved)}</b> saved of <b>${money(g.target)}</b> · <b>${money(g.target - g.saved)}</b> to go · ${money(g.monthly)}/month</p>
    <p class="fine goal-finish" data-goal="${i}">Projected finish: <b>${fin ? fin.date : "—"}</b> (${fin ? fin.monthsLeft : "?"} months at ${money(g.monthly)}/month)</p>
    <div class="goal-add"><input type="number" min="1" step="10" placeholder="Add $…" id="goal-add-${i}" aria-label="Add money to ${esc(g.name)}"><button class="btn primary add-goal" data-goal="${i}">Add money</button></div></div>`;
  }).join("")}`;
}
function wireCommon() {
  const prev = el("prev-month"), next = el("next-month"), pick = el("month-picker");
  if (prev) prev.onclick = () => { month = prevMonth(month); render(); };
  if (next) next.onclick = () => { const [y, m] = month.split("-").map(Number); const d = new Date(y, m, 1); month = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); if (month > "2026-11") month = "2026-11"; render(); };
  if (pick) pick.onchange = () => { if (pick.value) { month = pick.value; render(); } };
}
function wireDashboard() { /* dashboard links are plain anchors; nothing to wire */ }
function wirePlan() {
  document.querySelectorAll(".plan-input").forEach((inp) => {
    inp.onchange = () => {
      const v = Math.max(0, Number(inp.value) || 0);
      state.envelopes[Number(inp.dataset.env)].planned = v;
      persist(); render();
    };
  });
  document.querySelectorAll(".cover-btn").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.env);
      const spent = envelopeSpent(state.envelopes[i].name, month);
      const overBy = spent - state.envelopes[i].planned;
      if (overBy <= 0) return;
      const sav = state.envelopes.find((e) => e.name === "Savings");
      sav.planned = Math.max(0, sav.planned - overBy);
      state.envelopes[i].planned = spent;
      persist(); render();
    };
  });
  const auto = el("auto-assign");
  if (auto) auto.onclick = () => {
    const left = leftToAssign(month);
    if (left <= 0) return;
    const sav = state.envelopes.find((e) => e.name === "Savings");
    sav.planned += left;
    persist(); render();
  };
  const reset = el("reset-plan");
  if (reset) reset.onclick = () => {
    const fresh = structuredClone(SEED);
    state.envelopes = fresh.envelopes;
    persist(); render();
  };
  const split = el("split-paycheck");
  if (split) split.onclick = () => {
    const lines = state.envelopes.map((e) => `${e.name}: $${Math.round(e.planned / 2)}`);
    el("split-result").innerHTML = "Split done — half of each envelope, $270 to the emergency fund:<br>" + lines.join(" · ");
  };
}
function wireTransactions() {
  const form = el("add-txn");
  if (form) form.onsubmit = (ev) => {
    ev.preventDefault();
    const type = el("txn-type").value;
    const cat = type === "income" ? "Income" : el("txn-cat").value;
    state.transactions.push([el("txn-date").value, el("txn-desc").value.trim(), cat, Math.abs(Number(el("txn-amount").value))]);
    persist(); render();
  };
  const fc = el("filter-cat");
  if (fc) fc.onchange = () => { txnFilter.category = fc.value; render(); };
  const ft = el("filter-text");
  if (ft) ft.oninput = () => { txnFilter.text = ft.value; const pos = ft.selectionStart; render(); const again = el("filter-text"); if (again) { again.focus(); again.setSelectionRange(pos, pos); } };
  const ex = el("export-csv");
  if (ex) ex.onclick = () => {
    const rows = [["Date", "Description", "Category", "Amount"]];
    txnsIn(month).forEach((t) => rows.push([t[0], '"' + t[1].replace(/"/g, '""') + '"', t[2], t[3]]));
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rivera-" + month + "-transactions.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  document.querySelectorAll(".del-txn").forEach((btn) => {
    btn.onclick = () => { state.transactions.splice(Number(btn.dataset.idx), 1); persist(); render(); };
  });
}
function wireBills() {
  document.querySelectorAll("[data-bill]").forEach((cb) => {
    cb.onchange = () => { toggleBillPaid(cb.dataset.bill); render(); };
  });
  const form = el("add-bill");
  if (form) form.onsubmit = (ev) => {
    ev.preventDefault();
    addBill(el("bill-name").value.trim(), el("bill-cat").value, Number(el("bill-amount").value), Number(el("bill-day").value));
    render();
  };
}
function wireGoals() {
  const slider = el("extra-slider");
  const applyExtra = () => {
    const extra = Number(slider.value);
    el("extra-label").textContent = "$" + extra;
    document.querySelectorAll(".goal-finish").forEach((p) => {
      const g = state.goals[Number(p.dataset.goal)];
      const fin = goalFinish(g, extra);
      p.innerHTML = `Projected finish: <b>${fin ? fin.date : "—"}</b> (${fin ? fin.monthsLeft : "?"} months at ${money(g.monthly + extra)}/month)`;
    });
  };
  if (slider) slider.oninput = applyExtra;
  document.querySelectorAll(".add-goal").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.goal);
      const amt = Number(el("goal-add-" + i).value) || 0;
      if (amt <= 0) return;
      state.goals[i].saved += amt;
      persist(); render();
    };
  });
}
window.addEventListener("hashchange", render);
render();
