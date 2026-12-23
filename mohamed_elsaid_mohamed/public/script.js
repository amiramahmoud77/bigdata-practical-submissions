const API = '/api/students';
const fields = ['name', 'age', 'level', 'gpa'];
const $ = id => document.getElementById(id);
let editId = null;

function showMessage(text, isError = false) {
  $('message').textContent = text;
  $('message').className = isError ? 'error' : '';
}

async function request(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function makeButton(text, className, onClick) {
  const button = document.createElement('button');
  button.textContent = text;
  button.className = className;
  button.onclick = onClick;
  return button;
}

async function loadStudents() {
  const students = await request(API);
  $('rows').replaceChildren();
  for (const s of students) {
    const row = $('rows').insertRow();
    fields.forEach(f => row.insertCell().textContent = s[f]);
    row.insertCell().append(
      makeButton('Edit', 'edit', () => startEdit(s)),
      makeButton('Delete', 'delete', () => removeStudent(s))
    );
  }
}

function startEdit(student) {
  editId = student._id;
  fields.forEach(f => $(f).value = student[f]);
  $('save').textContent = 'Save changes';
  $('cancel').hidden = false;
  $('name').focus();
}

function resetForm() {
  editId = null;
  $('form').reset();
  $('save').textContent = 'Add student';
  $('cancel').hidden = true;
}

async function removeStudent(student) {
  if (!confirm(`Delete ${student.name}?`)) return;
  try {
    await request(`${API}/${student._id}`, 'DELETE');
    if (editId === student._id) resetForm();
    showMessage('Student deleted');
    await loadStudents();
  } catch (err) {
    showMessage(err.message, true);
  }
}

$('form').onsubmit = async event => {
  event.preventDefault();
  const student = Object.fromEntries(fields.map(f => [f, $(f).value.trim()]));
  try {
    if (editId) await request(`${API}/${editId}`, 'PATCH', student);
    else await request(API, 'POST', student);
    showMessage(editId ? 'Changes saved' : 'Student added');
    resetForm();
    await loadStudents();
  } catch (err) {
    showMessage(err.message, true);
  }
};

$('cancel').onclick = resetForm;
loadStudents().catch(() => showMessage('Could not load students', true));
