// assets/login.js
// Simple login flow that stores minimal user info in localStorage and redirects by role.
// Works with the AuthController endpoints: POST /api/auth/login and POST /api/auth/register

function showError(msg){
  const e = document.getElementById('loginError');
  if(!e) return alert(msg);
  e.style.display = 'block';
  e.innerText = msg;
}

function clearError(){
  const e = document.getElementById('loginError');
  if(!e) return;
  e.style.display = 'none';
  e.innerText = '';
}

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btnLogin');
  const reg = document.getElementById('btnRegister');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');

  // Press Enter to submit form
  [usernameInput, passwordInput].forEach(el => {
    if (!el) return;
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') btn.click();
    });
  });

  btn.addEventListener('click', async () => {
    clearError();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    if (!username || !password) { showError('Enter username and password'); return; }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ username, password })
      });

      const text = await res.text();
      let payload;
      try { payload = JSON.parse(text); } catch(e) { payload = text; }

      if (!res.ok) {
        showError(typeof payload === 'string' ? payload : JSON.stringify(payload));
        return;
      }

      // payload should be { id, username, role }
      localStorage.setItem('foodie_user', JSON.stringify(payload));

      // redirect based on role
      if (payload.role && payload.role.toUpperCase() === 'ADMIN') {
        // ensure admin left-rail shows
        try { document.body.classList.add('side-visible'); } catch(e){ }
        window.location.href = '/admin.html';
      } else {
        // hide admin menu for normal users
        try { document.body.classList.add('side-hidden'); } catch(e){ }
        window.location.href = '/';
      }

    } catch (err) {
      console.error(err);
      showError('Unexpected error: ' + err);
    }
  });

  reg.addEventListener('click', async () => {
    clearError();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    if (!username || !password) { showError('Enter username & password to register'); return; }

    try {
      const res = await fetch('/api/auth/register?role=USER', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ username, password })
      });
      const txt = await res.text();
      if (!res.ok) { showError(txt); return; }
      // Auto login after register
      btn.click();
    } catch (err) {
      console.error(err);
      showError('Register failed: ' + err);
    }
  });

  // If already logged in, redirect to appropriate page immediately
  try {
    const existing = localStorage.getItem('foodie_user');
    if (existing) {
      const me = JSON.parse(existing);
      if (me && me.role && me.role.toUpperCase() === 'ADMIN') {
        window.location.href = '/admin.html';
      } else {
        window.location.href = '/';
      }
    }
  } catch(e){}
});
