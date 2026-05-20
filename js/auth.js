/* ============================================================
   auth.js — ConsumeWise ODS 12
   Manejo de registro, login y sesiones con localStorage
   ============================================================ */

/* ── Redirigir si ya está logueado ── */
(function () {
  const session = JSON.parse(localStorage.getItem('cw_session') || 'null');
  if (session && session.uid) window.location.replace('dashboard.html');
})();

/* ── Usuarios iniciales (demo) ── */
(function seedDemo() {
  const users = JSON.parse(localStorage.getItem('cw_users') || '[]');
  if (!users.find(u => u.email === 'demo@ods12.com')) {
    users.push({
      uid: 'demo-001',
      name: 'Usuario Demo',
      email: 'demo@ods12.com',
      password: hashPw('Demo1234'),
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('cw_users', JSON.stringify(users));
  }
})();

/* ── Utilidades ── */
function hashPw(pw) {
  // Hash simple para demo (en producción usar bcrypt/server-side)
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = Math.imul(31, h) + pw.charCodeAt(i) | 0;
  return 'cw_' + Math.abs(h).toString(36) + '_' + pw.length;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function setError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

function clearErrors(ids) {
  ids.forEach(id => setError(id, ''));
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.querySelector('.btn-text').hidden = loading;
  btn.querySelector('.btn-spinner').hidden = !loading;
}

function markInputError(inputId, hasError) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.classList.toggle('is-error', hasError);
}

/* ── Cambio de pestaña ── */
function switchTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
  document.getElementById('registerForm').classList.toggle('hidden', isLogin);
  document.getElementById('tabLogin').classList.toggle('active', isLogin);
  document.getElementById('tabRegister').classList.toggle('active', !isLogin);
  document.getElementById('tabIndicator').style.transform = isLogin ? 'translateX(0)' : 'translateX(100%)';
  clearErrors(['loginEmailErr','loginPasswordErr','loginGlobalErr','regNameErr','regEmailErr','regPasswordErr','regGlobalErr']);
}

/* ── Toggle contraseña visible ── */
function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  const isText = input.type === 'text';
  input.type = isText ? 'password' : 'text';
  btn.style.opacity = isText ? '1' : '.6';
}

/* ── Medidor de fortaleza ── */
document.getElementById('regPassword')?.addEventListener('input', function () {
  const pw = this.value;
  const fill = document.getElementById('pwFill');
  const label = document.getElementById('pwLabel');
  if (!fill) return;

  let score = 0;
  if (pw.length >= 8)  score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  const levels = [
    { pct: '0%',   color: '#EF4444', text: 'Escribe una contraseña' },
    { pct: '25%',  color: '#EF4444', text: 'Muy débil' },
    { pct: '50%',  color: '#F59E0B', text: 'Débil' },
    { pct: '75%',  color: '#3B82F6', text: 'Buena' },
    { pct: '100%', color: '#22C55E', text: 'Fuerte ✓' },
  ];
  const lvl = pw.length === 0 ? levels[0] : levels[score];
  fill.style.width = lvl.pct;
  fill.style.background = lvl.color;
  label.textContent = lvl.text;
  label.style.color = lvl.color;
});

/* ── LOGIN ── */
function handleLogin(e) {
  e.preventDefault();
  clearErrors(['loginEmailErr','loginPasswordErr','loginGlobalErr']);

  const email = document.getElementById('loginEmail').value.trim();
  const pw    = document.getElementById('loginPassword').value;
  let valid   = true;

  if (!email) {
    setError('loginEmailErr', 'El correo es obligatorio.');
    markInputError('loginEmail', true);
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('loginEmailErr', 'Ingresa un correo válido.');
    markInputError('loginEmail', true);
    valid = false;
  } else { markInputError('loginEmail', false); }

  if (!pw) {
    setError('loginPasswordErr', 'La contraseña es obligatoria.');
    markInputError('loginPassword', true);
    valid = false;
  } else { markInputError('loginPassword', false); }

  if (!valid) return;

  setLoading('loginBtn', true);

  setTimeout(() => {
    const users = JSON.parse(localStorage.getItem('cw_users') || '[]');
    const user  = users.find(u => u.email === email && u.password === hashPw(pw));

    if (!user) {
      setError('loginGlobalErr', 'Correo o contraseña incorrectos.');
      setLoading('loginBtn', false);
      return;
    }

    localStorage.setItem('cw_session', JSON.stringify({ uid: user.uid, name: user.name, email: user.email }));
    window.location.replace('dashboard.html');
  }, 800);
}

/* ── REGISTRO ── */
function handleRegister(e) {
  e.preventDefault();
  clearErrors(['regNameErr','regEmailErr','regPasswordErr','regGlobalErr']);

  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pw    = document.getElementById('regPassword').value;
  let valid   = true;

  if (!name || name.length < 2) {
    setError('regNameErr', 'El nombre debe tener al menos 2 caracteres.');
    markInputError('regName', true);
    valid = false;
  } else { markInputError('regName', false); }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('regEmailErr', 'Ingresa un correo válido.');
    markInputError('regEmail', true);
    valid = false;
  } else { markInputError('regEmail', false); }

  if (pw.length < 8) {
    setError('regPasswordErr', 'La contraseña debe tener al menos 8 caracteres.');
    markInputError('regPassword', true);
    valid = false;
  } else { markInputError('regPassword', false); }

  if (!valid) return;

  setLoading('registerBtn', true);

  setTimeout(() => {
    const users = JSON.parse(localStorage.getItem('cw_users') || '[]');

    if (users.find(u => u.email === email)) {
      setError('regGlobalErr', 'Ese correo ya está registrado. Inicia sesión.');
      setLoading('registerBtn', false);
      return;
    }

    const newUser = { uid: uid(), name, email, password: hashPw(pw), createdAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('cw_users', JSON.stringify(users));
    localStorage.setItem('cw_session', JSON.stringify({ uid: newUser.uid, name, email }));
    window.location.replace('dashboard.html');
  }, 900);
}
