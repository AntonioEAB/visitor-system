const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const SECRET = process.env.JWT_SECRET || 'cecyte_morelos_dev_2026';

// Middleware reutilizable exportado para usarlo en visitors.js
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ success: false, error: 'Token requerido' });
  try {
    req.user = jwt.verify(header.split(' ')[1], SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Sesión expirada o inválida' });
  }
}

module.exports = (db) => {
  const router = Router();

  // POST /api/auth/login
  router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, error: 'Usuario y contraseña requeridos' });

    const user = db.prepare('SELECT * FROM users WHERE username = ? AND active = 1').get(username);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      db.prepare(`INSERT INTO audit_log (id, action, details, ip_address) VALUES (?, 'LOGIN_FAILED', ?, ?)`)
        .run(uuidv4(), `Intento fallido: ${username}`, req.ip);
      return res.status(401).json({ success: false, error: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
      SECRET, { expiresIn: '8h' }
    );

    db.prepare(`INSERT INTO audit_log (id, user_id, action, ip_address) VALUES (?, ?, 'LOGIN_SUCCESS', ?)`)
      .run(uuidv4(), user.id, req.ip);

    res.json({ success: true, data: { token, user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role } } });
  });

  return router;
};

module.exports.authenticate = authenticate;
