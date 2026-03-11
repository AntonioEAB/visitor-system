// ── Boot ──────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const user  = localStorage.getItem('user');

  if (token && user) {
    showApp(JSON.parse(user));
    navigate('dashboard');
  } else {
    document.getElementById('login-page').style.display = 'flex';
    setTimeout(() => document.getElementById('login-username').focus(), 50);
  }

  document.getElementById('login-username').addEventListener('keydown', e => e.key==='Enter' && document.getElementById('login-password').focus());
  document.getElementById('login-password').addEventListener('keydown', e => e.key==='Enter' && doLogin());
});

// ── Router ────────────────────────────────────────────────────────────────────
function navigate(page, param) {
  // Active nav link
  document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
  const navMap = { 'dashboard':'dashboard', 'visitors':'visitors', 'new-visitor':'new-visitor', 'visitor-detail':'visitors' };
  const navEl = document.getElementById('nav-' + navMap[page]);
  if (navEl) navEl.classList.add('active');

  // Render page
  const el = document.getElementById('content');
  if (page === 'dashboard')      renderDashboard(el);
  if (page === 'visitors')       renderVisitorList(el);
  if (page === 'new-visitor')    renderVisitorForm(el);
  if (page === 'visitor-detail') renderVisitorDetail(el, param);

  closeSidebar();
  return false;
}

// ── Sidebar mobile ────────────────────────────────────────────────────────────
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); document.getElementById('sidebar-overlay').classList.toggle('show'); }
function closeSidebar()  { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-overlay').classList.remove('show'); }
