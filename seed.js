const bcrypt  = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { init } = require('./database');

async function seed() {
  console.log('\n🌱  Iniciando seed...\n');
  const db = await init();

  // ── Evitar duplicados ──────────────────────────────────────
  const existe = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  if (existe) {
    console.log('⚠️  El seed ya fue ejecutado anteriormente. Omitiendo.\n');
    process.exit(0);
  }

  // ── Usuarios del sistema ───────────────────────────────────
  const adminId     = uuidv4();
  const recepcionId = uuidv4();

  db.prepare(`
    INSERT INTO users (id, username, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(adminId, 'admin', await bcrypt.hash('Admin@CECyTE2026', 12), 'Administrador del Sistema', 'admin');

  db.prepare(`
    INSERT INTO users (id, username, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(recepcionId, 'recepcion', await bcrypt.hash('Recepcion@2026', 12), 'Personal de Recepción', 'receptionist');

  // ── Visitante de ejemplo ───────────────────────────────────
  const visitorId = uuidv4();
  const deviceId  = uuidv4();

  db.prepare(`
    INSERT INTO visitors (
      id, first_name, last_name, email, phone,
      id_type, id_number, company,
      visit_reason, host_name, host_department,
      status, registered_by, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    visitorId,
    'María', 'González Pérez',
    'maria.gonzalez@example.com', '777 555 1234',
    'INE', 'GOPM850312MGRXXX01',
    'Consultora Independiente',
    'Reunión de trabajo',
    'Lic. Roberto Mendoza',
    'Coordinación de Transformación Digital',
    'active',
    adminId,
    'Visita de ejemplo generada por seed'
  );

  db.prepare(`
    INSERT INTO devices (id, visitor_id, device_type, brand, mac_address)
    VALUES (?, ?, ?, ?, ?)
  `).run(deviceId, visitorId, 'laptop', 'Dell', 'AA:BB:CC:DD:EE:FF');

  // ── Resumen ────────────────────────────────────────────────
  console.log('✅  Usuarios creados:');
  console.log('    👤  admin      →  Admin@CECyTE2026   (administrador)');
  console.log('    👤  recepcion  →  Recepcion@2026     (recepcionista)');
  console.log('\n✅  Visitante de ejemplo creado:');
  console.log('    🧑  María González Pérez');
  console.log('    💻  Laptop Dell  |  MAC: AA:BB:CC:DD:EE:FF');
  console.log('\n🚀  Ahora corre: node app.js\n');
  process.exit(0);
}

seed().catch(console.error);
