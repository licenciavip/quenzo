const initialState = {
  month: 'Marzo 2026',
  currency: localStorage.getItem('quenzo_currency') || 'MXN',
  theme: localStorage.getItem('quenzo_theme') || 'light',
  transactions: [
    { id: 1, type: 'income', title: 'Nómina', category: 'Trabajo', amount: 18500, date: '2026-03-01' },
    { id: 2, type: 'income', title: 'Freelance UX', category: 'Servicios', amount: 4200, date: '2026-03-03' },
    { id: 3, type: 'expense', title: 'Renta', category: 'Vivienda', amount: 6200, date: '2026-03-05' },
    { id: 4, type: 'expense', title: 'Supermercado', category: 'Alimentación', amount: 1460, date: '2026-03-06' },
    { id: 5, type: 'expense', title: 'Transporte', category: 'Movilidad', amount: 790, date: '2026-03-07' },
    { id: 6, type: 'expense', title: 'Internet', category: 'Servicios', amount: 590, date: '2026-03-08' },
  ],
  categories: {
    expense: ['Vivienda', 'Alimentación', 'Movilidad', 'Servicios'],
    income: ['Trabajo', 'Servicios', 'Inversión'],
  },
  filters: {
    type: 'all',
    category: 'all',
    from: '',
    to: '',
  },
};

const state = structuredClone(initialState);
const app = document.getElementById('app');
const navButtons = [...document.querySelectorAll('.nav-item[data-view]')];
const sheet = document.getElementById('sheet');
const form = document.getElementById('transactionForm');
const currencyToggle = document.getElementById('currencyToggle');
const themeToggle = document.getElementById('themeToggle');

let currentView = 'dashboard';

function setTheme(theme) {
  state.theme = theme;
  document.body.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('quenzo_theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function setCurrency(currency) {
  state.currency = currency;
  localStorage.setItem('quenzo_currency', currency);
  currencyToggle.textContent = currency;
  render();
}

function money(value) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: state.currency }).format(value);
}

function getSummary() {
  const income = state.transactions.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = state.transactions.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  return {
    income,
    expense,
    balance: income - expense,
  };
}

