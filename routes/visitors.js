const { Router } = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticate } = require('./auth');

const MAC_REGEX = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;

module.exports = (db) => {
  const router = Router();
  router.use(authenticate); // todas las rutas requieren JWT

  // GET /api/visitors/stats
  router.get('/stats', (_, res) => {
    res.json({ success: true, data: {
      today:           db.prepare(`SELECT COUNT(*) c FROM visitors WHERE date(entry_time)=date('now')`).get().c,
      active:          db.prepare(`SELECT COUNT(*) c FROM visitors WHERE status='active'`).get().c,
      thisWeek:        db.prepare(`SELECT COUNT(*) c FROM visitors WHERE entry_time>=date('now','-7 days')`).get().c,
      devicesThisWeek: db.prepare(`SELECT COUNT(*) c FROM devices WHERE registered_at>=date('now','-7 days')`).get().c,
    }});
  });

  // GET /api/visitors
  router.get('/', (req, res) => {
    const { status, search, limit = 100, page = 1 } = req.query;
    let q = `SELECT v.*, u.full_name registered_by_name
             FROM visitors v LEFT JOIN users u ON v.registered_by=u.id WHERE 1=1`;
    const params = [];

    if (status) { q += ' AND v.status=?';   params.push(status); }
    if (search) {
      q += ' AND (v.first_name LIKE ? OR v.last_name LIKE ? OR v.id_number LIKE ? OR v.company LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }
    q += ' ORDER BY v.entry_time DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), (Number(page) - 1) * Number(limit));

    const visitors = db.prepare(q).all(...params)
      .map(v => ({ ...v, devices: db.prepare('SELECT * FROM devices WHERE visitor_id=?').all(v.id) }));

    const total = db.prepare('SELECT COUNT(*) c FROM visitors').get().c;
    res.json({ success: true, data: { visitors, pagination: { total } } });
  });

  // GET /api/visitors/:id
  router.get('/:id', (req, res) => {
    const v = db.prepare(`SELECT v.*, u.full_name registered_by_name
                          FROM visitors v LEFT JOIN users u ON v.registered_by=u.id
                          WHERE v.id=?`).get(req.params.id);
    if (!v) return res.status(404).json({ success: false, error: 'Visitante no encontrado' });
    res.json({ success: true, data: { ...v, devices: db.prepare('SELECT * FROM devices WHERE visitor_id=?').all(v.id) } });
  });

  // POST /api/visitors
  router.post('/', (req, res) => {
    const { first_name, last_name, id_type, id_number, visit_reason,
            host_name, host_department, email, phone, company, notes, devices = [] } = req.body;

    if (!first_name || !last_name || !id_type || !id_number || !visit_reason || !host_name || !host_department)
      return res.status(400).json({ success: false, error: 'Faltan campos requeridos' });

    for (const d of devices)
      if (!MAC_REGEX.test(d.mac_address))
        return res.status(400).json({ success: false, error: `MAC inválida: ${d.mac_address}` });

    const id = uuidv4();
    db.transaction(() => {
      db.prepare(`INSERT INTO visitors
        (id,first_name,last_name,email,phone,id_type,id_number,company,
         visit_reason,host_name,host_department,registered_by,notes)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(id, first_name, last_name, email||null, phone||null, id_type, id_number,
             company||null, visit_reason, host_name, host_department, req.user.id, notes||null);

      for (const d of devices)
        db.prepare(`INSERT INTO devices (id,visitor_id,device_type,brand,mac_address) VALUES (?,?,?,?,?)`)
          .run(uuidv4(), id, d.device_type, d.brand||null, d.mac_address.toUpperCase());
    })();

    const visitor = db.prepare('SELECT * FROM visitors WHERE id=?').get(id);
    const devs    = db.prepare('SELECT * FROM devices WHERE visitor_id=?').all(id);
    res.status(201).json({ success: true, data: { ...visitor, devices: devs }, message: 'Visitante registrado' });
  });

  // PATCH /api/visitors/:id/checkout
  router.patch('/:id/checkout', (req, res) => {
    const v = db.prepare('SELECT * FROM visitors WHERE id=?').get(req.params.id);
    if (!v)                   return res.status(404).json({ success: false, error: 'No encontrado' });
    if (v.status !== 'active') return res.status(400).json({ success: false, error: 'Ya no está activo' });
    db.prepare(`UPDATE visitors SET exit_time=datetime('now'), status='completed' WHERE id=?`).run(req.params.id);
    res.json({ success: true, message: 'Salida registrada' });
  });

  return router;
};
