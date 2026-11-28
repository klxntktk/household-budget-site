/* State: the working copy of the household data, plus every number the
   views show. The base data comes from data.js; any change the user
   makes (a new transaction, an edited budget, a paid bill, money added
   to a goal) is kept in localStorage so it survives a reload.
   November 2026 is the live month: its figures come from the real
   transactions. Other months use a fixed, deterministic estimate built
   from each category budget, so the 12-month budget and the trend chart
   always agree with the budgets. */

import {
  CATEGORIES, TRANSACTIONS, BILLS, GOALS, FAMILY,
  CURRENT_MONTH, CURRENT_YEAR, MONTHS,
} from "./data.js";

const STORE_KEY = "carter-budget-v1";

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

function reviveTransactions(list) {
  return list.map((t) => ({
    id: t.id,
    date: new Date(t.date),
    desc: t.desc,
    cat: t.cat,
    amount: t.amount,
    member: t.member,
    kind: t.kind,
  }));
}

function baseState() {
  return {
    members: deepCopy(FAMILY.members),
    categories: deepCopy(CATEGORIES),
    transactions: reviveTransactions(deepCopy(TRANSACTIONS)),
    bills: deepCopy(BILLS),
    goals: deepCopy(GOALS),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  };
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    parsed.transactions = reviveTransactions(parsed.transactions);
    return parsed;
  } catch (e) {
    return null;
  }
}

let state = loadSaved() || baseState();

export function getState() {
  return state;
}

export function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    /* storage full or unavailable: the app keeps working in memory */
  }
}

export function resetDemo() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch (e) {
    /* ignore */
  }
  state = baseState();
  persist();
}

/* ---------- lookups ---------- */

export function categoryById(id) {
  return state.categories.find((c) => c.id === id) || null;
}

export function memberById(id) {
  if (id === "family") return { id: "family", name: "Whole family", role: "", color: "#0f766e" };
  return state.members.find((m) => m.id === id) || null;
}

export function monthLabel(monthIndex) {
  return MONTHS[monthIndex] + " " + CURRENT_YEAR;
}

/* ---------- monthly figures ---------- */

function inMonth(tx, monthIndex) {
  return tx.date.getFullYear() === CURRENT_YEAR && tx.date.getMonth() === monthIndex;
}

export function monthIncome(monthIndex) {
  if (monthIndex === CURRENT_MONTH) {
    return state.transactions
      .filter((t) => t.kind === "inc" && inMonth(t, monthIndex))
      .reduce((s, t) => s + t.amount, 0);
  }
  return 10650; /* steady salary, same every month */
}

export function monthExpense(monthIndex) {
  if (monthIndex === CURRENT_MONTH) {
    return state.transactions
      .filter((t) => t.kind === "exp" && inMonth(t, monthIndex))
      .reduce((s, t) => s + t.amount, 0);
  }
  return state.categories.reduce(
    (s, c) => s + monthCategoryActual(c.id, monthIndex), 0);
}

/* Deterministic seasonal factor for a category in a month.
   Fixed costs (mortgage, savings transfer) never vary. */
function seasonalFactor(monthIndex, catIndex, catId) {
  if (catId === "housing" || catId === "savings") return 1;
  const wobble =
    0.16 * Math.sin(monthIndex * 2.1 + catIndex * 1.3) +
    0.06 * Math.cos(monthIndex * 0.7 + catIndex * 2.9);
  return 1 + wobble;
}

export function monthCategoryActual(catId, monthIndex) {
  if (monthIndex === CURRENT_MONTH) {
    return state.transactions
      .filter((t) => t.kind === "exp" && t.cat === catId && inMonth(t, monthIndex))
      .reduce((s, t) => s + t.amount, 0);
  }
  const cat = categoryById(catId);
  if (!cat) return 0;
  const catIndex = state.categories.findIndex((c) => c.id === catId);
  const budget = state.budgets[catId] || cat.budget;
  const actual = budget * seasonalFactor(monthIndex, catIndex, catId);
  return Math.round(actual * 100) / 100;
}

export function monthCategoryBudget(catId) {
  return state.budgets[catId] || 0;
}