function recentTransactions() {
  return [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
}

function groupExpenses() {
  const map = new Map();
  state.transactions.filter((t) => t.type === 'expense').forEach((t) => {
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  });
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

function renderDashboard() {
  const s = getSummary();
  const recents = recentTransactions()
    .map(
      (t) => `<li class="list-item"><div><strong>${t.title}</strong><small>${t.category} · ${t.date}</small></div><span class="badge ${
        t.type === 'expense' ? 'expense' : ''
      }">${t.type === 'expense' ? '-' : '+'}${money(t.amount)}</span></li>`,
    )
    .join('');

  return `
    <section class="view">
      <article class="card glass">
        <small>${state.month}</small>
        <h2>Balance total</h2>
        <h3>${money(s.balance)}</h3>
      </article>

      <div class="split-grid">
        <article class="card glass tint-income"><small>Ingresos</small><h3>${money(s.income)}</h3></article>
        <article class="card glass tint-expense"><small>Gastos</small><h3>${money(s.expense)}</h3></article>
      </div>

      <article class="card glass">
        <h3>Recientes</h3>
        <ul class="list">${recents}</ul>
      </article>
    </section>
  `;
}

function applyFilters(list) {
  return list.filter((t) => {
    if (state.filters.type !== 'all' && t.type !== state.filters.type) return false;
    if (state.filters.category !== 'all' && t.category !== state.filters.category) return false;
    if (state.filters.from && t.date < state.filters.from) return false;
    if (state.filters.to && t.date > state.filters.to) return false;
    return true;
  });
}

function renderTransactions() {
  const options = ['all', ...new Set(state.transactions.map((t) => t.category))]
    .map((category) => `<option value="${category}" ${state.filters.category === category ? 'selected' : ''}>${category}</option>`)
    .join('');
  const filtered = applyFilters(state.transactions).sort((a, b) => b.date.localeCompare(a.date));

  const rows = filtered
    .map(
      (t) => `<tr><td>${t.date}</td><td>${t.title}</td><td>${t.category}</td><td>${t.type}</td><td>${money(t.amount)}</td></tr>`,
    )
    .join('');

  const cards = filtered
    .map(
      (t) => `<article class="card glass"><strong>${t.title}</strong><p>${t.category} · ${t.date}</p><p>${
        t.type === 'expense' ? 'Gasto' : 'Ingreso'
      }: ${money(t.amount)}</p></article>`,
    )
    .join('');

  return `
    <section class="view">
      <article class="card glass">
        <div class="transactions-toolbar">
          <h3>Transacciones</h3>
          <button class="primary-btn" data-action="open-sheet">Agregar</button>
        </div>

        <details class="accordion">
          <summary>Filtros</summary>
          <div class="filters">
            <label>Tipo
              <select id="filterType">
                <option value="all" ${state.filters.type === 'all' ? 'selected' : ''}>Todos</option>
                <option value="income" ${state.filters.type === 'income' ? 'selected' : ''}>Ingresos</option>
                <option value="expense" ${state.filters.type === 'expense' ? 'selected' : ''}>Gastos</option>
              </select>
            </label>
            <label>Categoría
              <select id="filterCategory">${options}</select>
            </label>
            <label>Desde<input id="filterFrom" type="date" value="${state.filters.from}" /></label>
            <label>Hasta<input id="filterTo" type="date" value="${state.filters.to}" /></label>
          </div>
        </details>

        <table class="table"><thead><tr><th>Fecha</th><th>Descripción</th><th>Categoría</th><th>Tipo</th><th>Monto</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="tx-cards">${cards}</div>
      </article>
    </section>
  `;
}

function renderStats() {
  const s = getSummary();
  const data = state.transactions
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t, i, arr) => {
      const upto = arr.slice(0, i + 1).reduce((acc, x) => acc + (x.type === 'income' ? x.amount : -x.amount), 0);
      return upto;
    });
  const max = Math.max(...data, 1);
  const points = data
    .map((v, i) => `${(i / Math.max(data.length - 1, 1)) * 100},${100 - (v / max) * 80}`)
    .join(' ');

  const expenses = groupExpenses();
  const total = expenses.reduce((acc, e) => acc + e.value, 0) || 1;
  let angle = 0;
  const colors = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#a855f7'];
  const slices = expenses
    .map((item, idx) => {
      const ratio = item.value / total;
      const start = angle;
      const end = angle + ratio * Math.PI * 2;
      angle = end;
      const x1 = 50 + Math.cos(start) * 40;
      const y1 = 50 + Math.sin(start) * 40;
      const x2 = 50 + Math.cos(end) * 40;
      const y2 = 50 + Math.sin(end) * 40;
      const large = ratio > 0.5 ? 1 : 0;
      return `<path d="M50 50 L ${x1} ${y1} A 40 40 0 ${large} 1 ${x2} ${y2} Z" fill="${colors[idx % colors.length]}" />`;
    })
    .join('');

  const compare = s.expense === 0 ? 0 : Math.round((s.income / s.expense - 1) * 100);

  return `
    <section class="view">
      <article class="card glass chart">
        <h3>Tendencia de saldo</h3>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline fill="none" stroke="hsl(var(--primary))" stroke-width="2" points="${points}" />
        </svg>
      </article>

      <article class="card glass chart">
        <h3>Gastos por categoría</h3>
        <svg viewBox="0 0 100 100">${slices}</svg>
        <div class="legend">${expenses
          .map((e, i) => `<small><span class="dot" style="background:${colors[i % colors.length]}"></span>${e.name}</small>`)
          .join('')}</div>
      </article>

      <article class="card glass">
        <h3>Comparativo</h3>
        <p>${compare >= 0 ? '+' : ''}${compare}% respecto al periodo anterior (estimado).</p>
      </article>
    </section>
  `;
}

