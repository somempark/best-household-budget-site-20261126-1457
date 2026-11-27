// SakuRumah views: every page the family uses, rendered from the store.
// One job: turn state into HTML. Buttons carry data-action attributes;
// main.js wires them up, so no page ever needs a reload.

import { CATEGORIES, INCOME_SOURCES, TIPS } from './data.js';
import { totals, spendingByCategory, incomeBySource, budgetRows, goalsTotal, monthHistory } from './store.js';
import { money, moneyShort, pct, dateLabel, escapeHtml } from './format.js';
import { donutChart, groupedBarChart, surplusLineChart, ruleBars } from './charts.js';

export function categoryLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

export function categoryColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#57534e';
}

function navActive(page) {
  for (const a of document.querySelectorAll('[data-nav]')) {
    a.classList.toggle('active', a.dataset.nav === page);
  }
}

function txRow(t) {
  const isIncome = t.type === 'income';
  const tag = isIncome
    ? `<span class="tag income">${escapeHtml((INCOME_SOURCES.find((s) => s.id === t.source) || {}).label || 'Income')}</span>`
    : `<span class="tag ${escapeHtml(t.category || 'other')}">${escapeHtml(categoryLabel(t.category))}</span>`;
  return `<tr>
    <td>${dateLabel(t.date)}</td>
    <td>${escapeHtml(t.description)}</td>
    <td>${tag}</td>
    <td class="num ${isIncome ? 'amt-in' : 'amt-out'}">${isIncome ? '+' : '−'}${money(t.amount)}</td>
    <td class="num">
      <button class="icon-btn" data-action="edit-tx" data-id="${t.id}">Edit</button>
      <button class="icon-btn danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
    </td>
  </tr>`;
}

// ---- Dashboard ----------------------------------------------------------

