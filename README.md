# 🏛️ Sistema de Gestión de Visitantes — CECyTE Morelos

Prototipo funcional para el registro de visitantes en Oficinas Centrales.
Desarrollado como ejercicio técnico para la Coordinación de Transformación Digital.

---

## ⚡ Inicio rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Crear usuarios y visitante de ejemplo en la base de datos
node seed.js

# 3. Levantar el servidor
node app.js
```

Abrir en el navegador: **http://localhost:3000**

---

## 🔑 Credenciales de acceso

| Usuario     | Contraseña         | Rol            |
|-------------|--------------------|----------------|
| `admin`     | `Admin@CECyTE2026` | Administrador  |
| `recepcion` | `Recepcion@2026`   | Recepcionista  |

El seed también crea un **visitante de ejemplo** (María González Pérez) con
un dispositivo registrado, para que el dashboard no aparezca vacío al arrancar.

---

## 📁 Estructura del proyecto

```
visitor-vanilla/
│
├── app.js          → Servidor Express + todas las rutas API
├── database.js     → Conexión SQLite y schema de tablas
├── seed.js         → Crea usuarios y datos de ejemplo
├── package.json    → Dependencias del proyecto
│
└── public/         → Frontend (HTML + CSS + JS puro)
    ├── index.html  → Shell principal de la SPA
    ├── css/
    │   └── app.css → Todos los estilos
    └── js/
        └── app.js  → Toda la lógica del frontend
```

> La base de datos se guarda automáticamente en `data/visitors.db`
> al primer arranque. No necesitas crearla manualmente.

---

## 🔌 Endpoints de la API

Todos los endpoints (excepto login) requieren header:
`Authorization: Bearer <token>`

| Método  | Endpoint                        | Descripción                  |
|---------|---------------------------------|------------------------------|
| `POST`  | `/api/auth/login`               | Iniciar sesión, devuelve JWT |
| `GET`   | `/api/visitors`                 | Listar visitantes            |
| `GET`   | `/api/visitors/stats`           | Estadísticas del día         |
| `GET`   | `/api/visitors/:id`             | Detalle de un visitante      |
| `POST`  | `/api/visitors`                 | Registrar nuevo visitante    |
| `PATCH` | `/api/visitors/:id/checkout`    | Registrar salida             |

---

## 🗄️ Base de datos (SQLite)

```
users       → Personal con acceso al sistema
visitors    → Registro de cada visita
devices     → Dispositivos por visita (con dirección MAC)
audit_log   → Bitácora de logins y eventos críticos
```

---

## 🔐 Seguridad implementada

- **Contraseñas** cifradas con `bcrypt` (12 rondas de salt)
- **Sesiones** gestionadas con JWT firmado, expiran en 8 horas
- **Roles** admin y recepcionista (RBAC básico)
- **Validación** de formato de dirección MAC antes de guardar
- **Headers** de seguridad en todas las respuestas HTTP
- **Auditoría** de inicios de sesión exitosos y fallidos con IP

---

## 🌐 Propuesta de segmentación de red (VLAN)

Los dispositivos registrados se conectan a una VLAN exclusiva para visitantes,
separada físicamente del tráfico administrativo.

```
VLAN 10 — ADMINISTRATIVA  (192.168.10.0/24)  → Staff, impresoras, servidores
VLAN 20 — VISITANTES      (192.168.20.0/24)  → Dispositivos de visita
VLAN 30 — SERVIDORES      (192.168.30.0/24)  → BD, app server

Reglas de firewall:
  DENY   VLAN20 → VLAN10   (visitantes no acceden a red admin)
  DENY   VLAN20 → VLAN30   (visitantes no acceden a servidores)
  PERMIT VLAN20 → Internet  puerto 80/443
```

El sistema puede integrarse con un captive portal que valide la dirección MAC
del dispositivo contra la base de datos — solo concede acceso a visitantes
con estado `active`.

---

## 🛠️ Stack tecnológico

| Capa        | Tecnología                        |
|-------------|-----------------------------------|
| Servidor    | Node.js + Express                 |
| Base datos  | SQLite via sql.js (puro JS)       |
| Autenticación | JWT + bcrypt                    |
| Frontend    | HTML + CSS + JavaScript vanilla   |

> Se eligió `sql.js` en lugar de `better-sqlite3` para evitar dependencias
> nativas que requieren Python y compiladores en Windows.

---

*Desarrollado por Antonio Enrique Avilés Bartolo Marzo 2026*
