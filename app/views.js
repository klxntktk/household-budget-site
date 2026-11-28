/* Views: every page of the budget app, rendered from the state.
   Each view returns an HTML string; main.js swaps it into #view and
   wires the data-action buttons by delegation. All figures are computed
   live from the transactions and budgets, so adding or deleting a
   transaction updates every total, chart and budget bar at once. */

import {
  getState, categoryById, memberById, monthLabel, monthIncome,
  monthExpense, monthCategoryActual, monthCategoryBudget, monthTotals,
  novemberSummary, categorySpending, memberSpending, billsSummary,
  money, money0, pct, shortDate,
} from "./state.js";
import { CURRENT_MONTH, CURRENT_YEAR, MONTHS } from "./data.js";
import { donut, groupedBars, budgetBars, legend } from "./charts.js";
import { icon, catChip } from "./icons.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statCard(ic, label, value, sub, tone) {
  return '<div class="stat-card ' + (tone || "") + '">' +
    '<div class="stat-icon">' + icon(ic, 20) + "</div>" +
    '<div class="stat-body"><div class="stat-label">' + label + "</div>" +
    '<div class="stat-value">' + value + "</div>" +
    '<div class="stat-sub">' + sub + "</div></div></div>";
}

/* Slim intro row under the top bar: just the description and an action
   button. The page title itself already lives in the top bar, so this
   does not repeat it. */
function pageIntro(sub, actions) {
  return '<div class="page-intro"><p class="section-sub">' + sub + "</p>" +
    (actions || "") + "</div>";
}

function catName(id) {
  const c = categoryById(id);
  return c ? c.name : id;
}

function txRow(t) {
  const cat = categoryById(t.cat);
  const member = memberById(t.member);
  const isInc = t.kind === "inc";
  const sign = isInc ? "+" : "−";
  const chip = cat ? catChip(cat, 34) : "";
  const catLabel = cat ? cat.name : "Income";
  return '<div class="tx-row">' + chip +
    '<div class="tx-main"><div class="tx-desc">' + esc(t.desc) + "</div>" +
    '<div class="tx-meta">' + shortDate(t.date) + " · " + catLabel +
    " · " + (member ? esc(member.name) : "") + "</div></div>" +
    '<div class="tx-amount ' + (isInc ? "inc" : "exp") + '">' +
    sign + money(t.amount) + "</div>" +
    '<button class="icon-btn danger" data-action="delete-tx" data-id="' + t.id +
    '" title="Delete transaction" aria-label="Delete ' + esc(t.desc) + '">' +
    icon("trash", 16) + "</button></div>";
}

function billBadge(status) {
  if (status === "paid") return '<span class="badge ok">Paid</span>';
  if (status === "due") return '<span class="badge warn">Due</span>';
  return '<span class="badge mute">Upcoming</span>';
}

/* ================= Overview ================= */

