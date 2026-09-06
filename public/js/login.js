const loginForm = document.getElementById('loginForm');
const messageEl = document.getElementById('message');
const loginBtn = document.getElementById('loginBtn');

if (localStorage.getItem('token')) {
    window.location.href = '/index.html';
}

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

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    messageEl.textContent = '';

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (!username || !password) {
        messageEl.textContent = 'Please enter username and password.';
        return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing in...';

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || 'Login failed.');
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('admin', JSON.stringify(data.admin));
        window.location.href = '/index.html';
    } catch (err) {
        messageEl.textContent = err.message;
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In';
    }
});
