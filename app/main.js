// Boot and routing for Kakeibo House.
//
//   #/                dashboard — the month at a glance
//   #/transactions    add / edit / delete transactions, with filters
//   #/budget          monthly budget planner
//   #/spending        spending by category
//   #/goals           savings goals
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { NAV, budgetPage, dashboard, goalsPage, notFound, spendingPage, transactionsPage } from './views.js';
import { HOUSEHOLD } from './data.js';
import {
  addGoal,
  addToGoal,
  addTransaction,
  deleteGoal,
  deleteTransaction,
  resetExample,
  setBudget,
  updateTransaction,
} from './store.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');

// Filters and the transaction being edited live for the session only.
const filter = { type: '', category: '', q: '' };
let editingId = '';

function route() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/transactions')) return 'transactions';
  if (hash.startsWith('#/budget')) return 'budget';
  if (hash.startsWith('#/spending')) return 'spending';
  if (hash.startsWith('#/goals')) return 'goals';
  if (hash === '#/' || hash === '' || hash === '#') return 'dashboard';
  return 'missing';
}

const TITLES = {
  dashboard: 'Kakeibo House — The Sato Family Budget',
  transactions: 'Transactions | Kakeibo House',
  budget: 'Budget Planner | Kakeibo House',
  spending: 'Spending Breakdown | Kakeibo House',
  goals: 'Savings Goals | Kakeibo House',
  missing: 'Not found | Kakeibo House',
};

function render() {
  window.__shotReady = false;
  const page = route();
  document.title = TITLES[page];
  nav.innerHTML = NAV.map(
    (n) =>
      `<a href="${n.href}"${(page === 'dashboard' && n.href === '#/') || location.hash === n.href ? ' aria-current="page"' : ''}>${n.label}</a>`,
  ).join('');
  if (page === 'dashboard') app.innerHTML = dashboard();
  else if (page === 'transactions') app.innerHTML = transactionsPage(filter, editingId);
  else if (page === 'budget') app.innerHTML = budgetPage();
  else if (page === 'spending') app.innerHTML = spendingPage();
  else if (page === 'goals') app.innerHTML = goalsPage();
  else app.innerHTML = notFound();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// --- form submissions -----------------------------------------------------------

document.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();

  if (form.id === 'txn-form') {
    const v = formValues(form);
    const amount = Number(v.amount);
    if (!v.description || !Number.isFinite(amount) || amount < 0) return;
    const editing = form.dataset.editing;
    if (editing) {
      updateTransaction(editing, {
        date: v.date,
        description: v.description,
        type: v.type,
        category: v.type === 'expense' ? v.category : '',
        amount,
      });
      editingId = '';
    } else {
      addTransaction({ date: v.date, description: v.description, type: v.type, category: v.category, amount });
    }
    render();
    return;
  }

  if (form.id === 'filter-form') {
    const v = formValues(form);
    filter.type = v.type;
    filter.category = v.category;
    filter.q = v.q.trim();
    render();
    return;
  }

  if (form.classList.contains('limit-form')) {
    const v = formValues(form);
    const limit = Number(v.limit);
    if (Number.isFinite(limit) && limit >= 0) setBudget(form.dataset.category, limit);
    render();
    return;
  }

  if (form.classList.contains('goal-add')) {
    const v = formValues(form);
    const amount = Number(v.amount);
    if (Number.isFinite(amount) && amount > 0) addToGoal(form.dataset.goal, amount);
    render();
    return;
  }

  if (form.id === 'goal-form') {
    const v = formValues(form);
    const target = Number(v.target);
    if (v.name && Number.isFinite(target) && target > 0) {
      addGoal({ name: v.name, detail: v.detail, target });
    }
    render();
  }
});

// --- buttons ----------------------------------------------------------------------

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.editTxn) {
    editingId = button.dataset.editTxn;
    render();
    const form = document.getElementById('txn-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (button.dataset.deleteTxn) {
    if (window.confirm('Delete this transaction? The totals will update.')) {
      deleteTransaction(button.dataset.deleteTxn);
      if (editingId === button.dataset.deleteTxn) editingId = '';
      render();
    }
    return;
  }

  if (button.dataset.deleteGoal) {
    if (window.confirm('Remove this savings goal?')) {
      deleteGoal(button.dataset.deleteGoal);
      render();
    }
    return;
  }

  if (button.hasAttribute('data-cancel-edit')) {
    editingId = '';
    render();
    return;
  }

  if (button.hasAttribute('data-clear-filters')) {
    filter.type = '';
    filter.category = '';
    filter.q = '';
    render();
    return;
  }

  if (button.hasAttribute('data-reset-example')) {
    if (window.confirm('Restore the example household data? Your changes will be lost.')) {
      resetExample();
      editingId = '';
      filter.type = '';
      filter.category = '';
      filter.q = '';
      render();
    }
  }
});

document.getElementById('year').textContent = String(new Date().getFullYear());
document.querySelector('[data-household]').textContent =
  `${HOUSEHOLD.name} · ${HOUSEHOLD.place} · ${HOUSEHOLD.members}`;

window.addEventListener('hashchange', render);
render();