function viewOverview() {
  const s = novemberSummary();
  const state = getState();
  const spending = categorySpending(CURRENT_MONTH).filter((x) => x.actual > 0);
  const totalSpent = spending.reduce((a, x) => a + x.actual, 0);
  const donutSegs = spending.map((x) => ({
    label: x.cat.name, value: x.actual, color: x.cat.color,
  }));
  const over = spending.filter((x) => x.actual > x.budget);
  const recent = state.transactions
    .slice()
    .sort((a, b) => b.date - a.date)
    .slice(0, 8);
  const bills = billsSummary();
  const upcoming = state.bills
    .filter((b) => b.status !== "paid")
    .sort((a, b) => a.dueDay - b.dueDay)
    .slice(0, 5);
  const topGoal = state.goals
    .slice()
    .sort((a, b) => b.saved / b.target - a.saved / a.target)[0];

  const overList = over.length
    ? over.map((x) => '<div class="over-row"><span class="over-dot" style="background:' +
      x.cat.color + '"></span><span>' + x.cat.name + "</span><span class='over-amt'>+" +
      money(x.actual - x.budget) + " over</span></div>").join("")
    : '<p class="empty-note">Nothing over budget this month. Nice work.</p>';

  return '<div class="stats-grid">' +
    statCard("dollar", "Income · November", money(s.income), "Salary + freelance", "good") +
    statCard("trend", "Spending · November", money(s.spending), "Excluding savings", "") +
    statCard("target", "Saved · November", money(s.saved), pct(s.savingsRate) + " savings rate", "good") +
    statCard("pie", "Ready to assign", money(s.remaining), "Left after all spending", s.remaining >= 0 ? "good" : "bad") +
    "</div>" +
    '<div class="grid-2">' +
    '<section class="card"><div class="card-head"><h2>Where November went</h2>' +
    '<a class="link" href="#/reports">Full report</a></div>' +
    '<div class="donut-wrap">' + donut(donutSegs, 210, 30) +
    '<div class="legend-col">' + legend(donutSegs, totalSpent) + "</div></div></section>" +
    '<section class="card"><div class="card-head"><h2>Budget watch</h2>' +
    '<a class="link" href="#/budget">All 12 months</a></div>' +
    '<p class="card-note">' + over.length + " of " + spending.length +
    " categories over budget in November.</p>" + overList +
    (topGoal
      ? '<div class="goal-mini"><div class="goal-mini-head"><span>' + esc(topGoal.name) +
        '</span><span>' + pct(topGoal.saved / topGoal.target) + "</span></div>" +
        '<div class="progress"><div class="progress-fill" style="width:' +
        Math.round((topGoal.saved / topGoal.target) * 100) + "%;background:" +
        topGoal.color + '"></div></div><div class="goal-mini-sub">' +
        money(topGoal.saved) + " of " + money(topGoal.target) + "</div></div>"
      : "") +
    "</section></div>" +
    '<div class="grid-2">' +
    '<section class="card"><div class="card-head"><h2>Recent transactions</h2>' +
    '<a class="link" href="#/transactions">See all</a></div>' +
    '<div class="tx-list">' + recent.map(txRow).join("") + "</div></section>" +
    '<section class="card"><div class="card-head"><h2>Upcoming bills</h2>' +
    '<a class="link" href="#/bills">All bills</a></div>' +
    (upcoming.length
      ? upcoming.map((b) => '<div class="bill-row"><div class="bill-main"><div class="bill-name">' +
        esc(b.name) + '</div><div class="bill-meta">Due Nov ' + b.dueDay + " · " +
        catName(b.cat) + "</div></div>" +
        '<div class="bill-amount">' + money(b.amount) + "</div>" +
        billBadge(b.status) + "</div>").join("")
      : '<p class="empty-note">All bills are paid for November.</p>') +
    '<div class="bill-summary"><span>Still to pay in November</span><strong>' +
    money(bills.dueTotal) + "</strong></div>" +
    '<div class="bill-summary"><span>Subscriptions each month</span><strong>' +
    money(bills.subsTotal) + "</strong></div></section></div>";
}

/* ================= Budget (12 months) ================= */

let budgetMonth = CURRENT_MONTH;

