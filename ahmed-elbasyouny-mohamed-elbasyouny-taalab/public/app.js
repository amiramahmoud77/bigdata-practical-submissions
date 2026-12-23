const apiUrl = '/api/books';

const cardsEl = document.getElementById('cards');
const emptyEl = document.getElementById('empty');
const countEl = document.getElementById('count');
const formEl = document.getElementById('bookForm');
const formTitleEl = document.getElementById('formTitle');
const formNoteEl = document.getElementById('formNote');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const titleEl = document.getElementById('title');
const authorEl = document.getElementById('author');
const genreEl = document.getElementById('genre');
const yearEl = document.getElementById('year');
const copiesEl = document.getElementById('copies');

let editingId = null;

const note = (text, kind) => {
  formNoteEl.textContent = text;
  formNoteEl.className = 'form-note' + (kind ? ' ' + kind : '');
};

const api = async (url, options) => {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed with status ' + res.status);
  }
  return data;
};

const tag = (text, extra) => {
  const span = document.createElement('span');
  span.className = 'tag' + (extra ? ' ' + extra : '');
  span.textContent = text;
  return span;
};

const linkButton = (label, extra, onClick) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'link' + (extra ? ' ' + extra : '');
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
};

const askDelete = (book, box) => {
  box.innerHTML = '';
  const question = document.createElement('span');
  question.className = 'confirm-text';
  question.textContent = 'Delete this book?';
  box.appendChild(question);
  box.appendChild(linkButton('Yes, delete', 'danger', () => removeBook(book)));
  box.appendChild(linkButton('Keep', '', () => fillActions(book, box)));
};

function fillActions(book, box) {
  box.innerHTML = '';
  box.appendChild(linkButton('Edit', '', () => startEdit(book)));
  box.appendChild(linkButton('Delete', 'danger', () => askDelete(book, box)));
}

const renderCard = (book) => {
  const item = document.createElement('li');
  item.className = 'card';

  const title = document.createElement('h3');
  title.textContent = book.title;

  const author = document.createElement('p');
  author.className = 'author';
  author.textContent = book.author;

  const tags = document.createElement('div');
  tags.className = 'tags';
  tags.appendChild(book.genre ? tag(book.genre, 'genre') : tag('no genre', 'none'));
  tags.appendChild(tag(book.year ? String(book.year) : 'year unknown'));
  tags.appendChild(tag(book.copies === 0 ? 'out of stock' : book.copies + ' in stock'));

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  fillActions(book, actions);

  item.appendChild(title);
  item.appendChild(author);
  item.appendChild(tags);
  item.appendChild(actions);
  return item;
};

const render = (books) => {
  cardsEl.innerHTML = '';
  books.forEach((book) => cardsEl.appendChild(renderCard(book)));
  countEl.textContent = books.length;
  emptyEl.hidden = books.length > 0;
};

const load = async () => {
  try {
    const books = await api(apiUrl);
    render(books);
  } catch (err) {
    note('Could not load the catalogue: ' + err.message, 'error');
  }
};

const resetForm = () => {
  formEl.reset();
  editingId = null;
  formTitleEl.textContent = 'Add a book';
  submitBtn.textContent = 'Add book';
  cancelBtn.hidden = true;
};

function startEdit(book) {
  editingId = book._id;
  titleEl.value = book.title || '';
  authorEl.value = book.author || '';
  genreEl.value = book.genre || '';
  yearEl.value = book.year || '';
  copiesEl.value = book.copies === 0 ? 0 : book.copies || '';
  formTitleEl.textContent = 'Edit book';
  submitBtn.textContent = 'Save changes';
  cancelBtn.hidden = false;
  note('Editing "' + book.title + '"', '');
  titleEl.focus();
}

async function removeBook(book) {
  try {
    await api(apiUrl + '/' + book._id, { method: 'DELETE' });
    if (editingId === book._id) resetForm();
    note('"' + book.title + '" was deleted.', 'ok');
    await load();
  } catch (err) {
    note('Delete failed: ' + err.message, 'error');
  }
}

formEl.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    title: titleEl.value.trim(),
    author: authorEl.value.trim(),
    genre: genreEl.value.trim()
  };
  if (yearEl.value !== '') payload.year = Number(yearEl.value);
  if (copiesEl.value !== '') payload.copies = Number(copiesEl.value);

  if (!payload.title || !payload.author) {
    note('Title and author are required.', 'error');
    return;
  }

  const editing = editingId;
  submitBtn.disabled = true;
  try {
    if (editing) {
      await api(apiUrl + '/' + editing, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      note('Book updated.', 'ok');
    } else {
      await api(apiUrl, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      note('Book added to the shelf.', 'ok');
    }
    resetForm();
    await load();
  } catch (err) {
    note((editing ? 'Update failed: ' : 'Could not add the book: ') + err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', () => {
  resetForm();
  note('Edit cancelled.', '');
});

load();
