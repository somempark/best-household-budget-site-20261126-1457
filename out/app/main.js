// SakuRumah main: routing and wiring. One job: listen, then re-render.
// The site is a hash-routed single page; every page is reached by a link.

import { loadState, totals, addTransaction, updateTransaction, deleteTransaction, setBudget, addToGoal, addGoal, deleteGoal, setHouseholdName, resetState, replaceState } from './store.js';
import { money, moneyShort } from './format.js';
import { renderDashboard, renderTransactions, renderBudget, renderGoals, renderReports, renderTips, renderSettings } from './views.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

let filter = { type: 'all', category: 'all', query: '' };
let editingId = null;
let toastTimer = null;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function route() {
  const hash = location.hash || '#/';
  const page = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  const state = loadState();
  document.getElementById('householdName').textContent = state.household.name;
  let html;
  if (page === 'transactions') html = renderTransactions(state, filter, editingId ? state.transactions.find((t) => t.id === editingId) || null : null);
  else if (page === 'budget') html = renderBudget(state);
  else if (page === 'goals') html = renderGoals(state);
  else if (page === 'reports') html = renderReports(state);
  else if (page === 'tips') html = renderTips(state);
  else if (page === 'settings') html = renderSettings(state);
  else html = renderDashboard(state);
  app.innerHTML = html;
  afterRender(page);
  window.scrollTo(0, 0);
}

function afterRender(page) {
  if (page === 'tips') wireTips();
  if (page === 'transactions') wireTransactions();
}

function wireTips() {
  const incomeInput = document.getElementById('rIncome');
  const result = document.getElementById('ruleResult');
  const slider = document.getElementById('cutSlider');
  const cutLabel = document.getElementById('cutLabel');
  const cutResult = document.getElementById('cutResult');
  const renderRule = () => {
    const income = Number(incomeInput.value) || 0;
    result.innerHTML = income > 0
      ? `<div class="kv"><span>Needs — 50%</span><strong>${money(income * 0.5)}</strong></div>
         <div class="kv"><span>Wants — 30%</span><strong>${money(income * 0.3)}</strong></div>
         <div class="kv"><span>Savings — 20%</span><strong>${money(income * 0.2)}</strong></div>
         <p class="small muted" style="margin-top:10px">Saving ${money(income * 0.2)} a month becomes ${money(income * 0.2 * 12)} in a year.</p>`
      : '<p class="muted">Enter an income above $0 to see the split.</p>';
  };
  incomeInput.addEventListener('input', renderRule);
  renderRule();
  const renderCut = () => {
    const cut = Number(slider.value) || 0;
    cutLabel.textContent = moneyShort(cut);
    cutResult.textContent = moneyShort(cut * 12);
  };
  slider.addEventListener('input', renderCut);
  renderCut();
}

function wireTransactions() {
  const qSearch = document.getElementById('qSearch');
  const qType = document.getElementById('qType');
  const qCat = document.getElementById('qCat');
  if (qSearch) qSearch.addEventListener('input', () => { filter.query = qSearch.value; rerenderKeepFocus('qSearch'); });
  if (qType) qType.addEventListener('change', () => { filter.type = qType.value; route(); });
  if (qCat) qCat.addEventListener('change', () => { filter.category = qCat.value; route(); });
  const typeSel = document.getElementById('fType');
  const catField = document.getElementById('catField');
  const srcField = document.getElementById('srcField');
  if (typeSel) {
    typeSel.addEventListener('change', () => {
      const isIncome = typeSel.value === 'income';
      catField.style.display = isIncome ? 'none' : 'block';
      srcField.style.display = isIncome ? 'block' : 'none';
    });
  }
}

function rerenderKeepFocus(id) {
  const pos = document.getElementById(id);
  const start = pos ? pos.selectionStart : 0;
  route();
  const again = document.getElementById(id);
  if (again) {
    again.focus();
    try { again.setSelectionRange(start, start); } catch (err) { /* older browsers */ }
  }
}

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  const state = loadState();

  if (form.id === 'txForm') {
    const data = new FormData(form);
    const type = data.get('type');
    const amount = Math.round(Number(data.get('amount')) * 100) / 100;
    const description = String(data.get('description') || '').trim();
    const date = String(data.get('date') || '2026-11-25');
    if (!description || !(amount > 0)) { toast('Add a description and an amount over $0.'); return; }
    const tx = type === 'income'
      ? { type, source: String(data.get('source')), date, description, amount }
      : { type, category: String(data.get('category')), date, description, amount };
    const id = form.dataset.editing;
    if (id) {
      updateTransaction(id, tx);
      editingId = null;
      toast('Transaction updated.');
    } else {
      addTransaction(tx);
      toast(type === 'income' ? `Income added: ${money(amount)}.` : `Spending logged: ${money(amount)}.`);
    }
    route();
    return;
  }

  if (form.id === 'goalForm') {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const target = Number(data.get('target'));
    if (!name || !(target > 0)) { toast('Give the goal a name and a target over $0.'); return; }
    addGoal(name, target);
    toast(`Goal created: ${name}.`);
    route();
    return;
  }

  if (form.id === 'householdForm') {
    const name = document.getElementById('hhName').value;
    setHouseholdName(name);
    toast('Household name saved.');
    route();
    return;
  }

  if (form.id === 'ruleForm') {
    event.preventDefault();
  }
});

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;
  const state = loadState();

  if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === id);
    deleteTransaction(id);
    if (editingId === id) editingId = null;
    toast(tx ? `Deleted: ${tx.description}.` : 'Transaction deleted.');
    route();
  } else if (action === 'edit-tx') {
    editingId = id;
    route();
    const form = document.getElementById('txForm');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    editingId = null;
    route();
  } else if (action === 'save-limit') {
    const input = document.querySelector(`[data-limit-input="${id}"]`);
    const value = Number(input ? input.value : 0);
    if (!(value >= 0)) { toast('The limit must be $0 or more.'); return; }
    setBudget(id, value);
    toast('Budget limit updated.');
    route();
  } else if (action === 'add-funds') {
    const input = document.querySelector(`[data-add-funds-input="${id}"]`);
    const amount = Number(input ? input.value : 0);
    if (!(amount > 0)) { toast('Enter an amount over $0 to add.'); return; }
    const goal = addToGoal(id, amount);
    toast(goal && goal.saved >= goal.target ? `Goal reached: ${goal.name}!` : `Added ${money(amount)} to the goal.`);
    route();
  } else if (action === 'delete-goal') {
    const goal = state.goals.find((g) => g.id === id);
    deleteGoal(id);
    toast(goal ? `Removed goal: ${goal.name}.` : 'Goal removed.');
    route();
  } else if (action === 'export-data') {
    const blob = new Blob([JSON.stringify(loadState(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sakurumah-budget-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup downloaded.');
  } else if (action === 'reset-data') {
    if (window.confirm('Reset the budget to the original demo figures? Your changes will be replaced.')) {
      resetState();
      filter = { type: 'all', category: 'all', query: '' };
      editingId = null;
      toast('Demo data restored.');
      route();
    }
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'importFile') {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) throw new Error('not a SakuRumah backup');
        replaceState(parsed);
        toast('Backup imported.');
        route();
      } catch (err) {
        toast('That file is not a SakuRumah backup.');
      }
    };
    reader.readAsText(file);
  }
});

window.addEventListener('hashchange', () => { editingId = null; route(); });

route();