function viewBudget() {
  const state = getState();
  const months = monthTotals();
  const yearBudget = state.categories.reduce((a, c) => a + (state.budgets[c.id] || 0), 0) * 12;
  let yearActual = 0;
  for (const m of months) yearActual += m.expense;
  const overMonths = months.filter((m) => m.expense > state.categories.reduce((a, c) => a + (state.budgets[c.id] || 0), 0)).length;

  const headCells = MONTHS.map((m, i) =>
    '<th class="month-col' + (i === budgetMonth ? " selected" : "") +
    '" data-action="pick-month" data-month="' + i + '">' + m.slice(0, 3) + "</th>").join("");

  const rows = state.categories.map((c) => {
    const cells = MONTHS.map((m, i) => {
      const actual = monthCategoryActual(c.id, i);
      const budget = monthCategoryBudget(c.id);
      const over = actual > budget;
      return '<td class="month-col' + (i === budgetMonth ? " selected" : "") +
        (over ? " over" : "") + '" data-action="pick-month" data-month="' + i + '">' +
        '<span class="cell-actual">' + money0(actual) + "</span>" +
        '<span class="cell-budget">of ' + money0(budget) + "</span></td>";
    }).join("");
    return '<tr><th class="cat-col"><span class="cat-dot" style="background:' +
      c.color + '"></span>' + c.name + "</th>" + cells + "</tr>";
  }).join("");

  const totalsRow = MONTHS.map((m, i) => {
    const tot = months[i].expense;
    const bud = state.categories.reduce((a, c) => a + (state.budgets[c.id] || 0), 0);
    return '<td class="month-col' + (i === budgetMonth ? " selected" : "") +
      (tot > bud ? " over" : "") + '"><span class="cell-actual">' + money0(tot) +
      "</span></td>";
  }).join("");

  const monthCats = categorySpending(budgetMonth);
  const barRows = monthCats.map((x) => ({
    label: x.cat.name, budget: x.budget, actual: x.actual, color: x.cat.color,
  }));

  const editRows = state.categories.map((c) =>
    '<div class="edit-row"><span class="cat-dot" style="background:' + c.color +
    '"></span><span class="edit-name">' + c.name + '</span><label class="edit-field">Monthly budget $<input type="number" min="0" step="1" value="' +
    (state.budgets[c.id] || 0) + '" data-action="budget-input" data-cat="' + c.id +
    '" aria-label="Monthly budget for ' + c.name + '"></label></div>').join("");

  return '<div class="stats-grid">' +
    statCard("pie", "Budgeted for the year", money(yearBudget), "12 categories × 12 months", "") +
    statCard("trend", "Actually spent in 2026", money(yearActual), "Sum of all 12 months", "") +
    statCard("alert", "Months over budget", overMonths + " of 12", "Tap a month column to inspect it", overMonths > 0 ? "bad" : "good") +
    statCard("target", "November savings", money(monthCategoryActual("savings", CURRENT_MONTH)), "Transferred to savings", "good") +
    "</div>" +
    '<section class="card"><div class="card-head"><h2>12-month budget vs actual</h2>' +
    '<span class="card-note">Red means over budget. Tap any month to see its detail below.</span></div>' +
    '<div class="table-scroll"><table class="budget-table"><thead><tr><th class="cat-col">Category</th>' +
    headCells + "</tr></thead><tbody>" + rows +
    '<tr class="total-row"><th class="cat-col">Total spent</th>' + totalsRow + "</tr>" +
    "</tbody></table></div></section>" +
    '<div class="grid-2">' +
    '<section class="card"><div class="card-head"><h2>' + monthLabel(budgetMonth) +
    ' — budget vs actual</h2></div>' + budgetBars(barRows, { width: 680 }) + "</section>" +
    '<section class="card"><div class="card-head"><h2>Edit monthly budgets</h2>' +
    '<span class="card-note">Changes save automatically.</span></div>' +
    '<div class="edit-list">' + editRows + "</div></section></div>";
}

/* ================= Transactions ================= */

const txFilter = { q: "", cat: "all", member: "all", kind: "all", month: "all" };
let txFormOpen = false;

export function txResultsHtml() {
  const state = getState();
  const q = txFilter.q.trim().toLowerCase();
  const list = state.transactions.filter((t) => {
    if (txFilter.kind !== "all" && t.kind !== txFilter.kind) return false;
    if (txFilter.cat !== "all" && t.cat !== txFilter.cat) return false;
    if (txFilter.member !== "all" && t.member !== txFilter.member) return false;
    if (txFilter.month !== "all" && t.date.getMonth() !== Number(txFilter.month)) return false;
    if (q && t.desc.toLowerCase().indexOf(q) === -1) return false;
    return true;
  }).sort((a, b) => b.date - a.date);
  const inc = list.filter((t) => t.kind === "inc").reduce((s, t) => s + t.amount, 0);
  const exp = list.filter((t) => t.kind === "exp").reduce((s, t) => s + t.amount, 0);
  return '<div class="filter-summary"><span>' + list.length + ' transactions</span><span class="inc">Income ' +
    money(inc) + '</span><span class="exp">Spending ' + money(exp) + "</span></div>" +
    '<div class="tx-list">' +
    (list.length ? list.map(txRow).join("") : '<p class="empty-note">No transactions match these filters.</p>') +
    "</div>";
}

