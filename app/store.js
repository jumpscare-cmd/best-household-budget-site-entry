// The household's live state: what is stored, how it is loaded, and the totals
// every view reads. Totals are always computed from the transaction list, so the
// dashboard, the charts and the history can never drift apart.
//
// The example household's November figures are the seed. Changes are kept in
// localStorage on this device only; "Reset example data" restores the seed.

import { CATEGORIES, GOALS, MONTHS, seedTransactions } from './data.js';

const STORAGE_KEY = 'kakeibo-house-v1';

function freshState() {
  return {
    transactions: seedTransactions(),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
    months: MONTHS.map((m) => ({ ...m })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

let state = loadState();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or a full store: the site still works for this visit.
  }
}

export function resetExample() {
  state = freshState();
  save();
}

export function getState() {
  return state;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id);
}

// --- totals, all derived from the transaction list ---------------------------

export function totals() {
  let income = 0;
  let spending = 0;
  let savings = 0;
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'savings') savings += t.amount;
    else if (t.type === 'expense') {
      spending += t.amount;
      if (t.category in byCategory) byCategory[t.category] += t.amount;
    }
  }
  return { income, spending, savings, remaining: income - spending - savings, byCategory };
}

export function budgetTotals() {
  const t = totals();
  const planned = CATEGORIES.reduce((sum, c) => sum + (state.budgets[c.id] ?? c.budget), 0);
  return { planned, spent: t.spending, left: planned - t.spending };
}

// --- transactions -------------------------------------------------------------

let nextId = 1000;

export function addTransaction({ date, description, type, category, amount }) {
  const txn = {
    id: `u${nextId++}`,
    date,
    description: description.trim(),
    type,
    category: type === 'expense' ? category : '',
    amount: Math.max(0, Math.round(amount)),
  };
  state.transactions.push(txn);
  save();
  return txn;
}

export function updateTransaction(id, patch) {
  const txn = state.transactions.find((t) => t.id === id);
  if (!txn) return false;
  Object.assign(txn, patch);
  if (txn.type !== 'expense') txn.category = '';
  save();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) save();
  return state.transactions.length !== before;
}

// --- budgets ------------------------------------------------------------------

export function setBudget(categoryId, limit) {
  state.budgets[categoryId] = Math.max(0, Math.round(limit));
  save();
}

// --- savings goals ------------------------------------------------------------

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount)));
  save();
  return true;
}

export function addGoal({ name, detail, target }) {
  const goal = {
    id: `g${Date.now()}`,
    name: name.trim(),
    detail: detail.trim(),
    target: Math.max(1, Math.round(target)),
    saved: 0,
  };
  state.goals.push(goal);
  save();
  return goal;
}

export function deleteGoal(id) {
  const before = state.goals.length;
  state.goals = state.goals.filter((g) => g.id !== id);
  if (state.goals.length !== before) save();
  return state.goals.length !== before;
}
