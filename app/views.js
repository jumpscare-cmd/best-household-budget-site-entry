// The pages of the site. Every view reads the store, so the dashboard, the
// charts and the transaction list always show the same figures.
//
// Routes (hash): #/ dashboard · #/transactions · #/budget · #/spending · #/goals

import { CATEGORIES, HOUSEHOLD } from './data.js';
import { budgetBars, donutChart, goalBar, trendChart } from './charts.js';
import { escapeHtml, pct, prettyDate, yen, yenSigned } from './format.js';
import { budgetTotals, categoryById, getState, totals } from './store.js';

export const NAV = [
  { href: '#/', label: 'Dashboard' },
  { href: '#/transactions', label: 'Transactions' },
  { href: '#/budget', label: 'Budget Planner' },
  { href: '#/spending', label: 'Spending' },
  { href: '#/goals', label: 'Savings Goals' },
];

function statCard(label, value, note, tone = '') {
  return `<div class="stat ${tone}">
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    <div class="stat-note">${note}</div>
  </div>`;
}

function typeBadge(type) {
  if (type === 'income') return '<span class="badge income">Income</span>';
  if (type === 'savings') return '<span class="badge savings">Savings</span>';
  return '<span class="badge expense">Expense</span>';
}

function txnRows(txns) {
  if (!txns.length) {
    return `<tr><td colspan="5" class="empty">No transactions match. Try clearing the filters.</td></tr>`;
  }
  return txns
    .map((t) => {
      const cat = t.category ? categoryById(t.category) : null;
      const signed = t.type === 'income' ? `+${yen(t.amount)}` : `−${yen(t.amount)}`;
      return `<tr>
        <td>${prettyDate(t.date)}</td>
        <td>${escapeHtml(t.description)}</td>
        <td>${cat ? escapeHtml(cat.label) : '—'}</td>
        <td>${typeBadge(t.type)}</td>
        <td class="amount ${t.type}">${signed}</td>
        <td class="row-actions">
          <button type="button" data-edit-txn="${t.id}">Edit</button>
          <button type="button" data-delete-txn="${t.id}" class="danger">Delete</button>
        </td>
      </tr>`;
    })
    .join('');
}

// --- Dashboard ---------------------------------------------------------------

export function dashboard() {
  const t = totals();
  const b = budgetTotals();
  const state = getState();
  const donutRows = CATEGORIES.map((c) => ({
    label: c.label,
    value: t.byCategory[c.id],
    color: c.color,
  }));
  const barRows = CATEGORIES.map((c) => ({
    label: c.label,
    spent: t.byCategory[c.id],
    limit: state.budgets[c.id] ?? c.budget,
    color: c.color,
  }));
  const recent = [...state.transactions]
    .sort((a, c) => (c.date < a.date ? -1 : c.date > a.date ? 1 : 0))
    .slice(0, 6);
  const legend = donutRows
    .map(
      (r) =>
        `<li><span class="swatch" style="background:${r.color}"></span><span class="leg-label">${r.label}</span><strong>${yen(r.value)}</strong><span class="muted">${pct(r.value, t.spending)}</span></li>`,
    )
    .join('');
  const goalPreview = state.goals
    .slice(0, 2)
    .map(
      (g) =>
        `<li><span>${escapeHtml(g.name)}</span><strong>${yen(g.saved)} of ${yen(g.target)}</strong>${goalBar(g.saved, g.target)}</li>`,
    )
    .join('');

  return `
  <section class="hero">
    <p class="eyebrow">${escapeHtml(HOUSEHOLD.monthLabel)} · ${escapeHtml(HOUSEHOLD.place)}</p>
    <h1>How the ${escapeHtml(HOUSEHOLD.name)} spent November</h1>
    <p class="lede">One page for the whole month: what came in, what went out, what was
    saved, and what is left. Every figure below is this example household's real
    budget for November 2026 — the same figures appear in the transaction list,
    the budget planner and the spending breakdown.</p>
  </section>

  <section class="stats" aria-label="November summary">
    ${statCard('Income', yen(t.income), 'Salary, part-time pay &amp; child allowance', 'good')}
    ${statCard('Spending', yen(t.spending), `${pct(t.spending, t.income)} of income · ${state.transactions.filter((x) => x.type === 'expense').length} expenses`, '')}
    ${statCard('Saved', yen(t.savings), `${pct(t.savings, t.income)} of income set aside`, 'good')}
    ${statCard('Left over', yen(t.remaining), 'Unspent at month end — buffer for December', t.remaining >= 0 ? 'good' : 'bad')}
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(donutRows)}
      <ul class="legend">${legend}</ul></div>
      <p class="card-link"><a href="#/spending">See the full spending breakdown →</a></p>
    </article>
    <article class="card">
      <h2>Budget vs. actual</h2>
      ${budgetBars(barRows)}
      <p class="muted">Planned ${yen(b.planned)} · spent ${yen(b.spent)} · ${yen(b.left)} of the plan still free.</p>
      <p class="card-link"><a href="#/budget">Open the budget planner →</a></p>
    </article>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Spending over six months</h2>
      ${trendChart(state.months)}
      <p class="legend-inline"><span class="swatch" style="background:#2e5e4e"></span> Spending
      <span class="swatch" style="background:#c2703d"></span> Saved</p>
      <p class="muted">November spending ${yen(t.spending)} is close to the six-month average of
      ${yen(state.months.reduce((s, m) => s + m.spending, 0) / state.months.length)}.</p>
    </article>
    <article class="card">
      <h2>Savings goals</h2>
      <ul class="goal-preview">${goalPreview}</ul>
      <p class="muted">Four goals in progress, ${yen(state.goals.reduce((s, g) => s + g.saved, 0))} saved toward
      ${yen(state.goals.reduce((s, g) => s + g.target, 0))} in total.</p>
      <p class="card-link"><a href="#/goals">Open savings goals →</a></p>
    </article>
  </section>

  <section class="card">
    <h2>Latest transactions</h2>
    <div class="table-scroll">
    <table class="txns">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th><th></th></tr></thead>
      <tbody>${txnRows(recent)}</tbody>
    </table>
    </div>
    <p class="card-link"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
  </section>`;
}