export function monthTotals() {
  const out = [];
  for (let m = 0; m < 12; m++) {
    out.push({
      month: m,
      label: MONTHS[m],
      income: monthIncome(m),
      expense: monthExpense(m),
    });
  }
  return out;
}

export function yearBudgetTotal() {
  return state.categories.reduce((s, c) => s + (state.budgets[c.id] || 0), 0) * 12;
}

export function yearActualTotal() {
  let total = 0;
  for (let m = 0; m < 12; m++) total += monthExpense(m);
  return total;
}

export function novemberSummary() {
  const income = monthIncome(CURRENT_MONTH);
  const expense = monthExpense(CURRENT_MONTH);
  const saved = monthCategoryActual("savings", CURRENT_MONTH);
  const spending = expense - saved;
  return {
    income,
    expense,
    saved,
    spending,
    remaining: income - expense,
    savingsRate: income > 0 ? saved / income : 0,
  };
}

export function categorySpending(monthIndex) {
  return state.categories
    .filter((c) => c.id !== "savings")
    .map((c) => ({
      cat: c,
      actual: monthCategoryActual(c.id, monthIndex),
      budget: monthCategoryBudget(c.id),
    }))
    .sort((a, b) => b.actual - a.actual);
}

export function memberSpending(monthIndex) {
  return state.members.map((m) => ({
    member: m,
    total: state.transactions
      .filter((t) => t.kind === "exp" && t.member === m.id && inMonth(t, monthIndex))
      .reduce((s, t) => s + t.amount, 0),
  }));
}

export function billsSummary() {
  const due = state.bills.filter((b) => b.status === "due" || b.status === "upcoming");
  const paid = state.bills.filter((b) => b.status === "paid");
  const dueTotal = due.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const subsTotal = state.bills
    .filter((b) => b.cat === "subscriptions")
    .reduce((s, b) => s + b.amount, 0);
  return { due, paid, dueTotal, paidTotal, subsTotal };
}

/* ---------- mutations (each one persists) ---------- */

export function addTransaction(tx) {
  const id = "t" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  const row = {
    id,
    date: tx.date instanceof Date ? tx.date : new Date(tx.date),
    desc: tx.desc,
    cat: tx.cat,
    amount: Math.round(tx.amount * 100) / 100,
    member: tx.member,
    kind: tx.kind,
  };
  state.transactions.push(row);
  persist();
  return row;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist();
}

export function setBudget(catId, amount) {
  const value = Math.max(0, Math.round(amount * 100) / 100);
  state.budgets[catId] = value;
  const cat = categoryById(catId);
  if (cat) cat.budget = value;
  persist();
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  bill.status = bill.status === "paid" ? "due" : "paid";
  persist();
}

export function addBill(bill) {
  const id = "b" + Date.now().toString(36);
  state.bills.push({ id, status: "upcoming", autopay: false, ...bill });
  persist();
  return id;
}

export function addGoalFunds(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(
    goal.target,
    Math.round((goal.saved + amount) * 100) / 100);
  persist();
}

export function addGoal(goal) {
  const id = "g" + Date.now().toString(36);
  state.goals.push({ id, saved: 0, monthly: 0, color: "#0e9f6e", ...goal });
  persist();
  return id;
}

export function addMember(member) {
  const id = "m" + Date.now().toString(36);
  state.members.push({ id, role: "Family member", color: "#64748b", ...member });
  persist();
  return id;
}

export function addCategory(cat) {
  const id = "c" + Date.now().toString(36);
  const colors = ["#f43f5e", "#eab308", "#22d3ee", "#a78bfa", "#34d399", "#fb7185"];
  const color = cat.color || colors[state.categories.length % colors.length];
  state.categories.push({ id, budget: 0, color, ...cat });
  state.budgets[id] = cat.budget || 0;
  persist();
  return id;
}

/* ---------- formatting ---------- */

export function money(n) {
  const value = Math.round(n * 100) / 100;
  return "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function pct(n) {
  return Math.round(n * 100) + "%";
}

export function shortDate(d) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[d.getMonth()] + " " + d.getDate();
}
