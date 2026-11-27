// SakuRumah store: load, save, and compute over the family's budget.
// One job: the single source of truth. Everything lives in localStorage
// under one key, so the budget survives a reload and works offline.

import { seedState } from './data.js';

const KEY = 'sakurumah-state-v1';

let state = null;

export function loadState() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.goals)) {
        state = parsed;
        return state;
      }
    }
  } catch (err) {
    // A damaged save falls back to the seed below.
  }
  state = seedState();
  saveState();
  return state;
}

export function saveState() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    // Storage full or blocked: the page still works for this visit.
  }
}

export function resetState() {
  state = seedState();
  saveState();
  return state;
}

export function replaceState(next) {
  state = next;
  saveState();
  return state;
}

// ---- Computations -------------------------------------------------------

export function totals() {
  const txs = state.transactions;
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spending = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, spending, left: income - spending };
}

export function spendingByCategory() {
  const out = {};
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function incomeBySource() {
  const out = {};
  for (const t of state.transactions) {
    if (t.type !== 'income') continue;
    out[t.source] = (out[t.source] || 0) + t.amount;
  }
  return out;
}

export function budgetRows() {
  const spent = spendingByCategory();
  return Object.entries(state.budgets).map(([id, limit]) => ({
    id,
    limit,
    spent: spent[id] || 0,
    left: limit - (spent[id] || 0),
  }));
}

export function goalsTotal() {
  return state.goals.reduce((s, g) => s + g.saved, 0);
}

export function monthHistory() {
  const t = totals();
  return state.history.map((m) => (m.month === 'Nov 2026' ? { ...m, income: t.income, spending: t.spending } : m));
}

// ---- Mutations ----------------------------------------------------------

let counter = 1000;

export function addTransaction(tx) {
  const item = { ...tx, id: 'u' + Date.now().toString(36) + (counter += 1) };
  state.transactions.push(item);
  saveState();
  return item;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function updateTransaction(id, patch) {
  const item = state.transactions.find((t) => t.id === id);
  if (!item) return null;
  Object.assign(item, patch);
  saveState();
  return item;
}

export function setBudget(categoryId, limit) {
  state.budgets[categoryId] = Math.max(0, Math.round(limit));
  saveState();
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return null;
  goal.saved = Math.min(goal.target, Math.max(0, goal.saved + amount));
  saveState();
  return goal;
}

export function addGoal(name, target) {
  const goal = { id: 'g' + Date.now().toString(36), name, target: Math.max(1, Math.round(target)), saved: 0, note: 'A new goal — every dollar counts.' };
  state.goals.push(goal);
  saveState();
  return goal;
}

export function deleteGoal(id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  saveState();
}

export function setHouseholdName(name) {
  state.household.name = name.trim() || 'Our Family';
  saveState();
}