// --- Transactions ------------------------------------------------------------

export function transactionsPage(filter, editing) {
  const state = getState();
  let txns = [...state.transactions].sort((a, c) =>
    c.date < a.date ? -1 : c.date > a.date ? 1 : 0,
  );
  if (filter.type) txns = txns.filter((t) => t.type === filter.type);
  if (filter.category) txns = txns.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    txns = txns.filter(
      (t) =>
        t.description.toLowerCase().includes(q) ||
        (t.category && categoryById(t.category).label.toLowerCase().includes(q)),
    );
  }
  const shownExpense = txns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = txns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const categoryOptions = CATEGORIES.map(
    (c) => `<option value="${c.id}"${filter.category === c.id ? ' selected' : ''}>${c.label}</option>`,
  ).join('');

  const edit = editing ? state.transactions.find((t) => t.id === editing) : null;
  const formTitle = edit ? `Edit transaction — ${escapeHtml(edit.description)}` : 'Add a transaction';
  const formValues = edit ?? { date: '2026-11-30', description: '', type: 'expense', category: 'food', amount: '' };

  return `
  <section class="hero slim">
    <h1>Transactions</h1>
    <p class="lede">Every yen in and out in November 2026. Add, edit or delete a row and the
    dashboard, budget planner and charts update at once — they all read this list.</p>
  </section>

  <section class="card">
    <h2>${formTitle}</h2>
    <form id="txn-form" data-editing="${edit ? edit.id : ''}">
      <div class="form-grid">
        <label>Date <input type="date" name="date" value="${formValues.date}" required></label>
        <label>Description <input type="text" name="description" value="${escapeHtml(formValues.description)}" placeholder="e.g. Supermarket — weekly shop" required maxlength="80"></label>
        <label>Type
          <select name="type">
            <option value="expense"${formValues.type === 'expense' ? ' selected' : ''}>Expense</option>
            <option value="income"${formValues.type === 'income' ? ' selected' : ''}>Income</option>
            <option value="savings"${formValues.type === 'savings' ? ' selected' : ''}>Savings transfer</option>
          </select>
        </label>
        <label>Category
          <select name="category">
            ${CATEGORIES.map((c) => `<option value="${c.id}"${formValues.category === c.id ? ' selected' : ''}>${c.label}</option>`).join('')}
          </select>
        </label>
        <label>Amount (¥) <input type="number" name="amount" value="${formValues.amount}" min="0" step="1" placeholder="5000" required></label>
      </div>
      <div class="form-actions">
        <button type="submit" class="primary">${edit ? 'Save changes' : 'Add transaction'}</button>
        ${edit ? '<button type="button" data-cancel-edit>Cancel edit</button>' : ''}
      </div>
    </form>
  </section>

  <section class="card">
    <h2>History <span class="muted">— ${txns.length} of ${state.transactions.length} shown</span></h2>
    <form id="filter-form" class="filters">
      <label>Type
        <select name="type">
          <option value="">All types</option>
          <option value="income"${filter.type === 'income' ? ' selected' : ''}>Income</option>
          <option value="expense"${filter.type === 'expense' ? ' selected' : ''}>Expense</option>
          <option value="savings"${filter.type === 'savings' ? ' selected' : ''}>Savings</option>
        </select>
      </label>
      <label>Category
        <select name="category">
          <option value="">All categories</option>
          ${categoryOptions}
        </select>
      </label>
      <label>Search <input type="search" name="q" value="${escapeHtml(filter.q ?? '')}" placeholder="e.g. supermarket"></label>
      <button type="submit" class="primary">Filter</button>
      <button type="button" data-clear-filters>Clear</button>
    </form>
    <p class="muted">Shown: income ${yen(shownIncome)} · expenses ${yen(shownExpense)}</p>
    <div class="table-scroll">
    <table class="txns">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th><th></th></tr></thead>
      <tbody>${txnRows(txns)}</tbody>
    </table>
    </div>
  </section>`;
}

