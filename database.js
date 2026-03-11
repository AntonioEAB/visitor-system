const path = require('path');
const fs   = require('fs');

const DB_PATH = path.join(__dirname, 'data', 'visitors.db');
if (!fs.existsSync(path.dirname(DB_PATH)))
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

async function init() {
  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  const sqlDb = fs.existsSync(DB_PATH)
    ? new SQL.Database(fs.readFileSync(DB_PATH))
    : new SQL.Database();

  function save() {
    fs.writeFileSync(DB_PATH, Buffer.from(sqlDb.export()));
  }

  // Convierte args de llamada a array plano de parámetros
  function toParams(args) {
    if (!args.length) return [];
    // Si es un solo objeto plano (named params), toma sus valores
    if (args.length === 1 && args[0] !== null && typeof args[0] === 'object' && !Array.isArray(args[0]))
      return Object.values(args[0]);
    return args.flat();
  }

  // Ejecuta SELECT con prepare+bind+step → array de objetos
  function execSelect(sql, params) {
    const stmt = sqlDb.prepare(sql);
    if (params.length) stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  const db = {
    // DDL sin parámetros (CREATE TABLE, etc.)
    exec(sql) {
      sqlDb.run(sql);
      save();
    },

    prepare(sql) {
      return {
        // INSERT / UPDATE / DELETE
        run(...args) {
          const stmt = sqlDb.prepare(sql);
          stmt.bind(toParams(args));
          stmt.step();
          stmt.free();
          save();
          return this;
        },
        // SELECT una fila
        get(...args) {
          const rows = execSelect(sql, toParams(args));
          return rows[0];
        },
        // SELECT todas las filas
        all(...args) {
          return execSelect(sql, toParams(args));
        },
      };
    },

    // Transacción atómica
    transaction(fn) {
      return function () {
        sqlDb.run('BEGIN');
        try   { fn(); sqlDb.run('COMMIT'); save(); }
        catch (e) { sqlDb.run('ROLLBACK'); throw e; }
      };
    },

    pragma() {}, // no-op para compatibilidad
  };

  // ── Schema ─────────────────────────────────────────────────
  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL, full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'receptionist', active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS visitors (
      id TEXT PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL,
      email TEXT, phone TEXT, id_type TEXT NOT NULL, id_number TEXT NOT NULL,
      company TEXT, visit_reason TEXT NOT NULL, host_name TEXT NOT NULL,
      host_department TEXT NOT NULL, entry_time TEXT NOT NULL DEFAULT (datetime('now')),
      exit_time TEXT, status TEXT NOT NULL DEFAULT 'active',
      registered_by TEXT NOT NULL, notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY, visitor_id TEXT NOT NULL, device_type TEXT NOT NULL,
      brand TEXT, mac_address TEXT NOT NULL,
      registered_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY, user_id TEXT, action TEXT NOT NULL,
      details TEXT, ip_address TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  save();

  return db;
}

module.exports = { init };
