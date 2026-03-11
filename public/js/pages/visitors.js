// ── Lista de visitantes ────────────────────────────────────────────────────────
function renderVisitorList(el) {
  el.innerHTML = `
    <div class="page-header">
      <div><h1>👥 Visitantes</h1><p id="visitors-count">Cargando...</p></div>
      <button class="btn btn-primary" onclick="navigate('new-visitor')">➕ Nuevo visitante</button>
    </div>
    <div class="filter-bar">
      <div class="search-wrap">
        <span class="search-icon">🔍</span>
        <input id="search-input" class="form-control" placeholder="Buscar nombre, ID, empresa..." oninput="debouncedSearch()" />
      </div>
      <select id="status-filter" class="form-control" style="max-width:180px" onchange="loadVisitors()">
        <option value="">Todos los estados</option>
        <option value="active">Activos</option>
        <option value="completed">Completados</option>
        <option value="cancelled">Cancelados</option>
      </select>
      <button class="btn btn-secondary btn-sm" onclick="loadVisitors()">↺</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Visitante</th><th>Motivo / Área</th><th>Dispositivos</th><th>Estado</th><th>Entrada</th><th></th></tr></thead>
          <tbody id="visitors-tbody"><tr><td colspan="6"><div class="empty"><div class="icon">⏳</div><p>Cargando...</p></div></td></tr></tbody>
        </table>
      </div>
    </div>
  `;
  loadVisitors();
}

let _searchTimer;
function debouncedSearch() {
  clearTimeout(_searchTimer);
  _searchTimer = setTimeout(loadVisitors, 300);
}

async function loadVisitors() {
  const search = document.getElementById('search-input')?.value.trim() || '';
  const status = document.getElementById('status-filter')?.value || '';
  const tbody  = document.getElementById('visitors-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6"><div class="empty"><div class="icon">⏳</div><p>Cargando...</p></div></td></tr>';

  try {
    let url = '/api/visitors?limit=100';
    if (search) url += '&search=' + encodeURIComponent(search);
    if (status) url += '&status=' + status;

    const { data } = await api('GET', url);
    document.getElementById('visitors-count').textContent = `${data.pagination.total} registros en total`;

    if (!data.visitors.length) {
      tbody.innerHTML = '<tr><td colspan="6"><div class="empty"><div class="icon">🔍</div><p>Sin resultados</p></div></td></tr>';
      return;
    }

    tbody.innerHTML = data.visitors.map(v => `
      <tr>
        <td><div style="display:flex;align-items:center;gap:10px">${avatar(v.first_name,v.last_name)}
          <div><div style="font-weight:600">${v.first_name} ${v.last_name}</div>
          <div style="font-size:12px;color:var(--text2)">${v.company || v.id_type+': '+v.id_number}</div></div></div></td>
        <td><div style="font-size:13px">${v.visit_reason}</div><div style="font-size:11px;color:var(--text2)">${v.host_department}</div></td>
        <td>${v.devices?.[0]
          ? `<span class="font-mono" style="font-size:11px;color:var(--accent)">${v.devices[0].mac_address}${v.devices.length>1?` <span style="color:var(--text3)">+${v.devices.length-1}</span>`:''}</span>`
          : '<span style="color:var(--text3)">—</span>'}</td>
        <td>${badge(v.status)}</td>
        <td style="font-size:12px;color:var(--text2);white-space:nowrap">${fmtDate(v.entry_time)}</td>
        <td><div style="display:flex;gap:6px">
          ${v.status==='active' ? `<button class="btn btn-sm btn-success" onclick="checkout('${v.id}')">✔ Salida</button>` : ''}
          <button class="btn btn-sm btn-secondary" onclick="navigate('visitor-detail','${v.id}')">Ver</button>
        </div></td>
      </tr>`).join('');
  } catch(e) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty"><div class="icon">❌</div><p>${e.message}</p></div></td></tr>`;
  }
}

