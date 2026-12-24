// Front-end for Zad Market.
// Every product shown here comes from the server (GET /api/products).
// Nothing is hard-coded in this page: add / edit / delete go to the API,
// which saves the change in MongoDB, and the list is then reloaded.

let products = [];
let highlightId = null;
let pendingDeleteId = null;

const grid = document.getElementById('products');
const emptyMsg = document.getElementById('empty');
const noMatchMsg = document.getElementById('no-match');
const banner = document.getElementById('banner');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('search');
const overlay = document.getElementById('modal-overlay');
const modalText = document.getElementById('modal-text');

function showBanner(message, isError) {
  banner.hidden = false;
  banner.className = 'banner ' + (isError ? 'banner-error' : 'banner-ok');
  banner.textContent = message;
}

function hideBanner() {
  banner.hidden = true;
  banner.textContent = '';
}

function setStatus(text) {
  statusEl.textContent = text;
}

function formatPrice(value) {
  return '$' + Number(value).toFixed(2);
}

function updateStats() {
  document.getElementById('stat-count').textContent = String(products.length);
  const total = products.reduce((sum, p) => sum + Number(p.price) * Number(p.stock), 0);
  document.getElementById('stat-value').textContent = formatPrice(total);
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

async function loadProducts() {
  setStatus('Loading products…');
  try {
    const response = await fetch('/api/products');
    products = await parseResponse(response);
    // Keep any success/error banner: callers that reload after an
    // add/edit/delete set their own message right after this resolves.
    setStatus('');
    render();
  } catch (err) {
    setStatus('');
    showBanner('Could not load products: ' + err.message, true);
    render();
  }
}

function filteredProducts() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return products;
  return products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  );
}

function render() {
  updateStats();
  grid.textContent = '';

  const visible = filteredProducts();
  emptyMsg.hidden = products.length !== 0;
  noMatchMsg.hidden = !(products.length > 0 && visible.length === 0);

  visible.forEach((product) => {
    grid.appendChild(buildCard(product));
  });
}

function buildCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card' + (product._id === highlightId ? ' highlight' : '');
  card.dataset.id = product._id;

  const name = document.createElement('h3');
  name.className = 'product-name';
  name.textContent = product.name;

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = product.category;

  const price = document.createElement('div');
  price.className = 'price';
  price.textContent = formatPrice(product.price);

  const stock = document.createElement('p');
  stock.className = 'stock' + (product.stock === 0 ? ' out' : product.stock < 10 ? ' low' : '');
  stock.textContent = product.stock === 0 ? 'Out of stock' : `In stock: ${product.stock}`;

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-edit';
  editBtn.textContent = 'Edit';
  editBtn.dataset.action = 'edit';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.dataset.action = 'delete';

  actions.append(editBtn, deleteBtn);
  card.append(name, badge, price, stock, actions);
  return card;
}

function buildEditForm(product) {
  const form = document.createElement('form');
  form.className = 'edit-form';
  form.dataset.id = product._id;

  const fields = [
    { key: 'name', label: 'Name', type: 'text', value: product.name, wide: true },
    { key: 'price', label: 'Price ($)', type: 'number', value: String(product.price), step: '0.01', min: '0.01' },
    { key: 'stock', label: 'Stock', type: 'number', value: String(product.stock), step: '1', min: '0' },
    { key: 'category', label: 'Category', type: 'text', value: product.category, wide: true },
  ];

  fields.forEach((f) => {
    const wrap = document.createElement('div');
    wrap.className = 'field' + (f.wide ? ' field-wide' : '');
    const label = document.createElement('label');
    label.textContent = f.label;
    label.htmlFor = `edit-${f.key}-${product._id}`;
    const input = document.createElement('input');
    input.id = label.htmlFor;
    input.name = f.key;
    input.type = f.type;
    input.value = f.value;
    if (f.step) input.step = f.step;
    if (f.min) input.min = f.min;
    wrap.append(label, input);
    form.appendChild(wrap);
  });

  const actions = document.createElement('div');
  actions.className = 'edit-actions';

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = 'btn btn-primary';
  saveBtn.textContent = 'Save';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn btn-ghost';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.dataset.action = 'cancel';

  actions.append(saveBtn, cancelBtn);
  form.appendChild(actions);
  return form;
}

// ---- Add product (POST) -------------------------------------------------
document.getElementById('add-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitBtn = document.getElementById('add-submit');

  // Note: form.name would return the form's own name attribute, so the
  // inputs are read through form.elements.namedItem(...) instead.
  const payload = {
    name: form.elements.namedItem('name').value.trim(),
    price: form.elements.namedItem('price').value === '' ? '' : Number(form.elements.namedItem('price').value),
    category: form.elements.namedItem('category').value.trim(),
    stock: form.elements.namedItem('stock').value === '' ? '' : Number(form.elements.namedItem('stock').value),
  };

  submitBtn.disabled = true;
  try {
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const created = await parseResponse(response);
    highlightId = created._id;
    form.reset();
    showBanner(`Added "${created.name}" to the shop.`, false);
    await loadProducts();
    highlightId = null;
  } catch (err) {
    showBanner(err.message, true);
  } finally {
    submitBtn.disabled = false;
  }
});

// ---- Edit (inline form -> PATCH) and Delete (confirm -> DELETE) --------
grid.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const card = event.target.closest('.product-card');
  if (!card) return;
  const id = card.dataset.id;
  const product = products.find((p) => p._id === id);
  if (!product) return;

  if (button.dataset.action === 'edit') {
    const form = buildEditForm(product);
    card.textContent = '';
    const title = document.createElement('h3');
    title.className = 'product-name';
    title.textContent = 'Edit product';
    card.append(title, form);
    const firstInput = form.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  if (button.dataset.action === 'cancel') {
    render();
  }

  if (button.dataset.action === 'delete') {
    pendingDeleteId = id;
    modalText.textContent = `Delete "${product.name}"? This removes it from the database.`;
    overlay.hidden = false;
    document.getElementById('modal-cancel').focus();
  }
});

grid.addEventListener('submit', async (event) => {
  const form = event.target.closest('.edit-form');
  if (!form) return;
  event.preventDefault();
  const id = form.dataset.id;

  const payload = {
    name: form.elements.namedItem('name').value.trim(),
    price: form.elements.namedItem('price').value === '' ? '' : Number(form.elements.namedItem('price').value),
    category: form.elements.namedItem('category').value.trim(),
    stock: form.elements.namedItem('stock').value === '' ? '' : Number(form.elements.namedItem('stock').value),
  };

  try {
    const response = await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const updated = await parseResponse(response);
    highlightId = updated._id;
    showBanner(`Updated "${updated.name}".`, false);
    await loadProducts();
    highlightId = null;
  } catch (err) {
    showBanner(err.message, true);
  }
});

function closeModal() {
  overlay.hidden = true;
  pendingDeleteId = null;
}

document.getElementById('modal-cancel').addEventListener('click', closeModal);
overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeModal();
});

document.getElementById('modal-confirm').addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  const id = pendingDeleteId;
  const product = products.find((p) => p._id === id);
  try {
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    await parseResponse(response);
    closeModal();
    showBanner(`Deleted "${product ? product.name : 'product'}".`, false);
    await loadProducts();
  } catch (err) {
    closeModal();
    showBanner(err.message, true);
  }
});

searchInput.addEventListener('input', render);

loadProducts();
