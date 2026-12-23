const $ = id => document.getElementById(id);
const fields = ['name', 'amount', 'category', 'date'];
let editingId = null;

async function api(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

async function load() {
  const items = await api('/api/expenses');
  $('total').textContent = items.reduce((sum, i) => sum + i.amount, 0).toLocaleString('en');
  $('list').replaceChildren(...items.map(card));
  if (!items.length) $('list').append(el('p', 'No expenses yet. Add your first one.'));
}

function card(item) {
  const box = el('article', '', 'item');
  const info = el('div');
  info.append(el('h3', item.name), el('small', `${item.category}, ${item.date.slice(0, 10)}`));
  const actions = el('div', '', 'actions');
  const edit = el('button', 'Edit', 'plain');
  const del = el('button', 'Delete', 'danger');
  edit.onclick = () => {
    editingId = item._id;
    fields.forEach(f => $(f).value = f === 'date' ? item.date.slice(0, 10) : item[f]);
    $('formTitle').textContent = 'Edit expense';
    $('save').textContent = 'Save changes';
    $('cancel').hidden = false;
    $('form').scrollIntoView({ behavior: 'smooth' });
  };
  del.onclick = async () => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try {
      await api(`/api/expenses/${item._id}`, 'DELETE');
      if (editingId === item._id) reset();
      $('message').textContent = 'Expense deleted';
    } catch (err) { $('message').textContent = err.message; }
    await load();
  };
  actions.append(el('span', `${item.amount} EGP`, 'amount'), edit, del);
  box.append(info, actions);
  return box;
}

function reset() {
  editingId = null;
  $('form').reset();
  $('formTitle').textContent = 'Add an expense';
  $('save').textContent = 'Add expense';
  $('cancel').hidden = true;
}

$('cancel').onclick = reset;

$('form').onsubmit = async e => {
  e.preventDefault();
  const body = Object.fromEntries(fields.map(f => [f, $(f).value]));
  if (!body.date) delete body.date;
  try {
    await api(editingId ? `/api/expenses/${editingId}` : '/api/expenses', editingId ? 'PATCH' : 'POST', body);
    $('message').textContent = editingId ? 'Changes saved' : 'Expense added';
    reset();
    await load();
  } catch (err) { $('message').textContent = err.message; }
};

load().catch(() => $('message').textContent = 'Could not load the data');
