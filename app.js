const express = require('express');
const path    = require('path');
const { init } = require('./database');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use((_, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

init().then(db => {
  // ── API routes (deben ir ANTES del fallback SPA) ──────────
  app.use('/api/auth',     require('./routes/auth')(db));
  app.use('/api/visitors', require('./routes/visitors')(db));

  // ── SPA fallback (al final, para todo lo que no sea /api) ─
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api'))
      res.status(404).json({ success: false, error: 'Endpoint no encontrado' });
    else
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  app.listen(PORT, () => {
    console.log(`\n🚀  http://localhost:${PORT}`);
    console.log(`👤  admin / Admin@CECyTE2026\n`);
  });
}).catch(err => { console.error('DB error:', err); process.exit(1); });