function viewTransactions() {
  const state = getState();
  const cats = state.categories;
  const catOptions = '<option value="all">All categories</option>' +
    cats.map((c) => '<option value="' + c.id + '"' +
      (txFilter.cat === c.id ? " selected" : "") + ">" + c.name + "</option>").join("");
  const memOptions = '<option value="all">All members</option>' +
    state.members.map((m) => '<option value="' + m.id + '"' +
      (txFilter.member === m.id ? " selected" : "") + ">" + esc(m.name) + "</option>").join("");
  const monthOptions = '<option value="all">All months</option>' +
    '<option value="10"' + (txFilter.month === "10" ? " selected" : "") + ">November 2026</option>" +
    '<option value="9"' + (txFilter.month === "9" ? " selected" : "") + ">October 2026</option>";

  const form = txFormOpen ? txForm() : "";

  return pageIntro("Every dollar in and out. Add one and every total on this site updates at once.",
    '<button class="btn primary" data-action="toggle-tx-form">' + icon("plus", 16) +
    " Add transaction</button>") +
    form +
    '<section class="card"><div class="filter-bar">' +
    '<label class="filter-search">' + icon("search", 16) +
    '<input type="search" placeholder="Search transactions…" value="' + esc(txFilter.q) +
    '" data-action="tx-search" aria-label="Search transactions"></label>' +
    '<select data-action="tx-cat" aria-label="Filter by category">' + catOptions + "</select>" +
    '<select data-action="tx-member" aria-label="Filter by member">' + memOptions + "</select>" +
    '<select data-action="tx-kind" aria-label="Filter by type">' +
    '<option value="all"' + (txFilter.kind === "all" ? " selected" : "") + ">All types</option>" +
    '<option value="inc"' + (txFilter.kind === "inc" ? " selected" : "") + ">Income</option>" +
    '<option value="exp"' + (txFilter.kind === "exp" ? " selected" : "") + ">Spending</option></select>" +
    '<select data-action="tx-month" aria-label="Filter by month">' + monthOptions + "</select></div>" +
    '<div id="tx-results">' + txResultsHtml() + "</div></section>";
}

function txForm() {
  const state = getState();
  const catOptions = state.categories.map((c) =>
    '<option value="' + c.id + '">' + c.name + "</option>").join("");
  const memOptions = state.members.map((m) =>
    '<option value="' + m.id + '">' + esc(m.name) + "</option>").join("") +
    '<option value="family">Whole family</option>';
  return '<section class="card form-card"><h2>New transaction</h2>' +
    '<form data-action="tx-submit" class="form-grid">' +
    '<label>Date<input type="date" name="date" value="2026-11-28" required></label>' +
    '<label>Description<input type="text" name="desc" placeholder="What was it?" maxlength="80" required></label>' +
    '<label>Amount $<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Category<select name="cat">' + catOptions + "</select></label>" +
    '<label>Member<select name="member">' + memOptions + "</select></label>" +
    '<label>Type<select name="kind"><option value="exp">Spending</option><option value="inc">Income</option></select></label>' +
    '<div class="form-actions"><button type="submit" class="btn primary">Save transaction</button>' +
    '<button type="button" class="btn" data-action="toggle-tx-form">Cancel</button></div>' +
    "</form></section>";
}

/* ================= Bills ================= */

let billFormOpen = false;