// --- Budget planner ------------------------------------------------------------

export function budgetPage() {
  const t = totals();
  const b = budgetTotals();
  const state = getState();
  const rows = CATEGORIES.map((c) => {
    const spent = t.byCategory[c.id];
    const limit = state.budgets[c.id] ?? c.budget;
    const left = limit - spent;
    const used = limit ? (spent / limit) * 100 : 0;
    const status =
      spent > limit
        ? '<span class="badge expense">Over budget</span>'
        : spent === limit
          ? '<span class="badge warn">At limit</span>'
          : used >= 85
            ? '<span class="badge warn">Near limit</span>'
            : '<span class="badge income">On track</span>';
    return `<tr>
      <td><span class="swatch" style="background:${c.color}"></span> ${c.label}<br><span class="muted">${c.note}</span></td>
      <td class="amount">${yen(spent)}</td>
      <td>
        <form class="limit-form" data-category="${c.id}">
          <input type="number" name="limit" value="${limit}" min="0" step="500" aria-label="Monthly limit for ${c.label}"> <button type="submit">Update</button>
        </form>
      </td>
      <td class="amount ${left < 0 ? 'bad' : ''}">${yenSigned(left)}</td>
      <td><div class="bar-track slim"><div class="bar-fill${spent > limit ? ' over' : ''}" style="width:${Math.min(100, used).toFixed(1)}%;background:${c.color}"></div></div><span class="muted">${pct(spent, limit)} used</span></td>
      <td>${status}</td>
    </tr>`;
  }).join('');

  return `
  <section class="hero slim">
    <h1>Budget planner — November 2026</h1>
    <p class="lede">Set a monthly limit for each category and watch spending against it.
    Change any limit below and the dashboard updates with it. Limits are the
    ${escapeHtml(HOUSEHOLD.name)}'s plan for the month, not a rule — going over one
    category is fine when another comes in under.</p>
  </section>

  <section class="stats" aria-label="Budget summary">
    ${statCard('Planned spending', yen(b.planned), 'Sum of all category limits', '')}
    ${statCard('Spent so far', yen(b.spent), `${pct(b.spent, b.planned)} of the plan used`, '')}
    ${statCard('Still in the plan', yen(b.left), b.left >= 0 ? 'Room left before the month ends' : 'Over the plan — see the rows in red', b.left >= 0 ? 'good' : 'bad')}
  </section>

  <section class="card">
    <h2>Category limits</h2>
    <div class="table-scroll">
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Spent</th><th>Monthly limit</th><th>Left</th><th>Progress</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr>
        <td><strong>Total</strong></td>
        <td class="amount"><strong>${yen(b.spent)}</strong></td>
        <td class="amount"><strong>${yen(b.planned)}</strong></td>
        <td class="amount"><strong>${yenSigned(b.left)}</strong></td>
        <td colspan="2"><span class="muted">${pct(b.spent, b.planned)} of the plan used</span></td>
      </tr></tfoot>
    </table>
    </div>
    <p class="muted">Tip: housing is fixed at ${yen(120000)} rent, so the plan flexes in food,
    leisure and daily goods — the three categories this household usually adjusts.</p>
  </section>`;
}

// --- Spending breakdown ---------------------------------------------------------

