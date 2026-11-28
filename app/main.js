/* App bootstrap: hash router, sidebar, and one delegated event handler
   for every button, input and form. After any change the current view
   is re-rendered, so totals, charts and budget bars always agree.
   The open/closed state of the two inline forms lives in views.js. */

import {
  getState, addTransaction, deleteTransaction, setBudget, toggleBill,
  addBill, addGoalFunds, addGoal, addMember, addCategory, resetDemo,
  novemberSummary, money,
} from "./state.js";
import {
  renderView, setBudgetMonth, setTxFilter, setTxForm, setBillForm,
  isTxFormOpen, isBillFormOpen, txResultsHtml,
} from "./views.js";
import { icon } from "./icons.js";
import { FAMILY } from "./data.js";

const NAV = [
  { route: "overview", label: "Overview", icon: "grid" },
  { route: "budget", label: "Budget", icon: "pie" },
  { route: "transactions", label: "Transactions", icon: "list" },
  { route: "bills", label: "Bills & Subs", icon: "receipt" },
  { route: "goals", label: "Savings Goals", icon: "target" },
  { route: "reports", label: "Reports", icon: "chart" },
  { route: "settings", label: "Members & Settings", icon: "users" },
];

const TITLES = {
  overview: ["Overview", "November 2026 at a glance"],
  budget: ["Budget", "Twelve months of envelopes"],
  transactions: ["Transactions", "Every dollar in and out"],
  bills: ["Bills & Subscriptions", "Due dates and recurring charges"],
  goals: ["Savings Goals", "What the family is working toward"],
  reports: ["Reports", "Charts and the story behind them"],
  settings: ["Members & Settings", "People, categories and demo data"],
};

function currentRoute() {
  const hash = window.location.hash || "#/overview";
  const route = hash.replace(/^#\/?/, "").split("/")[0];
  return NAV.some((n) => n.route === route) ? route : "overview";
}

function renderSidebar(route) {
  const s = novemberSummary();
  const nav = NAV.map((n) =>
    '<a class="nav-item' + (n.route === route ? " active" : "") + '" href="#/' + n.route + '">' +
    icon(n.icon, 18) + "<span>" + n.label + "</span></a>").join("");
  const el = document.getElementById("sidebar");
  el.innerHTML =
    '<a class="brand" href="#/overview"><span class="brand-mark">' + icon("pie", 22) +
    '</span><span class="brand-text"><strong>' + FAMILY.name +
    '</strong><small>' + FAMILY.tagline + "</small></span></a>" +
    '<nav class="nav">' + nav + "</nav>" +
    '<div class="assign-box"><div class="assign-label">Ready to assign</div>' +
    '<div class="assign-value">' + money(s.remaining) + "</div>" +
    '<div class="assign-sub">Income minus November spending</div></div>' +
    '<div class="side-foot">Demo data · stored in this browser only</div>';
}

function renderTopbar(route) {
  const t = TITLES[route] || TITLES.overview;
  const el = document.getElementById("topbar");
  el.innerHTML =
    '<div class="topbar-titles"><h1>' + t[0] + '</h1><p>' + t[1] + "</p></div>" +
    '<div class="topbar-actions">' +
    '<span class="month-pill">November 2026</span>' +
    '<a class="btn primary" href="#/transactions" data-action="top-add">+ Add transaction</a>' +
    "</div>";
}

function render() {
  const route = currentRoute();
  renderSidebar(route);
  renderTopbar(route);
  document.getElementById("view").innerHTML = renderView(route);
}

let toastTimer = null;
function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function refreshTxResults() {
  const box = document.getElementById("tx-results");
  if (box) box.innerHTML = txResultsHtml();
}

function formValues(form) {
  const data = new FormData(form);
  const out = {};
  data.forEach((v, k) => {
    out[k] = v;
  });
  return out;
}

document.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.getAttribute("data-action");
  const id = btn.getAttribute("data-id");

  if (action === "pick-month") {
    setBudgetMonth(Number(btn.getAttribute("data-month")));
    render();
  } else if (action === "toggle-tx-form") {
    setTxForm(!isTxFormOpen());
    render();
  } else if (action === "toggle-bill-form") {
    setBillForm(!isBillFormOpen());
    render();
  } else if (action === "delete-tx") {
    deleteTransaction(id);
    refreshTxResults();
    renderSidebar(currentRoute());
    toast("Transaction deleted.");
  } else if (action === "toggle-bill") {
    toggleBill(id);
    render();
    toast("Bill updated.");
  } else if (action === "reset-demo") {
    resetDemo();
    render();
    toast("Demo data reset.");
  } else if (action === "top-add") {
    setTxForm(true);
  }
});

document.addEventListener("input", (event) => {
  const el = event.target;
  const action = el.getAttribute("data-action");
  if (!action) return;
  if (action === "tx-search") {
    setTxFilter({ q: el.value });
    refreshTxResults();
  } else if (action === "budget-input") {
    const amount = parseFloat(el.value);
    if (!Number.isNaN(amount)) setBudget(el.getAttribute("data-cat"), amount);
  }
});

document.addEventListener("change", (event) => {
  const el = event.target;
  const action = el.getAttribute("data-action");
  if (!action) return;
  if (action === "tx-cat") {
    setTxFilter({ cat: el.value });
    refreshTxResults();
  } else if (action === "tx-member") {
    setTxFilter({ member: el.value });
    refreshTxResults();
  } else if (action === "tx-kind") {
    setTxFilter({ kind: el.value });
    refreshTxResults();
  } else if (action === "tx-month") {
    setTxFilter({ month: el.value });
    refreshTxResults();
  } else if (action === "budget-input") {
    render();
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  const action = form.getAttribute("data-action");
  if (!action) return;
  event.preventDefault();
  const v = formValues(form);

  if (action === "tx-submit") {
    const amount = parseFloat(v.amount);
    if (!v.desc || Number.isNaN(amount) || amount <= 0) return;
    const date = v.date ? new Date(v.date + "T12:00:00") : new Date();
    addTransaction({
      date,
      desc: v.desc.trim(),
      amount,
      cat: v.cat,
      member: v.member,
      kind: v.kind,
    });
    setTxForm(false);
    render();
    toast("Transaction added.");
  } else if (action === "bill-submit") {
    const amount = parseFloat(v.amount);
    if (!v.name || Number.isNaN(amount)) return;
    addBill({
      name: v.name.trim(),
      amount,
      dueDay: Math.max(1, Math.min(28, parseInt(v.dueDay, 10) || 15)),
      cat: v.cat,
    });
    setBillForm(false);
    render();
    toast("Bill added.");
  } else if (action === "goal-submit") {
    const amount = parseFloat(v.amount);
    if (Number.isNaN(amount) || amount <= 0) return;
    addGoalFunds(v.goal, amount);
    render();
    toast("Added " + money(amount) + " to the goal.");
  } else if (action === "goal-new-submit") {
    const target = parseFloat(v.target);
    if (!v.name || Number.isNaN(target)) return;
    addGoal({
      name: v.name.trim(),
      target,
      due: v.due || "Dec 2027",
      monthly: parseFloat(v.monthly) || 0,
    });
    render();
    toast("Goal created.");
  } else if (action === "member-submit") {
    if (!v.name) return;
    addMember({ name: v.name.trim(), role: v.role || "Family member" });
    render();
    toast("Member added.");
  } else if (action === "category-submit") {
    if (!v.name) return;
    addCategory({ name: v.name.trim(), budget: parseFloat(v.budget) || 0, icon: "dots" });
    render();
    toast("Category added.");
  }
});

window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});

render();
