const token = localStorage.getItem('token');

if (!token) {
    window.location.href = '/login.html';
}

const admin = JSON.parse(localStorage.getItem('admin') || '{}');
document.getElementById('adminName').textContent = admin.username || 'Admin';
document.getElementById('adminAvatar').textContent = (admin.username || 'A').charAt(0).toUpperCase();

/* ---------- API Helper ---------- */
async function api(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    headers['Authorization'] = `Bearer ${token}`;

    if (options.body && typeof options.body !== 'string') {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(options.body);
    }

    const res = await fetch(path, { ...options, headers });

    if (res.status === 401) {
        localStorage.clear();
        window.location.href = '/login.html';
        throw new Error('Session expired. Please login again.');
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || 'Something went wrong.');
    }

    return data;
}

/* ---------- Toast ---------- */
const toast = document.getElementById('toast');
let toastTimer;

function showToast(message, type = 'success') {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    toastTimer = setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

/* ---------- Navigation ---------- */
const pageMeta = {
    dashboard: ['Dashboard', "Overview of today's attendance"],
    students: ['Students', 'Manage registered students'],
    attendance: ['Mark Attendance', 'Mark a student present by roll number'],
    records: ['Records', 'View and manage attendance records']
};

const navItems = document.querySelectorAll('.nav-item[data-section]');
const sections = document.querySelectorAll('.section');

function showSection(id) {
    navItems.forEach((n) => n.classList.toggle('active', n.dataset.section === id));
    sections.forEach((s) => s.classList.toggle('active', s.id === id));

    const meta = pageMeta[id];
    document.getElementById('pageTitle').textContent = meta[0];
    document.getElementById('pageSubtitle').textContent = meta[1];

    loadSectionData(id);
}

navItems.forEach((item) => {
    item.addEventListener('click', () => showSection(item.dataset.section));
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = '/login.html';
});

function loadSectionData(id) {
    if (id === 'dashboard') loadDashboard();
    if (id === 'students') loadStudents();
    if (id === 'records') loadRecords('today');
}

/* ---------- Dashboard ---------- */
async function loadDashboard() {
    const tbody = document.getElementById('dashboardTodayBody');
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Loading...</td></tr>';

    try {
        const stats = await api('/api/attendance/stats');
        document.getElementById('statTotal').textContent = stats.totalStudents;
        document.getElementById('statPresent').textContent = stats.presentToday;
        document.getElementById('statPercent').textContent = stats.percentage + '%';

        const records = await api('/api/attendance/today');
        renderAttendanceRows(tbody, records, { showTime: true, showStatus: true });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">${escapeHtml(err.message)}</td></tr>`;
    }
}

/* ---------- Students ---------- */
let studentSearchTimeout;

function loadStudents() {
    const search = document.getElementById('studentSearch').value.trim();
    const tbody = document.getElementById('studentsBody');
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Loading...</td></tr>';

    const url = search ? `/api/students?search=${encodeURIComponent(search)}` : '/api/students';

    api(url)
        .then((students) => {
            tbody.innerHTML = '';

            if (students.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">${search ? 'No students match your search.' : 'No students registered yet. Click "Add Student" to get started.'}</td></tr>`;
                return;
            }

            students.forEach((student) => {
                const row = document.createElement('tr');

                const rollCell = document.createElement('td');
                rollCell.innerHTML = `<span class="roll-badge">${escapeHtml(student.roll_number)}</span>`;

                const nameCell = document.createElement('td');
                nameCell.textContent = student.name;
                nameCell.style.fontWeight = '500';

                const deptCell = document.createElement('td');
                deptCell.textContent = student.department;

                const semCell = document.createElement('td');
                semCell.textContent = `Semester ${student.semester}`;

                const createdCell = document.createElement('td');
                createdCell.textContent = formatDate(student.created_at);

                const actionsCell = document.createElement('td');
                actionsCell.style.whiteSpace = 'nowrap';

                const editBtn = document.createElement('button');
                editBtn.className = 'btn btn-edit';
                editBtn.textContent = 'Edit';
                editBtn.addEventListener('click', () => openEditModal(student));

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn btn-danger';
                deleteBtn.textContent = 'Delete';
                deleteBtn.addEventListener('click', () => deleteStudent(student));

                actionsCell.appendChild(editBtn);
                actionsCell.appendChild(deleteBtn);

                row.appendChild(rollCell);
                row.appendChild(nameCell);
                row.appendChild(deptCell);
                row.appendChild(semCell);
                row.appendChild(createdCell);
                row.appendChild(actionsCell);

                tbody.appendChild(row);
            });
        })
        .catch((err) => {
            tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">${escapeHtml(err.message)}</td></tr>`;
        });
}

document.getElementById('studentSearch').addEventListener('input', () => {
    clearTimeout(studentSearchTimeout);
    studentSearchTimeout = setTimeout(loadStudents, 350);
});

async function deleteStudent(student) {
    if (!confirm(`Delete student "${student.name}" (${student.roll_number})? All their attendance records will also be removed.`)) {
        return;
    }

    try {
        await api(`/api/students/${student.id}`, { method: 'DELETE' });
        showToast('Student deleted successfully.', 'success');
        loadStudents();
        if (document.getElementById('dashboard').classList.contains('active')) loadDashboard();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

/* ---------- Student Modal ---------- */
const DEPARTMENTS = [
    { code: 'CS', name: 'Computer Science' },
    { code: 'SE', name: 'Software Engineering' },
    { code: 'ME', name: 'Mechanical Engineering' },
    { code: 'EE', name: 'Electrical Engineering' },
    { code: 'PHARMA', name: 'Pharmacy' },
    { code: 'DPT', name: 'Doctor of Physical Therapy' },
    { code: 'MBBS', name: 'Medicine & Surgery' }
];

function deptByCode(code) {
    return DEPARTMENTS.find((d) => d.code === code);
}

function deptByCodeFor(name) {
    return DEPARTMENTS.find((d) => d.name === name);
}

const modal = document.getElementById('modal');
const studentForm = document.getElementById('studentForm');
const fDept = document.getElementById('fDept');
const fRollPrefix = document.getElementById('fRollPrefix');
const fRoll = document.getElementById('fRoll');
let editingId = null;

DEPARTMENTS.forEach((d) => {
    const option = document.createElement('option');
    option.value = d.code;
    option.textContent = `${d.code} - ${d.name}`;
    fDept.appendChild(option);
});

fDept.addEventListener('change', () => {
    const dept = deptByCode(fDept.value);
    fRollPrefix.textContent = dept ? `${dept.code}-` : '';
    fRoll.focus();
});

function openModal() {
    modal.classList.remove('hidden');
}

function closeModal() {
    modal.classList.add('hidden');
    editingId = null;
    studentForm.reset();
    fRollPrefix.textContent = '';
}

document.getElementById('addStudentBtn').addEventListener('click', () => {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Add Student';
    studentForm.reset();
    fRollPrefix.textContent = '';
    openModal();
    fDept.focus();
});

function openEditModal(student) {
    editingId = student.id;
    document.getElementById('modalTitle').textContent = 'Edit Student';

    const dept = deptByCodeFor(student.department);
    if (dept) {
        fDept.value = dept.code;
        const prefix = `${dept.code}-`;
        fRollPrefix.textContent = prefix;
        let num = student.roll_number;
        if (num.startsWith(prefix)) {
            num = num.slice(prefix.length);
        } else if (num.startsWith(dept.code)) {
            num = num.slice(dept.code.length);
        }
        fRoll.value = num;
    } else {
        fDept.value = '';
        fRollPrefix.textContent = '';
        fRoll.value = student.roll_number;
    }

    document.getElementById('fName').value = student.name;
    document.getElementById('fSem').value = String(student.semester);
    openModal();
}

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalCancel').addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const dept = deptByCode(fDept.value);
    if (!dept) {
        showToast('Please select a department.', 'error');
        return;
    }

    const rollNumber = (fRollPrefix.textContent + fRoll.value.trim()).trim();

    const payload = {
        roll_number: rollNumber,
        name: document.getElementById('fName').value.trim(),
        department: dept.name,
        semester: document.getElementById('fSem').value.trim()
    };

    try {
        if (editingId) {
            const data = await api(`/api/students/${editingId}`, {
                method: 'PUT',
                body: payload
            });
            showToast(data.message, 'success');
        } else {
            const data = await api('/api/students', {
                method: 'POST',
                body: payload
            });
            showToast(data.message, 'success');
        }
        closeModal();
        loadStudents();
    } catch (err) {
        showToast(err.message, 'error');
    }
});

/* ---------- Mark Attendance ---------- */
const markForm = document.getElementById('markForm');
const markResult = document.getElementById('markResult');

markForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const rollNumber = document.getElementById('markRoll').value.trim();
    markResult.className = 'mark-result';
    markResult.innerHTML = '';

    if (!rollNumber) {
        markResult.className = 'mark-result show error';
        markResult.textContent = 'Please enter a roll number.';
        return;
    }

    try {
        const data = await api('/api/attendance', {
            method: 'POST',
            body: { roll_number: rollNumber }
        });

        markResult.className = 'mark-result show success';
        markResult.innerHTML =
            `<strong>${escapeHtml(data.student.name)}</strong> (${escapeHtml(data.student.roll_number)}) has been marked Present.
             <div class="result-details">Department: ${escapeHtml(data.student.department)} &middot; Semester: ${data.student.semester} &middot; Time: ${data.record.attendance_time}</div>`;

        document.getElementById('markRoll').value = '';
    } catch (err) {
        const type = err.message.toLowerCase().includes('not found') ? 'error' : 'warning';
        markResult.className = `mark-result show ${type}`;
        markResult.textContent = err.message;
    }
});