export function renderDashboard(state) {
  navActive('dashboard');
  const t = totals();
  const spent = spendingByCategory();
  const daysLeft = 30 - 25; // November: 5 days left after the 25th
  const perDay = t.left > 0 ? t.left / daysLeft : 0;
  const saved = goalsTotal();
  const topCats = CATEGORIES.map((c) => ({ ...c, spent: spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 7);
  const needs = (spent.housing || 0) + (spent.groceries || 0) + (spent.utilities || 0) + (spent.transport || 0) + (spent.health || 0) + (spent.kids || 0);
  const wants = (spent.dining || 0) + (spent.fun || 0) + (spent.pets || 0) + (spent.other || 0);
  const savingsRate = pct(t.income - t.spending, t.income);
  const onTrack = t.spending <= t.income * 0.75;

  return `
  <div class="page-head">
    <h1>November at a glance</h1>
    <p>Good morning, Rivera family. Here is where the household stands with five days left in the month — what came in, what went out, and what is left to enjoy.</p>
  </div>

  <div class="grid grid-4">
    <div class="card tile income">
      <div class="label">Income in</div>
      <div class="big">${money(t.income)}</div>
      <div class="sub">Salaries, freelance &amp; sales</div>
    </div>
    <div class="card tile spent">
      <div class="label">Spent so far</div>
      <div class="big">${money(t.spending)}</div>
      <div class="sub">${pct(t.spending, t.income)}% of income
        <span class="pill ${onTrack ? 'good' : 'warn'}">${onTrack ? 'On track' : 'Watch it'}</span>
      </div>
    </div>
    <div class="card tile left">
      <div class="label">Left to spend</div>
      <div class="big">${money(t.left)}</div>
      <div class="sub">About ${money(perDay)} a day until Nov 30</div>
    </div>
    <div class="card tile saved">
      <div class="label">Saved in goals</div>
      <div class="big">${money(saved)}</div>
      <div class="sub">Across ${state.goals.length} savings goals · ${savingsRate}% saved this month</div>
    </div>
  </div>

  <div class="grid grid-2-1 section-gap">
    <div class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/budget">See all budgets →</a></div>
      ${topCats.map((c) => {
        const p = pct(c.spent, state.budgets[c.id] || 1);
        return `<div class="meter-row">
          <span class="cat-name">${c.label}<small>${money(c.spent)} of ${money(state.budgets[c.id])} budget</small></span>
          <div class="bar"><span class="${p > 100 ? 'over' : p > 85 ? 'warn' : ''}" style="width:${Math.min(100, p)}%"></span></div>
          <span class="cat-amt"><strong>${p}%</strong><span>${p > 100 ? 'over budget' : 'used'}</span></span>
        </div>`;
      }).join('')}
      <p class="small muted" style="margin-top:12px">Housing, groceries and the car take most of November. Dining out is the one to watch — it is already at ${pct(spent.dining || 0, state.budgets.dining)}% of its limit.</p>
    </div>
    <div class="card">
      <div class="card-head"><h2>The 50 / 30 / 20 rule</h2><a href="#/tips">How it works →</a></div>
      <p class="muted small">A classic household split: 50% needs, 30% wants, 20% savings. Here is November so far.</p>
      ${ruleBars(needs, wants, t.income - t.spending, t.income)}
      <div class="callout" style="margin-top:14px"><p><strong>Verdict:</strong> needs are at ${pct(needs, t.income)}% — ${needs <= t.income * 0.5 ? 'right on the rule.' : 'a little over the 50% line, mostly the mortgage.'} Savings are running at ${savingsRate}% of income.</p></div>
    </div>
  </div>

  <div class="grid grid-2-1 section-gap">
    <div class="card">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">All transactions →</a></div>
      <table class="responsive">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${recent.map(txRow).join('')}</tbody>
      </table>
    </div>
    <div>
      <div class="card">
        <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
        ${state.goals.slice(0, 3).map((g) => `
          <div class="goal" style="margin-bottom:12px">
            <div class="goal-top"><h3>${escapeHtml(g.name)}</h3><span class="goal-amt">${money(g.saved)} / ${money(g.target)}</span></div>
            <div class="bar"><span style="width:${Math.min(100, pct(g.saved, g.target))}%"></span></div>
            <div class="goal-foot"><span>${pct(g.saved, g.target)}% there</span><span>${money(g.target - g.saved)} to go</span></div>
          </div>`).join('')}
      </div>
      <div class="card section-gap">
        <h2>Quick add</h2>
        <p class="muted small">Bought something? Log it in seconds — the totals above update at once.</p>
        <div class="btn-row">
          <a class="btn" href="#/transactions">Add a transaction</a>
          <a class="btn secondary" href="#/goals">Add to a goal</a>
        </div>
      </div>
    </div>
  </div>`;
}

// ---- Transactions -------------------------------------------------------

export function txForm(editing) {
  const t = editing || { type: 'expense', date: '2026-11-25', description: '', category: 'groceries', source: 'salary-maya', amount: '' };
  return `<form id="txForm" data-editing="${editing ? editing.id : ''}">
    <div class="form-grid">
      <div>
        <label for="fType">Type</label>
        <select id="fType" name="type">
          <option value="expense" ${t.type === 'expense' ? 'selected' : ''}>Spending</option>
          <option value="income" ${t.type === 'income' ? 'selected' : ''}>Income</option>
        </select>
      </div>
      <div>
        <label for="fDate">Date</label>
        <input id="fDate" name="date" type="date" value="${t.date}" required>
      </div>
      <div>
        <label for="fDesc">What was it?</label>
        <input id="fDesc" name="description" type="text" placeholder="e.g. Weekly shop — GreenMart" value="${escapeHtml(t.description)}" required maxlength="120">
      </div>
      <div>
        <label for="fAmount">Amount ($)</label>
        <input id="fAmount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" value="${t.amount === '' ? '' : t.amount}" required>
      </div>
      <div id="catField">
        <label for="fCategory">Category</label>
        <select id="fCategory" name="category">
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${t.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select>
      </div>
      <div id="srcField" style="display:${t.type === 'income' ? 'block' : 'none'}">
        <label for="fSource">Income source</label>
        <select id="fSource" name="source">
          ${INCOME_SOURCES.map((s) => `<option value="${s.id}" ${t.source === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="btn-row" style="margin-top:16px">
      <button class="btn" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
      ${editing ? '<button class="btn secondary" type="button" data-action="cancel-edit">Cancel</button>' : ''}
    </div>
  </form>`;
}

export function renderTransactions(state, filter, editing) {
  navActive('transactions');
  let txs = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter.type !== 'all') txs = txs.filter((t) => t.type === filter.type);
  if (filter.category !== 'all') txs = txs.filter((t) => t.category === filter.category);
  if (filter.query) {
    const q = filter.query.toLowerCase();
    txs = txs.filter((t) => t.description.toLowerCase().includes(q));
  }
  const inc = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const out = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return `
  <div class="page-head">
    <h1>Transactions</h1>
    <p>Every dollar in and out for November 2026. Add, edit or delete anything — the dashboard, budgets and reports all update with it.</p>
  </div>

  <div class="card">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    ${txForm(editing)}
  </div>

  <div class="card section-gap">
    <div class="toolbar">
      <div class="field">
        <label for="qSearch">Search</label>
        <input id="qSearch" type="search" placeholder="Search descriptions…" value="${escapeHtml(filter.query)}">
      </div>
      <div class="field">
        <label for="qType">Type</label>
        <select id="qType">
          <option value="all" ${filter.type === 'all' ? 'selected' : ''}>All</option>
          <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income</option>
          <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Spending</option>
        </select>
      </div>
      <div class="field">
        <label for="qCat">Category</label>
        <select id="qCat">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select>
      </div>
    </div>
    <p class="muted">Showing <strong>${txs.length}</strong> of ${state.transactions.length} transactions ·
      Income <strong class="amt-in">+${money(inc)}</strong> · Spending <strong class="amt-out">−${money(out)}</strong></p>
    ${txs.length === 0
      ? '<div class="empty">Nothing matches those filters. Try clearing the search or choosing another category.</div>'
      : `<table class="responsive">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${txs.map(txRow).join('')}</tbody>
      </table>`}
  </div>`;
}

// ---- Budget -------------------------------------------------------------

export function renderBudget(state) {
  navActive('budget');
  const rows = budgetRows();
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  const over = rows.filter((r) => r.spent > r.limit);
  const byIncome = incomeBySource();
  const t = totals();

  return `
  <div class="page-head">
    <h1>Monthly budgets</h1>
    <p>Each category gets a limit for the month. Change any limit and the bars move — the family decides together, then sticks to it.</p>
  </div>

  <div class="grid grid-3">
    <div class="card tile"><div class="label">Total budget</div><div class="big">${money(totalLimit)}</div><div class="sub">Across ${rows.length} categories</div></div>
    <div class="card tile spent"><div class="label">Spent of it</div><div class="big">${money(totalSpent)}</div><div class="sub">${pct(totalSpent, totalLimit)}% of the month's plan</div></div>
    <div class="card tile left"><div class="label">Still in the plan</div><div class="big">${money(totalLimit - totalSpent)}</div><div class="sub">${over.length === 0 ? 'No category over budget — nice work.' : `${over.length} categor${over.length === 1 ? 'y' : 'ies'} over budget: ${over.map((r) => categoryLabel(r.id)).join(', ')}.`}</div></div>
  </div>

  <div class="card section-gap">
    <div class="card-head"><h2>Category limits</h2><span class="muted small">Edit a limit, then press Update</span></div>
    ${rows.map((r) => {
      const p = pct(r.spent, r.limit);
      const status = p > 100 ? '<span class="pill bad">Over budget</span>' : p > 85 ? '<span class="pill warn">Almost there</span>' : '<span class="pill good">On track</span>';
      return `<div class="meter-row" style="grid-template-columns:150px 1fr 110px 190px">
        <span class="cat-name">${categoryLabel(r.id)}<small>${money(r.spent)} spent · ${money(r.left)} left</small></span>
        <div class="bar"><span class="${p > 100 ? 'over' : p > 85 ? 'warn' : ''}" style="width:${Math.min(100, p)}%"></span></div>
        <span class="cat-amt"><strong>${p}%</strong><span>${status}</span></span>
        <span style="display:flex;gap:6px;align-items:center">
          <label class="small" for="limit-${r.id}" style="margin:0">$</label>
          <input id="limit-${r.id}" type="number" min="0" step="5" value="${r.limit}" data-limit-input="${r.id}" style="max-width:110px">
          <button class="btn small secondary" data-action="save-limit" data-id="${r.id}">Update</button>
        </span>
      </div>`;
    }).join('')}
  </div>

  <div class="grid grid-2 section-gap">
    <div class="card">
      <h2>Where income comes from</h2>
      ${INCOME_SOURCES.map((s) => {
        const v = byIncome[s.id] || 0;
        if (!v) return '';
        return `<div class="kv"><span>${s.label}</span><strong>${money(v)} · ${pct(v, t.income)}%</strong></div>`;
      }).join('')}
      <div class="kv"><span><strong>Total income</strong></span><strong>${money(t.income)}</strong></div>
      <p class="muted small" style="margin-top:12px">Two salaries carry the household; Maya's freelance work adds a useful cushion this month.</p>
    </div>
    <div class="card">
      <h2>How the budget was set</h2>
      <p>The Riveras set limits from last month's real spending, then trimmed the two categories that kept drifting: dining out and fun money. Housing is fixed — the mortgage never moves — so the wiggle room lives in groceries, transport and treats.</p>
      <p class="muted">Rule of thumb the family uses: if a category hits 85% before the 25th, spending in it pauses until payday. That is why dining out is flagged above.</p>
      <div class="btn-row"><a class="btn" href="#/transactions">Log a purchase</a><a class="btn secondary" href="#/reports">See the trend</a></div>
    </div>
  </div>`;
}

// ---- Savings goals ------------------------------------------------------

export function renderGoals(state) {
  navActive('goals');
  const saved = goalsTotal();
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  const t = totals();

  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>Money with a name gets saved. ${money(saved)} is set aside across ${state.goals.length} goals — ${pct(saved, target)}% of the ${money(target)} the family is working toward.</p>
  </div>

  <div class="grid grid-3">
    <div class="card tile saved"><div class="label">Saved in total</div><div class="big">${money(saved)}</div><div class="sub">${pct(saved, target)}% of all goals combined</div></div>
    <div class="card tile"><div class="label">This month could add</div><div class="big">${money(Math.max(0, t.left))}</div><div class="sub">Left over after November's spending</div></div>
    <div class="card tile"><div class="label">Next goal in reach</div><div class="big">${money(Math.min(...state.goals.map((g) => g.target - g.saved)))}</div><div class="sub">${escapeHtml(state.goals.reduce((best, g) => (g.target - g.saved < best.target - best.saved ? g : best)).name)} needs the least to finish</div></div>
  </div>

  <div class="card section-gap">
    <div class="card-head"><h2>All goals</h2><span class="muted small">Add money as you save it</span></div>
    ${state.goals.map((g) => `
      <div class="goal ${g.saved >= g.target ? 'done' : ''}">
        <div class="goal-top"><h3>${escapeHtml(g.name)}</h3><span class="goal-amt">${money(g.saved)} / ${money(g.target)}</span></div>
        <p class="muted small" style="margin:4px 0 0">${escapeHtml(g.note)}</p>
        <div class="bar"><span style="width:${Math.min(100, pct(g.saved, g.target))}%"></span></div>
        <div class="goal-foot"><span>${pct(g.saved, g.target)}% saved</span><span>${g.saved >= g.target ? 'Goal reached — well done!' : `${money(g.target - g.saved)} to go`}</span></div>
        <div class="add-funds">
          <input type="number" min="1" step="1" placeholder="Amount $" data-add-funds-input="${g.id}" aria-label="Amount to add to ${escapeHtml(g.name)}">
          <button class="btn small" data-action="add-funds" data-id="${g.id}">Add to goal</button>
          <button class="btn small danger" data-action="delete-goal" data-id="${g.id}">Remove goal</button>
        </div>
      </div>`).join('')}
  </div>

  <div class="card section-gap">
    <h2>Start a new goal</h2>
    <form id="goalForm">
      <div class="form-grid">
        <div><label for="gName">Goal name</label><input id="gName" name="name" type="text" placeholder="e.g. New bikes for the kids" required maxlength="80"></div>
        <div><label for="gTarget">Target amount ($)</label><input id="gTarget" name="target" type="number" min="1" step="1" placeholder="1000" required></div>
      </div>
      <div class="btn-row" style="margin-top:16px"><button class="btn" type="submit">Create goal</button></div>
    </form>
  </div>`;
}

// ---- Reports ------------------------------------------------------------

export function renderReports(state) {
  navActive('reports');
  const history = monthHistory();
  const spent = spendingByCategory();
  const t = totals();
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: spent[c.id] || 0, color: c.color })).filter((s) => s.value > 0);
  const biggest = [...state.transactions].filter((x) => x.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5);
  const avgSpending = history.slice(0, 5).reduce((s, m) => s + m.spending, 0) / 5;
  const change = pct(t.spending - avgSpending, avgSpending);

  return `
  <div class="page-head">
    <h1>Reports — June to November 2026</h1>
    <p>Six months of the household's money, side by side. November's spending is ${change >= 0 ? `${change}% above` : `${Math.abs(change)}% below`} the five-month average of ${money(avgSpending)}.</p>
  </div>

  <div class="card">
    <div class="card-head"><h2>Income vs spending</h2><span class="legend"><span class="lg-in">Income</span><span class="lg-out">Spending</span></span></div>
    ${groupedBarChart(history)}
    <p class="muted small">Every month this half-year ended with money left over — the household has saved in all six months.</p>
  </div>

  <div class="grid grid-2 section-gap">
    <div class="card">
      <div class="card-head"><h2>November by category</h2><span class="muted small">Total ${money(t.spending)}</span></div>
      ${donutChart(slices)}
      <div class="chip-row" style="margin-top:10px">${slices.map((s) => `<span class="chip" style="border-color:${s.color}">${s.label} · ${pct(s.value, t.spending)}%</span>`).join('')}</div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Monthly surplus</h2><span class="muted small">Income minus spending</span></div>
      ${surplusLineChart(history)}
      <p class="muted small">November's surplus so far: <strong>${money(t.left)}</strong>. The best month was September at ${money(9490 - 6640)}; August was tightest at ${money(9180 - 7310)} after the car repair.</p>
    </div>
  </div>

  <div class="card section-gap">
    <div class="card-head"><h2>Biggest single expenses in November</h2><a href="#/transactions">All transactions →</a></div>
    <table class="responsive">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${biggest.map((x) => `<tr><td>${dateLabel(x.date)}</td><td>${escapeHtml(x.description)}</td><td><span class="tag ${escapeHtml(x.category)}">${escapeHtml(categoryLabel(x.category))}</span></td><td class="num amt-out">−${money(x.amount)}</td></tr>`).join('')}</tbody>
    </table>
    <div class="callout" style="margin-top:16px"><p><strong>Insight:</strong> the mortgage is the biggest single line, as always — ${money(1680)} on the 1st. After housing, groceries are the family's largest flexible cost at ${money(spent.groceries || 0)} this month.</p></div>
  </div>`;
}