function viewBills() {
  const state = getState();
  const sum = billsSummary();
  const sorted = state.bills.slice().sort((a, b) => a.dueDay - b.dueDay);
  const subs = state.bills.filter((b) => b.cat === "subscriptions");

  const form = billFormOpen ? billForm() : "";

  return pageIntro("What is due, what is paid, and what the household subscribes to.",
    '<button class="btn primary" data-action="toggle-bill-form">' + icon("plus", 16) + " Add bill</button>") +
    form +
    '<div class="stats-grid">' +
    statCard("receipt", "Still to pay · Nov", money(sum.dueTotal), sum.due.length + " bills open", sum.dueTotal > 0 ? "bad" : "good") +
    statCard("check", "Already paid · Nov", money(sum.paidTotal), sum.paid.length + " bills paid", "good") +
    statCard("repeat", "Subscriptions / month", money(sum.subsTotal), subs.length + " active subscriptions", "") +
    statCard("calendar", "Next due", nextDueText(state), "Tap Mark paid when it clears", "") +
    "</div>" +
    '<section class="card"><div class="card-head"><h2>November bills</h2>' +
    '<span class="card-note">Due dates are for November 2026.</span></div>' +
    sorted.map((b) => {
      const cat = categoryById(b.cat);
      return '<div class="bill-row">' + (cat ? catChip(cat, 34) : "") +
        '<div class="bill-main"><div class="bill-name">' + esc(b.name) + "</div>" +
        '<div class="bill-meta">Due Nov ' + b.dueDay + " · " + catName(b.cat) +
        (b.autopay ? " · Autopay" : "") + "</div></div>" +
        '<div class="bill-amount">' + money(b.amount) + "</div>" +
        billBadge(b.status) +
        '<button class="btn small" data-action="toggle-bill" data-id="' + b.id + '">' +
        (b.status === "paid" ? "Mark unpaid" : "Mark paid") + "</button></div>";
    }).join("") + "</section>";
}

function nextDueText(state) {
  const open = state.bills
    .filter((b) => b.status !== "paid")
    .sort((a, b) => a.dueDay - b.dueDay)[0];
  return open ? "Nov " + open.dueDay + " · " + open.name : "All clear";
}

function billForm() {
  const state = getState();
  const catOptions = state.categories.map((c) =>
    '<option value="' + c.id + '">' + c.name + "</option>").join("");
  return '<section class="card form-card"><h2>New bill</h2>' +
    '<form data-action="bill-submit" class="form-grid">' +
    '<label>Name<input type="text" name="name" placeholder="e.g. Water bill" maxlength="60" required></label>' +
    '<label>Amount $<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Due day of month<input type="number" name="dueDay" min="1" max="28" value="15" required></label>' +
    '<label>Category<select name="cat">' + catOptions + "</select></label>" +
    '<div class="form-actions"><button type="submit" class="btn primary">Save bill</button>' +
    '<button type="button" class="btn" data-action="toggle-bill-form">Cancel</button></div>' +
    "</form></section>";
}

/* ================= Goals ================= */

function viewGoals() {
  const state = getState();
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const p = Math.round((g.saved / g.target) * 100);
    const left = g.target - g.saved;
    return '<section class="card goal-card"><div class="goal-head"><h2>' + esc(g.name) +
      '</h2><span class="goal-pct">' + p + "%</span></div>" +
      '<div class="progress big"><div class="progress-fill" style="width:' + p +
      "%;background:" + g.color + '"></div></div>' +
      '<div class="goal-nums"><span><strong>' + money(g.saved) +
      '</strong> saved</span><span><strong>' + money(left) +
      '</strong> to go</span><span>Target ' + money(g.target) + "</span></div>" +
      '<div class="goal-meta">Target date ' + esc(g.due) + " · " + money(g.monthly) +
      " / month</div>" +
      '<form data-action="goal-submit" class="goal-form"><input type="hidden" name="goal" value="' +
      g.id + '"><input type="number" name="amount" min="1" step="1" placeholder="Add $…" required aria-label="Amount to add to ' +
      esc(g.name) + '"><button type="submit" class="btn primary small">Add funds</button></form>' +
      "</section>";
  }).join("");

  return pageIntro("What the family is saving for, and how close each goal is.", "") +
    '<div class="stats-grid">' +
    statCard("target", "Saved across all goals", money(totalSaved), "of " + money(totalTarget) + " targeted", "good") +
    statCard("trend", "Monthly contributions", money(state.goals.reduce((s, g) => s + g.monthly, 0)), "Across " + state.goals.length + " goals", "") +
    statCard("calendar", "Nearest target date", nearestGoal(state), "Keep the streak going", "") +
    "</div>" +
    '<div class="grid-2">' + cards + "</div>" +
    '<section class="card form-card"><h2>Start a new goal</h2>' +
    '<form data-action="goal-new-submit" class="form-grid">' +
    '<label>Goal name<input type="text" name="name" placeholder="e.g. Summer road trip" maxlength="60" required></label>' +
    '<label>Target amount $<input type="number" name="target" min="1" step="1" placeholder="1000" required></label>' +
    '<label>Target date<input type="text" name="due" placeholder="e.g. Aug 2027" maxlength="20" required></label>' +
    '<label>Monthly contribution $<input type="number" name="monthly" min="0" step="1" placeholder="100"></label>' +
    '<div class="form-actions"><button type="submit" class="btn primary">Create goal</button></div>' +
    "</form></section>";
}

