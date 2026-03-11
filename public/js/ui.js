// ── Toast ──────────────────────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = (type === 'success' ? '✅' : '❌') + ' ' + msg;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ── Formatters ─────────────────────────────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

function fmtTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('es-MX', { hour:'2-digit', minute:'2-digit' });
}

function badge(status) {
  const map = { active: ['active','Activo'], completed: ['completed','Completado'], cancelled: ['cancelled','Cancelado'] };
  const [cls, label] = map[status] || ['completed', status];
  return `<span class="badge badge-${cls}">${label}</span>`;
}

function initials(fn = '', ln = '') {
  return (fn.charAt(0) + ln.charAt(0)).toUpperCase();
}

function avatar(fn, ln, size = 32) {
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${size*0.4}px;background:var(--navy)">${initials(fn, ln)}</div>`;
}

// ── MAC formatter ──────────────────────────────────────────────────────────────
function formatMac(input) {
  const raw = input.value.replace(/[^0-9A-Fa-f]/g, '').substring(0, 12);
  input.value = raw.match(/.{1,2}/g)?.join(':') || raw;
}