// ---- Tips ---------------------------------------------------------------

export function renderTips(state) {
  navActive('tips');
  const t = totals();
  const totalTipSave = TIPS.reduce((s, x) => s + x.save, 0);

  return `
  <div class="page-head">
    <h1>Money-saving tips</h1>
    <p>Small habits, real dollars. These eight moves together could save the Rivera family about <strong>${money(totalTipSave)} a month</strong> — ${money(totalTipSave * 12)} a year.</p>
  </div>

  <div class="grid grid-2-1">
    <div class="card">
      ${TIPS.map((tip) => `
        <div class="tip">
          <span class="tip-icon" aria-hidden="true">${tip.icon}</span>
          <div><h3>${tip.title}</h3><p>${tip.text}</p></div>
          <span class="save">~${money(tip.save)}/mo</span>
        </div>`).join('')}
    </div>
    <div>
      <div class="card">
        <h2>The 50 / 30 / 20 calculator</h2>
        <p class="muted small">Type your monthly income and see the classic split for your household.</p>
        <form id="ruleForm">
          <label for="rIncome">Monthly income after tax ($)</label>
          <input id="rIncome" type="number" min="1" step="10" value="${Math.round(t.income)}">
          <div style="margin-top:14px" id="ruleResult"></div>
        </form>
      </div>
      <div class="card section-gap">
        <h2>What if we cut dining out?</h2>
        <p class="muted small">Slide to see what skipping takeout saves in a year.</p>
        <label for="cutSlider">Dining-out cut per month: <strong id="cutLabel">$100</strong></label>
        <input id="cutSlider" type="range" min="0" max="300" step="10" value="100" style="width:100%">
        <p style="margin-top:12px">That is <span class="calc-result" id="cutResult">$1,200</span> a year — enough for a weekend trip.</p>
      </div>
    </div>
  </div>`;
}

