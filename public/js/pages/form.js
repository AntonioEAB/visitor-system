let _deviceCount = 0;

function renderVisitorForm(el) {
  _deviceCount = 0;
  el.innerHTML = `
    <button class="back-btn" onclick="navigate('visitors')">← Volver</button>
    <div class="page-header"><div><h1>➕ Nuevo Visitante</h1><p>Completa los datos para registrar el ingreso</p></div></div>
    <div id="form-error" class="alert alert-error" style="display:none"></div>

    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><h3><span class="step-num">1</span> Datos personales</h3></div>
      <div class="card-body">
        <div class="form-grid">
          ${inp('f-fname',   'Nombre *',                'Juan',                    false)}
          ${inp('f-lname',   'Apellido(s) *',           'García López',            false)}
          ${inp('f-email',   'Correo electrónico',      'correo@ejemplo.com',      false, 'email')}
          ${inp('f-phone',   'Teléfono',                '777 123 4567',            false, 'tel')}
          ${sel('f-idtype',  'Tipo de identificación *',['INE / IFE','Pasaporte','Licencia de conducir','Cédula profesional','Otro'],['INE','passport','license','cedula','other'])}
          ${inp('f-idnum',   'Número de ID *',          'GARL850101...',           true)}
          <div class="form-group col-span-2">${inp('f-company','Empresa / Institución','Opcional',false)}</div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div class="card-header"><h3><span class="step-num">2</span> Información de la visita</h3></div>
      <div class="card-body">
        <div class="form-grid">
          <div class="form-group col-span-2">
            ${sel('f-reason','Motivo de la visita *',
              ['Seleccionar...','Reunión de trabajo','Trámite administrativo','Entrega de documentos','Asistencia técnica','Entrevista','Servicio de mantenimiento','Otro'],
              ['','Reunión de trabajo','Trámite administrativo','Entrega de documentos','Asistencia técnica','Entrevista','Servicio de mantenimiento','Otro'])}
          </div>
          ${inp('f-host','Persona que visita *','Nombre completo')}
          ${sel('f-dept','Departamento / Área *',
            ['Seleccionar...','Dirección General','Dirección Académica','Dirección Administrativa','Coordinación de Transformación Digital','Recursos Humanos','Finanzas','Jurídico','Comunicación Social','Otro'],
            ['','Dirección General','Dirección Académica','Dirección Administrativa','Coordinación de Transformación Digital','Recursos Humanos','Finanzas','Jurídico','Comunicación Social','Otro'])}
          <div class="form-group col-span-2">
            <label class="form-label">Observaciones</label>
            <textarea id="f-notes" class="form-control" placeholder="Notas adicionales (opcional)"></textarea>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div class="card-header">
        <h3><span class="step-num">3</span> Dispositivos <span style="font-size:11px;color:var(--text3);font-weight:400">(VLAN Visitantes)</span></h3>
        <button class="btn btn-secondary btn-sm" onclick="addDevice()">➕ Agregar</button>
      </div>
      <div class="card-body"><div id="devices-list">
        <div class="empty" id="devices-empty"><div class="icon">💻</div><p>Sin dispositivos registrados</p></div>
      </div></div>
    </div>

    <div style="display:flex;gap:10px">
      <button class="btn btn-primary" id="submit-btn" onclick="submitVisitor()" style="padding:10px 28px">💾 Registrar visitante</button>
      <button class="btn btn-secondary" onclick="navigate('visitors')" style="padding:10px 20px">Cancelar</button>
    </div>
  `;

  // inject CSS for step numbers
  if (!document.getElementById('step-style')) {
    const s = document.createElement('style');
    s.id = 'step-style';
    s.textContent = `.step-num{background:var(--navy);border-radius:6px;padding:2px 8px;font-size:12px;margin-right:8px}`;
    document.head.appendChild(s);
  }
}

// ── Helpers de formulario ──────────────────────────────────────────────────────
function inp(id, label, placeholder, mono = false, type = 'text') {
  return `<div class="form-group">
    <label class="form-label">${label}</label>
    <input id="${id}" class="form-control${mono?' font-mono':''}" type="${type}" placeholder="${placeholder}" />
  </div>`;
}

