// ── Auth ───────────────────────────────────────────────────────────────────────
async function doLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');
  const btn      = document.getElementById('login-btn');

  errEl.style.display = 'none';
  if (!username || !password) {
    errEl.textContent = 'Usuario y contraseña son requeridos.';
    errEl.style.display = 'flex';
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Verificando...';

  try {
    const res = await api('POST', '/api/auth/login', { username, password });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user',  JSON.stringify(res.data.user));
    showApp(res.data.user);
    navigate('dashboard');
    toast(`Bienvenido, ${res.data.user.full_name.split(' ')[0]} 👋`);
  } catch (e) {
    errEl.textContent = e.message || 'Credenciales incorrectas';
    errEl.style.display = 'flex';
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Iniciar Sesión';
  }
}

function logout() {
  localStorage.clear();
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-page').style.display = 'flex';
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  setTimeout(() => document.getElementById('login-username').focus(), 50);
}

function doLogout() {
  logout();
  toast('Sesión cerrada');
}

function togglePw() {
  const inp = document.getElementById('login-password');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function showApp(user) {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  document.getElementById('sb-name').textContent  = user.full_name;
  document.getElementById('sb-role').textContent  = user.role === 'admin' ? 'Administrador' : 'Recepcionista';
  document.getElementById('sb-avatar').textContent = user.full_name.charAt(0).toUpperCase();
}
