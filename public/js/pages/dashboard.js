async function renderDashboard(el) {
  const user = JSON.parse(localStorage.getItem('user'));
  const now  = new Date().toLocaleDateString('es-MX', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  el.innerHTML = `
    <div class="page-header">
      <div><h1>Bienvenido, ${user.full_name.split(' ')[0]} 👋</h1><p>${now.charAt(0).toUpperCase()+now.slice(1)}</p></div>
    </div>
    <div class="stats-grid" id="stats-grid">
      ${[...Array(4)].map(() => `<div class="stat-card"><div class="stat-icon" style="background:var(--bg3)">⏳</div><div class="stat-value" style="color:var(--text2)">—</div><div class="stat-label">Cargando...</div></div>`).join('')}
    </div>
    <div style="display:grid;grid-template-columns:1fr 300px;gap:16px;align-items:start">
      <div class="card">
        <div class="card-header">
          <h3><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--success);animation:pulse 1.5s infinite;margin-right:6px"></span>Visitantes Activos</h3>
          <a href="#" onclick="navigate('visitors')" style="font-size:12px">Ver todos →</a>
        </div>
        <div id="active-body" class="card-body"><div class="empty"><div class="icon">⏳</div><p>Cargando...</p></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="card">
          <div class="card-header"><h3>⚡ Acciones rápidas</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:8px">
            <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="navigate('new-visitor')">➕ Registrar visitante</button>
            <button class="btn btn-secondary" style="width:100%;justify-content:center" onclick="navigate('visitors')">👥 Ver todos</button>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3>🔒 Estado del sistema</h3></div>
          <div class="card-body">
            ${[['API Backend','online'],['Base de datos','online'],['VLAN Visitantes','online']].map(([l]) => `
              <div style="display:flex;justify-content:space-between;padding:5px 0">
                <span style="color:var(--text2);font-size:13px">${l}</span>
                <span style="display:flex;align-items:center;gap:5px;font-size:12px;color:var(--success)">
                  <span style="width:6px;height:6px;border-radius:50%;background:var(--success)"></span>online
                </span>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  try {
    const [sRes, vRes] = await Promise.all([
      api('GET', '/api/visitors/stats'),
      api('GET', '/api/visitors?status=active&limit=8'),
    ]);

    const s = sRes.data;
    const statCards = [
      { icon:'👥', value:s.today,           label:'Visitantes hoy',   color:'#60a5fa', bg:'rgba(96,165,250,.12)' },
      { icon:'✅', value:s.active,          label:'En instalaciones', color:'#86efac', bg:'rgba(34,197,94,.12)'  },
      { icon:'📅', value:s.thisWeek,        label:'Esta semana',      color:'#a78bfa', bg:'rgba(167,139,250,.12)'},
      { icon:'💻', value:s.devicesThisWeek, label:'Dispositivos 7d',  color:'#fbbf24', bg:'rgba(251,191,36,.12)' },
    ];
    document.getElementById('stats-grid').innerHTML = statCards.map(c => `
      <div class="stat-card">
        <div class="stat-icon" style="background:${c.bg}">${c.icon}</div>
        <div class="stat-value" style="color:${c.color}">${c.value}</div>
        <div class="stat-label">${c.label}</div>
      </div>`).join('');

    const visitors = vRes.data.visitors;
    document.getElementById('active-body').innerHTML = !visitors.length
      ? '<div class="empty"><div class="icon">🏖️</div><p>Sin visitantes activos</p></div>'
      : `<div class="table-wrap"><table>
          <thead><tr><th>Visitante</th><th>Área</th><th>MAC</th><th>Entrada</th><th></th></tr></thead>
          <tbody>${visitors.map(v => `
            <tr>
              <td><div style="display:flex;align-items:center;gap:10px">${avatar(v.first_name,v.last_name)}
                <div><div style="font-weight:600">${v.first_name} ${v.last_name}</div>
                <div style="font-size:12px;color:var(--text2)">${v.visit_reason}</div></div></div></td>
              <td style="font-size:12px;color:var(--text2)">${v.host_department}</td>
              <td>${v.devices?.[0] ? `<span class="font-mono" style="font-size:11px;color:var(--accent)">${v.devices[0].mac_address}</span>` : '—'}</td>
              <td style="font-size:12px;color:var(--text2)">${fmtTime(v.entry_time)}</td>
              <td><button class="btn btn-sm btn-secondary" onclick="navigate('visitor-detail','${v.id}')">Ver</button></td>
            </tr>`).join('')}
          </tbody></table></div>`;
  } catch(e) { toast(e.message, 'error'); }
}
