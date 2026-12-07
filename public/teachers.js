const API_URL = '/api/teachers';
const rows = document.querySelector('#teacherRows');
const searchInput = document.querySelector('#searchInput');
const dialog = document.querySelector('#teacherDialog');
const form = document.querySelector('#teacherForm');
const toast = document.querySelector('#toast');
let teachers = [];
let page = 1;
let pages = 1;
let total = 0;
let timer;
let searchTimer;
let requestSequence = 0;

function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]); }
function showToast(message) { toast.textContent = message; toast.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('show'), 2600); }
async function apiRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
function renderTeachers() {
  document.querySelector('#teacherCount').textContent = total;
  document.querySelector('#tableFooter').textContent = `${total} ${total === 1 ? 'teacher' : 'teachers'} found`;
  document.querySelector('#pageStatus').textContent = `Page ${page} of ${pages}`;
  document.querySelector('#previousPage').disabled = page <= 1;
  document.querySelector('#nextPage').disabled = page >= pages;
  if (!teachers.length) { rows.innerHTML = `<tr><td class="empty-row" colspan="5">${searchInput.value.trim() ? 'No teachers match your search.' : 'No teacher records yet. Add your first teacher.'}</td></tr>`; return; }
  rows.innerHTML = teachers.map((teacher) => {
    const initials = teacher.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
    return `<tr><td><div class="student-cell"><span class="avatar">${escapeHtml(initials)}</span><span><span class="student-name">${escapeHtml(teacher.name)}</span><span class="student-sub">Teacher</span></span></div></td><td>${escapeHtml(teacher.email)}</td><td><span class="course-tag">${escapeHtml(teacher.subject)}</span></td><td><span class="year-tag">${escapeHtml(teacher.department)}</span></td><td class="actions-cell"><button class="row-action" data-action="edit" data-id="${escapeHtml(teacher._id)}">Edit</button><button class="row-action delete" data-action="delete" data-id="${escapeHtml(teacher._id)}">Delete</button></td></tr>`;
  }).join('');
}
async function loadTeachers() {
  const sequence = ++requestSequence;
  rows.innerHTML = '<tr><td class="empty-row" colspan="5">Loading teachers...</td></tr>';
  try {
    const params = new URLSearchParams({ page, limit: document.querySelector('#pageSize').value, search: searchInput.value.trim() });
    const result = await apiRequest(`${API_URL}?${params}`);
    if (sequence !== requestSequence) return;
    teachers = result.teachers; ({ page, total } = result.pagination); pages = Math.max(1, result.pagination.pages); renderTeachers();
  } catch (error) {
    if (sequence !== requestSequence) return;
    rows.innerHTML = `<tr><td class="empty-row" colspan="5">${escapeHtml(error.message)} — check that the server is running.</td></tr>`;
    document.querySelector('#teacherCount').textContent = '—';
  }
}
function openDialog(teacher) {
  form.reset(); document.querySelector('#formError').textContent = ''; document.querySelector('#teacherId').value = teacher?._id || '';
  document.querySelector('#dialogTitle').textContent = teacher ? 'Edit teacher' : 'Add teacher';
  document.querySelector('#saveButton').textContent = teacher ? 'Save changes' : 'Save teacher';
  if (teacher) { document.querySelector('#nameInput').value = teacher.name; document.querySelector('#emailInput').value = teacher.email; document.querySelector('#subjectInput').value = teacher.subject; document.querySelector('#departmentInput').value = teacher.department; }
  dialog.showModal(); document.querySelector('#nameInput').focus();
}
document.querySelector('#addTeacherButton').addEventListener('click', () => openDialog());
document.querySelector('#closeDialogButton').addEventListener('click', () => dialog.close());
document.querySelector('#cancelButton').addEventListener('click', () => dialog.close());
searchInput.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { page = 1; loadTeachers(); }, 220); });
document.querySelector('#pageSize').addEventListener('change', () => { page = 1; loadTeachers(); });
document.querySelector('#previousPage').addEventListener('click', () => { if (page > 1) { page -= 1; loadTeachers(); } });
document.querySelector('#nextPage').addEventListener('click', () => { if (page < pages) { page += 1; loadTeachers(); } });
rows.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]'); if (!button) return;
  const teacher = teachers.find((item) => item._id === button.dataset.id); if (!teacher) return;
  if (button.dataset.action === 'edit') return openDialog(teacher);
  if (!window.confirm(`Delete the record for ${teacher.name}?`)) return;
  try { await apiRequest(`${API_URL}/${teacher._id}`, { method: 'DELETE' }); showToast('Teacher deleted.'); await loadTeachers(); }
  catch (error) { showToast(error.message); }
});
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = document.querySelector('#teacherId').value;
  const payload = { name: document.querySelector('#nameInput').value.trim(), email: document.querySelector('#emailInput').value.trim(), subject: document.querySelector('#subjectInput').value.trim(), department: document.querySelector('#departmentInput').value.trim() };
  const saveButton = document.querySelector('#saveButton'); saveButton.disabled = true; saveButton.textContent = 'Saving...'; document.querySelector('#formError').textContent = '';
  try { await apiRequest(id ? `${API_URL}/${id}` : API_URL, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) }); dialog.close(); showToast(id ? 'Teacher updated.' : 'Teacher added.'); page = 1; await loadTeachers(); }
  catch (error) { document.querySelector('#formError').textContent = error.message; }
  finally { saveButton.disabled = false; saveButton.textContent = id ? 'Save changes' : 'Save teacher'; }
});
loadTeachers();