function nearestGoal(state) {
  /* Due dates are "Mon YYYY"; sort chronologically, not alphabetically. */
  const monthIndex = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  const key = (due) => {
    const parts = String(due).split(" ");
    const year = parseInt(parts[1], 10) || 9999;
    const month = monthIndex[parts[0]] === undefined ? 12 : monthIndex[parts[0]];
    return year * 12 + month;
  };
  const sorted = state.goals.slice().sort((a, b) => key(a.due) - key(b.due));
  return sorted.length ? sorted[0].due : "—";
}

/* ================= Reports ================= */

function viewReports() {
  const months = monthTotals();
  const incomeVals = months.map((m) => m.income);
  const expenseVals = months.map((m) => m.expense);
  const labels = MONTHS.map((m) => m.slice(0, 3));
  const spending = categorySpending(CURRENT_MONTH).filter((x) => x.actual > 0);
  const totalSpent = spending.reduce((a, x) => a + x.actual, 0);
  const donutSegs = spending.map((x) => ({
    label: x.cat.name, value: x.actual, color: x.cat.color,
  }));
  const members = memberSpending(CURRENT_MONTH)
    .filter((m) => m.total > 0)
    .sort((a, b) => b.total - a.total);
  const memberRows = members.map((m) => ({
    label: m.member.name, budget: Math.max.apply(null, members.map((x) => x.total)),
    actual: m.total, color: m.member.color,
  }));
  const avgExpense = months.reduce((s, m) => s + m.expense, 0) / 12;
  const nov = months[CURRENT_MONTH];
  const insights = buildInsights(spending, nov, avgExpense);

  return pageIntro("The year in one view: income against spending, and where the money goes.", "") +
    '<section class="card"><div class="card-head"><h2>Income vs spending · 2026</h2>' +
    '<span class="card-note">November is the live month; other months are the household\u2019s steady pattern.</span></div>' +
    groupedBars(
      [
        { name: "Income", color: "#0e9f6e", values: incomeVals },
        { name: "Spending", color: "#3b82f6", values: expenseVals },
      ],
      labels,
      { width: 720, height: 260, format: money0 }) +
    '<div class="chart-legend"><span><i style="background:#0e9f6e"></i>Income</span>' +
    '<span><i style="background:#3b82f6"></i>Spending</span></div></section>' +
    '<div class="grid-2">' +
    '<section class="card"><div class="card-head"><h2>Spending by category · Nov</h2></div>' +
    '<div class="donut-wrap">' + donut(donutSegs, 200, 28) +
    '<div class="legend-col">' + legend(donutSegs, totalSpent) + "</div></div></section>" +
    '<section class="card"><div class="card-head"><h2>Spending by member · Nov</h2></div>' +
    budgetBars(memberRows, { width: 680, format: money0 }) +
    '<p class="card-note">Bars show each member\u2019s November spending against the highest spender.</p></section></div>' +
    '<section class="card"><div class="card-head"><h2>What the numbers say</h2></div>' +
    '<ul class="insights">' + insights.map((t) => "<li>" + t + "</li>").join("") + "</ul></section>";
}