function sel(id, label, labels, values) {
  return `<div class="form-group">
    <label class="form-label">${label}</label>
    <select id="${id}" class="form-control">
      ${labels.map((l,i) => `<option value="${values[i]}">${l}</option>`).join('')}
    </select>
  </div>`;
}

// ── Devices ────────────────────────────────────────────────────────────────────
function addDevice() {
  const i = _deviceCount++;
  document.getElementById('devices-empty')?.remove();

  const div = document.createElement('div');
  div.className = 'device-card';
  div.id = `device-${i}`;
  div.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <span style="font-size:12px;font-weight:600;color:var(--text2);text-transform:uppercase">Dispositivo ${i+1}</span>
      <button class="btn btn-sm btn-danger" onclick="removeDevice(${i})">🗑</button>
    </div>
    <div class="form-grid col3">
      ${sel(`dev-type-${i}`,'Tipo *',['Laptop','Teléfono','Tablet','Otro'],['laptop','phone','tablet','other'])}
      ${inp(`dev-brand-${i}`,'Marca','Dell, Apple, HP...')}
      <div class="form-group">
        <label class="form-label">Dirección MAC *</label>
        <input class="form-control font-mono" id="dev-mac-${i}" placeholder="AA:BB:CC:DD:EE:FF" maxlength="17" oninput="formatMac(this)" />
      </div>
    </div>
  `;
  document.getElementById('devices-list').appendChild(div);
}

function removeDevice(i) {
  document.getElementById(`device-${i}`)?.remove();
  if (!document.querySelector('.device-card')) {
    const empty = document.createElement('div');
    empty.id = 'devices-empty';
    empty.className = 'empty';
    empty.innerHTML = '<div class="icon">💻</div><p>Sin dispositivos registrados</p>';
    document.getElementById('devices-list').appendChild(empty);
  }
}

function getDevices() {
  return [...document.querySelectorAll('.device-card')].map(card => {
    const i = card.id.split('-')[1];
    return {
      device_type: document.getElementById(`dev-type-${i}`)?.value,
      brand:       document.getElementById(`dev-brand-${i}`)?.value.trim(),
      mac_address: document.getElementById(`dev-mac-${i}`)?.value.trim(),
    };
  }).filter(d => d.mac_address);
}

// ── Submit ─────────────────────────────────────────────────────────────────────
async function submitVisitor() {
  const errEl = document.getElementById('form-error');
  errEl.style.display = 'none';
  const btn = document.getElementById('submit-btn');

  const payload = {
    first_name:      document.getElementById('f-fname').value.trim(),
    last_name:       document.getElementById('f-lname').value.trim(),
    email:           document.getElementById('f-email').value.trim(),
    phone:           document.getElementById('f-phone').value.trim(),
    id_type:         document.getElementById('f-idtype').value,
    id_number:       document.getElementById('f-idnum').value.trim(),
    company:         document.getElementById('f-company').value.trim(),
    visit_reason:    document.getElementById('f-reason').value,
    host_name:       document.getElementById('f-host').value.trim(),
    host_department: document.getElementById('f-dept').value,
    notes:           document.getElementById('f-notes').value.trim(),
    devices:         getDevices(),
  };

  const missing = ['first_name','last_name','id_number','visit_reason','host_name','host_department']
    .find(k => !payload[k]);
  if (missing) {
    errEl.textContent = `Campo requerido: ${missing.replace(/_/g,' ')}`;
    errEl.style.display = 'flex';
    window.scrollTo({ top:0, behavior:'smooth' });
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Registrando...';
  try {
    await api('POST', '/api/visitors', payload);
    toast('Visitante registrado ✅');
    navigate('visitors');
  } catch(e) {
    errEl.textContent = e.message;
    errEl.style.display = 'flex';
    window.scrollTo({ top:0, behavior:'smooth' });
  } finally {
    btn.disabled = false;
    btn.innerHTML = '💾 Registrar visitante';
  }
}