// ---- Settings -----------------------------------------------------------

export function renderSettings(state) {
  navActive('settings');
  const t = totals();

  return `
  <div class="page-head">
    <h1>Settings</h1>
    <p>Your household, your data. Everything is stored on this device only — nothing is uploaded, and the budget works with no internet.</p>
  </div>

  <div class="grid grid-2">
    <div class="card">
      <h2>Household</h2>
      <form id="householdForm">
        <label for="hhName">Household name</label>
        <input id="hhName" type="text" value="${escapeHtml(state.household.name)}" maxlength="80">
        <div class="btn-row" style="margin-top:14px"><button class="btn" type="submit">Save name</button></div>
      </form>
      <div style="margin-top:18px">
        <div class="kv"><span>People</span><strong>${state.household.members.join(', ')}</strong></div>
        <div class="kv"><span>Budget month</span><strong>${state.household.month}</strong></div>
        <div class="kv"><span>Transactions saved</span><strong>${state.transactions.length}</strong></div>
        <div class="kv"><span>Income this month</span><strong>${money(t.income)}</strong></div>
        <div class="kv"><span>Spending this month</span><strong>${money(t.spending)}</strong></div>
      </div>
    </div>
    <div class="card">
      <h2>Your data</h2>
      <p class="muted">Download a copy of the whole budget as a file, or bring one back later. A backup is handy before trying a big change.</p>
      <div class="btn-row">
        <button class="btn" data-action="export-data">Download backup (JSON)</button>
        <label class="btn secondary" for="importFile" style="cursor:pointer">Import backup…</label>
        <input id="importFile" type="file" accept="application/json" style="display:none">
      </div>
      <h2 style="margin-top:24px">Start fresh</h2>
      <p class="muted">Restore the Rivera family's original November figures. Your edits and additions will be replaced.</p>
      <div class="btn-row"><button class="btn danger" data-action="reset-data">Reset to demo data</button></div>
      <h2 style="margin-top:24px">About SakuRumah</h2>
      <p class="muted small">SakuRumah is a household budget planner made for the make.fun “best household budget site” bounty. It runs entirely from its own files — no accounts, no tracking, no network. The Rivera family and their figures are original demo content.</p>
    </div>
  </div>`;
}