/* ---------- Attendance Records ---------- */
let recordsMode = 'today';

async function loadRecords(mode) {
    recordsMode = mode;
    document.getElementById('todayBtn').classList.toggle('active', mode === 'today');
    document.getElementById('allBtn').classList.toggle('active', mode === 'all');

    const tbody = document.getElementById('recordsBody');
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Loading...</td></tr>';

    try {
        let url = mode === 'today' ? '/api/attendance/today' : '/api/attendance';
        const date = document.getElementById('recordDate').value;
        const roll = document.getElementById('recordSearch').value.trim();

        if (mode === 'all') {
            const params = new URLSearchParams();
            if (date) params.set('date', date);
            if (roll) params.set('roll_number', roll);
            const qs = params.toString();
            if (qs) url += '?' + qs;
        }

        const records = await api(url);
        renderAttendanceRows(tbody, records, { showDate: true, showTime: true, showStatus: true, showActions: true });
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">${escapeHtml(err.message)}</td></tr>`;
    }
}

document.getElementById('todayBtn').addEventListener('click', () => loadRecords('today'));
document.getElementById('allBtn').addEventListener('click', () => loadRecords('all'));
document.getElementById('recordSearchBtn').addEventListener('click', () => loadRecords(recordsMode));

async function deleteAttendanceRecord(record) {
    if (!confirm(`Delete attendance record for ${record.name} on ${record.attendance_date}?`)) {
        return;
    }

    try {
        const data = await api(`/api/attendance/${record.id}`, { method: 'DELETE' });
        showToast(data.message, 'success');
        loadRecords(recordsMode);
        if (document.getElementById('dashboard').classList.contains('active')) loadDashboard();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

/* ---------- Table Rendering ---------- */
function renderAttendanceRows(tbody, records, opts = {}) {
    tbody.innerHTML = '';

    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-cell">No attendance records found.</td></tr>';
        return;
    }

    records.forEach((record) => {
        const row = document.createElement('tr');

        const rollCell = document.createElement('td');
        rollCell.innerHTML = `<span class="roll-badge">${escapeHtml(record.roll_number)}</span>`;

        const nameCell = document.createElement('td');
        nameCell.textContent = record.name;
        nameCell.style.fontWeight = '500';

        const deptCell = document.createElement('td');
        deptCell.textContent = record.department;

        row.appendChild(rollCell);
        row.appendChild(nameCell);
        row.appendChild(deptCell);

        if (opts.showDate) {
            const dateCell = document.createElement('td');
            dateCell.textContent = record.attendance_date;
            row.appendChild(dateCell);
        }

        if (opts.showTime) {
            const timeCell = document.createElement('td');
            timeCell.textContent = record.attendance_time;
            row.appendChild(timeCell);
        }

        if (opts.showStatus) {
            const statusCell = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = `status-badge status-${record.status.toLowerCase()}`;
            badge.textContent = record.status;
            statusCell.appendChild(badge);
            row.appendChild(statusCell);
        }

        if (opts.showActions) {
            const actionsCell = document.createElement('td');
            actionsCell.style.whiteSpace = 'nowrap';

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-danger';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => deleteAttendanceRecord(record));

            actionsCell.appendChild(deleteBtn);
            row.appendChild(actionsCell);
        }

        tbody.appendChild(row);
    });
}

/* ---------- Helpers ---------- */
function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/* ---------- Theme Toggle ---------- */
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme') || 'light';

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ---------- Init ---------- */
showSection('dashboard');
