const API_URL = '/api/students';
const rows = document.querySelector('#studentRows');
const count = document.querySelector('#studentCount');
const searchInput = document.querySelector('#searchInput');
const dialog = document.querySelector('#studentDialog');
const form = document.querySelector('#studentForm');
const toast = document.querySelector('#toast');
let students = [];
let page = 1;
let pages = 1;
let total = 0;
let toastTimer;
let searchTimer;
let requestSequence = 0;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

function renderStudents() {
  count.textContent = total;
  document.querySelector('#tableFooter').textContent = `${total} ${total === 1 ? 'student' : 'students'} found`;
  document.querySelector('#pageStatus').textContent = `Page ${page} of ${pages}`;
  document.querySelector('#previousPage').disabled = page <= 1;
  document.querySelector('#nextPage').disabled = page >= pages;
  if (!students.length) {
    rows.innerHTML = `<tr><td class="empty-row" colspan="5">${searchInput.value.trim() ? 'No students match your search.' : 'No student records yet. Add your first student.'}</td></tr>`;
    return;
  }
  rows.innerHTML = students.map((student) => {
    const initials = student.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
    return `<tr><td><div class="student-cell"><span class="avatar">${escapeHtml(initials)}</span><span><span class="student-name">${escapeHtml(student.name)}</span><span class="student-sub">Student</span></span></div></td><td>${escapeHtml(student.email)}</td><td><span class="course-tag">${escapeHtml(student.course)}</span></td><td><span class="year-tag">Year ${escapeHtml(student.yearLevel)}</span></td><td class="actions-cell"><button class="row-action" data-action="edit" data-id="${escapeHtml(student._id)}">Edit</button><button class="row-action delete" data-action="delete" data-id="${escapeHtml(student._id)}">Delete</button></td></tr>`;
  }).join('');
}

async function loadStudents() {
  const sequence = ++requestSequence;
  rows.innerHTML = '<tr><td class="empty-row" colspan="5">Loading students...</td></tr>';
  try {
    const params = new URLSearchParams({ page, limit: document.querySelector('#pageSize').value, search: searchInput.value.trim() });
    const result = await apiRequest(`${API_URL}?${params}`);
    if (sequence !== requestSequence) return;
    students = result.students;
    ({ page, total } = result.pagination);
    pages = Math.max(1, result.pagination.pages);
    renderStudents();
  } catch (error) {
    if (sequence !== requestSequence) return;
    rows.innerHTML = `<tr><td class="empty-row" colspan="5">${escapeHtml(error.message)} — check that the server is running.</td></tr>`;
    count.textContent = '—';
  }
}

function openDialog(student) {
  form.reset();
  document.querySelector('#formError').textContent = '';
  document.querySelector('#studentId').value = student?._id || '';
  document.querySelector('#dialogTitle').textContent = student ? 'Edit student' : 'Add student';
  document.querySelector('#saveButton').textContent = student ? 'Save changes' : 'Save student';
  if (student) {
    document.querySelector('#nameInput').value = student.name;
    document.querySelector('#emailInput').value = student.email;
    document.querySelector('#courseInput').value = student.course;
    document.querySelector('#yearInput').value = student.yearLevel;
  }
  dialog.showModal();
  document.querySelector('#nameInput').focus();
}

document.querySelector('#addStudentButton').addEventListener('click', () => openDialog());
document.querySelector('#logoutButton').addEventListener('click', signOut);
document.querySelector('#closeDialogButton').addEventListener('click', () => dialog.close());
document.querySelector('#cancelButton').addEventListener('click', () => dialog.close());
searchInput.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { page = 1; loadStudents(); }, 220); });
document.querySelector('#pageSize').addEventListener('change', () => { page = 1; loadStudents(); });
document.querySelector('#previousPage').addEventListener('click', () => { if (page > 1) { page -= 1; loadStudents(); } });
document.querySelector('#nextPage').addEventListener('click', () => { if (page < pages) { page += 1; loadStudents(); } });

rows.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const student = students.find((item) => item._id === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === 'edit') return openDialog(student);
  if (!window.confirm(`Delete the record for ${student.name}?`)) return;
  try { await apiRequest(`${API_URL}/${student._id}`, { method: 'DELETE' }); showToast('Student deleted.'); await loadStudents(); }
  catch (error) { showToast(error.message); }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = document.querySelector('#studentId').value;
  const payload = { name: document.querySelector('#nameInput').value.trim(), email: document.querySelector('#emailInput').value.trim(), course: document.querySelector('#courseInput').value.trim(), yearLevel: Number(document.querySelector('#yearInput').value) };
  const saveButton = document.querySelector('#saveButton');
  saveButton.disabled = true;
  saveButton.textContent = 'Saving...';
  document.querySelector('#formError').textContent = '';
  try {
    await apiRequest(id ? `${API_URL}/${id}` : API_URL, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    dialog.close(); showToast(id ? 'Student updated.' : 'Student added.'); page = 1; await loadStudents();
  } catch (error) { document.querySelector('#formError').textContent = error.message; }
  finally { saveButton.disabled = false; saveButton.textContent = id ? 'Save changes' : 'Save student'; }
});

requireLogin().then((authenticated) => { if (authenticated) loadStudents(); });