export function spendingPage() {
  const t = totals();
  const state = getState();
  const donutRows = CATEGORIES.map((c) => ({
    label: c.label,
    value: t.byCategory[c.id],
    color: c.color,
  }));
  const cards = CATEGORIES.map((c) => {
    const spent = t.byCategory[c.id];
    const limit = state.budgets[c.id] ?? c.budget;
    const txns = state.transactions
      .filter((x) => x.category === c.id)
      .sort((a, x) => x.amount - a.amount)
      .slice(0, 3);
    const top = txns
      .map((x) => `<li>${escapeHtml(x.description)} <strong>${yen(x.amount)}</strong></li>`)
      .join('');
    return `<article class="card cat-card">
      <h3><span class="swatch" style="background:${c.color}"></span> ${c.label}</h3>
      <p class="cat-total">${yen(spent)} <span class="muted">· ${pct(spent, t.spending)} of spending · limit ${yen(limit)}</span></p>
      ${goalBar(spent, limit)}
      <ul class="top-list">${top}</ul>
    </article>`;
  }).join('');

  return `
  <section class="hero slim">
    <h1>Spending breakdown</h1>
    <p class="lede">Where November's ${yen(t.spending)} went, category by category. Housing is
    the biggest share at ${pct(t.byCategory.housing, t.spending)}; food comes next at
    ${pct(t.byCategory.food, t.spending)}. The savings transfer of ${yen(t.savings)} is
    kept apart — it is money moved, not money spent.</p>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Share of spending</h2>
      <div class="donut-wrap">${donutChart(donutRows, 240)}
      <ul class="legend">
        ${donutRows.map((r) => `<li><span class="swatch" style="background:${r.color}"></span><span class="leg-label">${r.label}</span><strong>${yen(r.value)}</strong><span class="muted">${pct(r.value, t.spending)}</span></li>`).join('')}
      </ul></div>
    </article>
    <article class="card">
      <h2>What the numbers say</h2>
      <ul class="notes">
        <li><strong>Housing first.</strong> Rent is ${yen(t.byCategory.housing)} — a third of all spending — and it never moves, so the household plans around it.</li>
        <li><strong>Food is the flexible one.</strong> ${yen(t.byCategory.food)} across 8 supermarket trips, just under the ${yen(80000)} limit.</li>
        <li><strong>Nothing is over budget.</strong> Every category sits inside its limit this month; the tightest is communications at ${pct(t.byCategory.comms, 13000)} of its limit.</li>
        <li><strong>Leisure stayed small.</strong> ${yen(t.byCategory.leisure)} — the day trip was the month's one big treat at ${yen(9500)}.</li>
      </ul>
    </article>
  </section>

  <section class="grid two">
    ${cards}
  </section>`;
}

// --- Savings goals ---------------------------------------------------------------

export function goalsPage() {
  const state = getState();
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals
    .map(
      (g) => `<article class="card goal-card">
      <h3>${escapeHtml(g.name)}</h3>
      <p class="muted">${escapeHtml(g.detail)}</p>
      <p class="goal-figures"><strong>${yen(g.saved)}</strong> of ${yen(g.target)} <span class="muted">· ${pct(g.saved, g.target)}</span></p>
      ${goalBar(g.saved, g.target)}
      <form class="goal-add" data-goal="${g.id}">
        <label>Add to this goal (¥) <input type="number" name="amount" min="0" step="1000" placeholder="10000" required></label>
        <button type="submit" class="primary">Add money</button>
      </form>
      <button type="button" class="danger linklike" data-delete-goal="${g.id}">Remove this goal</button>
    </article>`,
    )
    .join('');

  return `
  <section class="hero slim">
    <h1>Savings goals</h1>
    <p class="lede">What the ${yen(90000)} a month set aside is building toward. ${yen(totalSaved)} saved
    so far toward ${yen(totalTarget)} in goals — ${pct(totalSaved, totalTarget)} of the way there.
    Add money to a goal when a month comes in under budget.</p>
  </section>

  <section class="grid two">
    ${cards}
  </section>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form">
      <div class="form-grid">
        <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
        <label>What is it for? <input type="text" name="detail" placeholder="e.g. Replace the old one next spring" maxlength="120"></label>
        <label>Target amount (¥) <input type="number" name="target" min="1" step="1000" placeholder="100000" required></label>
      </div>
      <div class="form-actions"><button type="submit" class="primary">Add goal</button></div>
    </form>
  </section>`;
}

export function notFound() {
  return `
  <section class="hero slim">
    <h1>That page is not in the ledger</h1>
    <p class="lede">The link may be mistyped. The household's pages are the dashboard,
    transactions, budget planner, spending and savings goals.</p>
    <p><a href="#/" class="primary button-link">Back to the dashboard →</a></p>
  </section>`;
}