function buildInsights(spending, nov, avgExpense) {
  const out = [];
  const over = spending.filter((x) => x.actual > x.budget)
    .sort((a, b) => (b.actual - b.budget) - (a.actual - a.budget));
  if (over.length) {
    const top = over[0];
    out.push("<strong>" + top.cat.name + "</strong> is the biggest overspend in November: " +
      money(top.actual) + " against a " + money(top.budget) + " budget (" +
      money(top.actual - top.budget) + " over).");
  } else {
    out.push("No category went over budget in November.");
  }
  const topCat = spending[0];
  if (topCat) {
    out.push("<strong>" + topCat.cat.name + "</strong> is the largest spending category at " +
      money(topCat.actual) + " in November, before the fixed mortgage.");
  }
  out.push("November spending of " + money(nov.expense) + " is " +
    (nov.expense > avgExpense ? "above" : "below") + " the 2026 monthly average of " +
    money(avgExpense) + ".");
  const saved = monthCategoryActual("savings", CURRENT_MONTH);
  out.push("The family put " + money(saved) + " into savings in November — " +
    pct(saved / nov.income) + " of income — and still has " +
    money(nov.income - nov.expense) + " ready to assign.");
  const under = spending.filter((x) => x.actual < x.budget * 0.85);
  if (under.length) {
    out.push("Biggest underspend: <strong>" + under[0].cat.name + "</strong> came in " +
      money(under[0].budget - under[0].actual) + " under budget.");
  }
  return out;
}

/* ================= Settings ================= */

function viewSettings() {
  const state = getState();
  const memberRows = state.members.map((m) =>
    '<div class="member-row"><span class="member-dot" style="background:' + m.color +
    '"></span><div><div class="member-name">' + esc(m.name) +
    '</div><div class="member-role">' + esc(m.role) + "</div></div></div>").join("");
  const catRows = state.categories.map((c) =>
    '<div class="edit-row"><span class="cat-dot" style="background:' + c.color +
    '"></span><span class="edit-name">' + c.name + '</span><label class="edit-field">Monthly budget $<input type="number" min="0" step="1" value="' +
    (state.budgets[c.id] || 0) + '" data-action="budget-input" data-cat="' + c.id +
    '" aria-label="Monthly budget for ' + c.name + '"></label></div>').join("");

  return pageIntro("Who spends, and the envelopes the money is sorted into.", "") +
    '<div class="grid-2">' +
    '<section class="card"><div class="card-head"><h2>Family members</h2></div>' +
    '<div class="member-list">' + memberRows + "</div>" +
    '<form data-action="member-submit" class="form-grid"><label>Name<input type="text" name="name" placeholder="e.g. Grandma Rose" maxlength="40" required></label>' +
    '<label>Role<input type="text" name="role" placeholder="e.g. Grandma" maxlength="30"></label>' +
    '<div class="form-actions"><button type="submit" class="btn primary">Add member</button></div></form></section>' +
    '<section class="card"><div class="card-head"><h2>Categories</h2>' +
    '<span class="card-note">Budgets save automatically.</span></div>' +
    '<div class="edit-list">' + catRows + "</div>" +
    '<form data-action="category-submit" class="form-grid"><label>Name<input type="text" name="name" placeholder="e.g. Pets" maxlength="30" required></label>' +
    '<label>Monthly budget $<input type="number" name="budget" min="0" step="1" placeholder="100"></label>' +
    '<div class="form-actions"><button type="submit" class="btn primary">Add category</button></div></form></section></div>' +
    '<section class="card"><div class="card-head"><h2>Demo data</h2></div>' +
    '<p class="card-note">Everything you changed is stored in this browser only. Resetting brings back the Carter family\u2019s original November figures.</p>' +
    '<button class="btn danger" data-action="reset-demo">Reset demo data</button></section>';
}

/* ================= router ================= */

export function renderView(route) {
  switch (route) {
    case "budget": return viewBudget();
    case "transactions": return viewTransactions();
    case "bills": return viewBills();
    case "goals": return viewGoals();
    case "reports": return viewReports();
    case "settings": return viewSettings();
    case "overview":
    default: return viewOverview();
  }
}

export function setBudgetMonth(i) {
  budgetMonth = i;
}

export function setTxFilter(patch) {
  Object.assign(txFilter, patch);
}

export function setTxForm(open) {
  txFormOpen = open;
}

export function isTxFormOpen() {
  return txFormOpen;
}

export function setBillForm(open) {
  billFormOpen = open;
}

export function isBillFormOpen() {
  return billFormOpen;
}

export function getBudgetMonth() {
  return budgetMonth;
}