function renderCategories() {
  const expenseList = state.categories.expense
    .map((name) => `<li class="list-item"><span>${name}</span><button class="icon-btn" data-remove="expense:${name}">Eliminar</button></li>`)
    .join('');
  const incomeList = state.categories.income
    .map((name) => `<li class="list-item"><span>${name}</span><button class="icon-btn" data-remove="income:${name}">Eliminar</button></li>`)
    .join('');

  return `
    <section class="view">
      <article class="card glass">
        <h3>Categorías</h3>
        <div class="collapse-group">
          <details class="collapse-item" open>
            <summary>Gastos</summary>
            <ul class="list">${expenseList}</ul>
          </details>
          <details class="collapse-item" open>
            <summary>Ingresos</summary>
            <ul class="list">${incomeList}</ul>
          </details>
        </div>
      </article>

      <article class="card glass">
        <h3>Nueva categoría</h3>
        <form id="categoryForm" class="inline-form">
          <input name="name" placeholder="Nombre" required />
          <select name="type">
            <option value="expense">Gasto</option>
            <option value="income">Ingreso</option>
          </select>
          <button class="primary-btn" type="submit">Crear</button>
        </form>
      </article>
    </section>
  `;
}

function viewTemplate() {
  if (currentView === 'transactions') return renderTransactions();
  if (currentView === 'stats') return renderStats();
  if (currentView === 'categories') return renderCategories();
  return renderDashboard();
}

function bindEvents() {
  const openBtn = document.querySelector('[data-action="open-sheet"]');
  if (openBtn) openBtn.addEventListener('click', openSheet);

  const filters = {
    type: document.getElementById('filterType'),
    category: document.getElementById('filterCategory'),
    from: document.getElementById('filterFrom'),
    to: document.getElementById('filterTo'),
  };

  Object.entries(filters).forEach(([key, el]) => {
    if (!el) return;
    el.addEventListener('change', () => {
      state.filters[key] = el.value;
      render();
    });
  });

  const categoryForm = document.getElementById('categoryForm');
  if (categoryForm) {
    categoryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(categoryForm);
      const type = String(formData.get('type'));
      const name = String(formData.get('name')).trim();
      if (!name) return;
      if (!state.categories[type].includes(name)) state.categories[type].push(name);
      categoryForm.reset();
      render();
    });
  }

  [...document.querySelectorAll('[data-remove]')].forEach((button) => {
    button.addEventListener('click', () => {
      const [type, name] = button.dataset.remove.split(':');
      state.categories[type] = state.categories[type].filter((item) => item !== name);
      render();
    });
  });
}

function render() {
  app.innerHTML = viewTemplate();
  navButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === currentView));
  bindEvents();
}

function openSheet() {
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
}

function closeSheet() {
  sheet.classList.remove('open');
  sheet.setAttribute('aria-hidden', 'true');
}

function addTransaction(tx) {
  state.transactions.unshift({ id: Date.now(), ...tx });
  render();

  // Simulación de confirmación backend (optimistic UI)
  window.setTimeout(() => {
    // En una integración real, aquí se confirmaría/ajustaría con Firestore.
  }, 250);
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentView = button.dataset.view;
    render();
  });
});

document.getElementById('fab').addEventListener('click', openSheet);
document.getElementById('navPlus').addEventListener('click', openSheet);
document.getElementById('closeSheet').addEventListener('click', closeSheet);
sheet.addEventListener('click', (event) => {
  if (event.target === sheet) closeSheet();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  addTransaction({
    type: String(formData.get('type')),
    title: String(formData.get('title')),
    category: String(formData.get('category')),
    amount: Number(formData.get('amount')),
    date: String(formData.get('date')),
  });
  form.reset();
  closeSheet();
});

themeToggle.addEventListener('click', () => {
  setTheme(state.theme === 'light' ? 'dark' : 'light');
  render();
});

currencyToggle.addEventListener('click', () => {
  setCurrency(state.currency === 'MXN' ? 'USD' : 'MXN');
});

setTheme(state.theme);
currencyToggle.textContent = state.currency;
render();