async function checkout(id) {
  try { await api('PATCH', `/api/visitors/${id}/checkout`); toast('Salida registrada ✅'); loadVisitors(); }
  catch(e) { toast(e.message, 'error'); }
}

// ── Detalle de visitante ───────────────────────────────────────────────────────
async function renderVisitorDetail(el, id) {
  el.innerHTML = `<button class="back-btn" onclick="navigate('visitors')">← Volver</button>
    <div class="empty"><div class="icon">⏳</div><p>Cargando...</p></div>`;
  try {
    const { data: v } = await api('GET', `/api/visitors/${id}`);
    el.innerHTML = `
      <button class="back-btn" onclick="navigate('visitors')">← Volver a Visitantes</button>
      <div class="page-header">
        <div style="display:flex;align-items:center;gap:16px">
          ${avatar(v.first_name, v.last_name, 52)}
          <div><h1>${v.first_name} ${v.last_name}</h1><p>${v.company || v.visit_reason}</p></div>
        </div>
        ${v.status==='active'
          ? `<button class="btn btn-success" onclick="checkoutDetail('${v.id}')">✔ Registrar salida</button>`
          : badge(v.status)}
      </div>
      <div style="display:grid;grid-template-columns:1fr 280px;gap:16px;align-items:start">
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="card">
            <div class="card-header"><h3>👤 Datos personales</h3></div>
            <div class="card-body"><div class="detail-grid">
              ${field('Nombre completo', `${v.first_name} ${v.last_name}`)}
              ${field('Identificación', `${v.id_type}: ${v.id_number}`, true)}
              ${field('Correo', v.email)}
              ${field('Teléfono', v.phone)}
              ${field('Empresa', v.company)}
            </div></div>
          </div>
          <div class="card">
            <div class="card-header"><h3>🏢 Visita</h3></div>
            <div class="card-body"><div class="detail-grid">
              ${field('Motivo', v.visit_reason)}
              ${field('Visita a', v.host_name)}
              ${field('Área', v.host_department)}
              ${field('Registrado por', v.registered_by_name)}
              ${v.notes ? field('Notas', v.notes) : ''}
            </div></div>
          </div>
          ${v.devices?.length ? `
          <div class="card">
            <div class="card-header"><h3>💻 Dispositivos</h3></div>
            <div class="card-body">
              ${v.devices.map(d => `
                <div style="display:flex;align-items:center;gap:12px;padding:10px;background:var(--bg3);border:1px solid var(--border);border-radius:8px;margin-bottom:8px">
                  <span style="font-size:22px">${d.device_type==='phone'?'📱':d.device_type==='tablet'?'📲':'💻'}</span>
                  <div style="flex:1">
                    <div style="font-weight:600;text-transform:capitalize">${d.device_type}${d.brand?' · '+d.brand:''}</div>
                    <div class="font-mono" style="font-size:12px;color:var(--accent)">📡 ${d.mac_address}</div>
                  </div>
                  <div style="font-size:11px;color:var(--text3)">${fmtDate(d.registered_at)}</div>
                </div>`).join('')}
            </div>
          </div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="card">
            <div class="card-header"><h3>⏰ Tiempo</h3></div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:12px">
              ${field('Entrada', fmtDate(v.entry_time))}
              ${field('Salida',  fmtDate(v.exit_time))}
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h3>Estado</h3></div>
            <div class="card-body">${badge(v.status)}</div>
          </div>
        </div>
      </div>`;
  } catch(e) {
    el.innerHTML = `<button class="back-btn" onclick="navigate('visitors')">← Volver</button>
      <div class="alert alert-error">${e.message}</div>`;
  }
}

function field(label, value, mono = false) {
  return `<div class="detail-field">
    <label>${label}</label>
    <p ${mono?'class="font-mono"':''}>${value || '—'}</p>
  </div>`;
}

async function checkoutDetail(id) {
  try { await api('PATCH', `/api/visitors/${id}/checkout`); toast('Salida registrada ✅'); navigate('visitor-detail', id); }
  catch(e) { toast(e.message, 'error'); }
}
