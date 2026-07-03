# Bezenti — Features del Panel de Cliente y del Panel de Admin

> Inventario detallado de funcionalidades de las dos SPAs internas del monorepo
> `bezenti`, extraído directamente del código de las rutas.
>
> - **`apps/portal`** (`@bezenti/portal`) — **el panel de cliente**: donde el
>   usuario final gestiona su hosting (proyectos, dominios, BD, correo, archivos).
> - **`apps/admin`** (`@bezenti/admin`) — **el panel de administración**: donde
>   el operador de la agencia gestiona nodos VPS, proveedores cloud, clientes y planes.
>
> Ambas son SPAs de **TanStack Start (React 19, CSR)** con enrutado por ficheros,
> autenticación vía `better-auth` (`@bezenti/auth`) y consumen la API **Hono**
> (`@bezenti/api`) desplegada en Cloudflare (`VITE_API_URL`, default `http://localhost:8787`).

---

## Índice

- [Parte A — Panel de Cliente (`apps/portal`)](#parte-a--panel-de-cliente-appsportal)
  - [A0. Autenticación y layout](#a0-autenticación-y-layout)
  - [A1. Mi hosting (dashboard)](#a1-mi-hosting-dashboard)
  - [A2. Proyectos](#a2-proyectos)
  - [A3. Bases de datos](#a3-bases-de-datos)
  - [A4. Dominios (DNS)](#a4-dominios-dns)
  - [A5. Correos corporativos](#a5-correos-corporativos)
  - [A6. Archivos (gestor tipo cPanel)](#a6-archivos-gestor-tipo-cpanel)
- [Parte B — Panel de Admin (`apps/admin`)](#parte-b--panel-de-admin-appsadmin)
  - [B0. Autenticación y layout](#b0-autenticación-y-layout)
  - [B1. Dashboard](#b1-dashboard)
  - [B2. Nodes (VPS)](#b2-nodes-vps)
  - [B3. Proveedores cloud](#b3-proveedores-cloud)
  - [B4. Clientes](#b4-clientes)
  - [B5. Planes](#b5-planes)
- [Apéndice — Endpoints de la API](#apéndice--endpoints-de-la-api)
- [Estado de madurez por módulo](#estado-de-madurez-por-módulo)

---

# Parte A — Panel de Cliente (`apps/portal`)

## A0. Autenticación y layout

### Guardia de rutas (`_authed.tsx`)
- Verifica sesión con `authClient.getSession()` en `beforeLoad`.
- Sin sesión → redirige a `/login`.
- Expone `user` (nombre, email) al contexto de las rutas hijas.

### Login (`/login`)
- Campos: **Email** (req.), **Contraseña** (req.).
- Botón **Ingresar** (deshabilitado durante el envío, muestra "Ingresando…").
- Enlaces: **¿Olvidaste tu contraseña?** → `/forgot-password`, **Regístrate** → `/register`.
- Error en banner rojo si las credenciales fallan.
- API: `authClient.signIn.email({ email, password })`.

### Registro (`/register`)
- Campos: **Nombre**, **Email**, **Contraseña** (mín. 8), **Confirmar contraseña**.
- Validaciones locales: longitud mínima 8 y coincidencia de contraseñas.
- Botón **Crear cuenta** ("Creando cuenta…"); tras el alta inicia sesión y redirige a `/`.
- API: `authClient.signUp.email({ name, email, password })`.

### Recuperar contraseña (`/forgot-password`)
- Campo **Email** + botón **Enviar enlace**.
- Mensaje neutro de éxito (no revela si el email existe): "Si … tiene una cuenta, te enviamos un correo… El enlace caduca en 1 hora."
- API: `authClient.requestPasswordReset({ email, redirectTo })`.

### Resetear contraseña (`/reset-password?token=&error=`)
- Si el token es inválido/expirado: aviso + enlace a pedir uno nuevo.
- Campos: **Nueva contraseña** (mín. 8), **Repite la contraseña** (deben coincidir).
- Éxito → banner verde + botón **Iniciar sesión**.
- API: `authClient.resetPassword({ newPassword, token })`.

### Layout del portal (`PortalLayout`)
- **Sidebar** con logo **Bezenti · hosting** y navegación:
  Mi hosting `/` · Proyectos `/projects` · Dominios `/domains` · Bases de datos `/databases` · Correos `/email` · Archivos `/files`.
- Pie: identidad del usuario + botón **Cerrar sesión** (`authClient.signOut()`).

---

## A1. Mi hosting (dashboard)
`_authed/index.tsx` — APIs: `GET /portal/metrics/usage`, `GET /portal/account`.

- Título con **nombre del plan** + timestamp de última medición.
- Estados de carga ("Cargando consumo…") y error (alerta ámbar).

### Tarjetas de consumo (valor/máximo + barra de progreso)
Color de barra: rojo ≥90 %, ámbar ≥75 %, azul <75 %.
1. **Disco usado** — `MB/GB` con desglose "Archivos · BD · Correo".
2. **Webs / proyectos** — `X / Y`.
3. **Bases de datos** — `X / Y`.
4. **Cuentas de correo** — `X / Y` + "MB usados en buzones".
5. **Procesos PHP** — `X / Y`.

### Tarjetas de conexión
- **Acceso SFTP**: Host, Puerto 22, Usuario, Directorio `/public`.
- **Base de datos**: Host, Puerto 3306, Motor MariaDB/MySQL, Gestión phpMyAdmin.

---

## A2. Proyectos
`_authed/projects/index.tsx` — APIs: `GET /portal/account`, `GET /portal/projects`.

- **Estado sin hosting**: aviso "Aún no tienes un hosting activo…".

### Slug de la cuenta
- Muestra el patrón `<proyecto>--{accountSlug}.{pagesDomain}`.
- Modo edición con **slugify** local (minúsculas, sin acentos, alfanumérico + guiones).
- Botones **Editar / Guardar / Cancelar**; aviso ámbar de que renombra TODOS los proyectos.
- API: `PATCH /portal/account/slug`.

### Nuevo proyecto
- Formulario colapsable (**+ Nuevo proyecto**): **Nombre** + **Subdominio** (auto-slug del nombre) con preview del dominio completo.
- API: `POST /portal/projects { name, subdomain }`.

### Tabla de proyectos
Columnas: Proyecto · Dirección · App · PHP · Acciones. Estado vacío: "crea el primero".
- **Dirección**: renombrable inline (sufijo `--{slug}.{domain}` fijo). API: `PATCH /portal/projects/{id}/subdomain`.
- **App**:
  - WordPress → botón **Entrar a WordPress ↗** (SSO). API: `POST /portal/projects/{id}/wp-login → { url }`.
  - Otra app → badge; sin app → **Instalar app**.
- **Acciones**: **Renombrar**, **Ajustes PHP**, **Eliminar** (`DELETE /portal/projects/{id}`).

### Modal "Ajustes PHP"
Aplica en caliente. Campos numéricos con presets y rangos:
- **Tamaño máx. de subida** (1–1024 MB) — presets 64/128/256/512.
- **Memoria PHP** (64–máx del plan) — presets 128/256/512.
- **Tiempo de ejecución** (5–600 s) — presets 30/120/300/600.
- **Tiempo máx. de entrada** (5–600 s) — presets 60/300/600.
- **Máx. variables de entrada** (1000–10000) — presets 1000/3000/5000/10000.
- API: `POST /portal/projects/{id}/php-limits`.

### Modal "Instalar WordPress"
- Campos: **Título del sitio** (def. nombre), **Usuario admin** (def. `admin`), **Email admin** (opcional).
- Contraseña de admin autogenerada, mostrada UNA vez al terminar (Panel/Usuario/Contraseña copiables).
- API: `POST /portal/projects/{id}/install { app:"wordpress", title, adminUser, adminEmail? }`.

---

## A3. Bases de datos
`_authed/databases/index.tsx` — APIs: `GET /portal/databases`, `GET /portal/account`.

- Botón **+ Nueva base de datos** (`POST /portal/databases`); tras crear, alerta verde con **credenciales de una sola vez** (Base/Usuario/Contraseña).

### Tabla de BD
Columnas: Nombre · Usuario · Motor · Acciones. Vacío: "Aún no tienes bases de datos".
- **Abrir gestor** — Adminer con SSO (`POST /portal/databases/{id}/adminer-login → { url }`).
- **Probar / SQL** — modal de consola SQL.
- **Contraseña** — modal de cambio de contraseña.
- **Eliminar** — con confirmación (`DELETE /portal/databases/{id}`).

### Tarjeta de conexión
- Host + Puerto 3306; nota de uso `localhost` (interno) o host externo.

### Modal "Cambiar contraseña"
- Campo opcional (vacío = autogenera segura, mín. 8). Resultado copiable de una sola vez.
- API: `POST /portal/databases/{id}/password { password? }`.

### Modal "Probar conexión / SQL"
- Botón **Probar conexión** (query vacía) y editor SQL libre con **Ejecutar SQL**.
- Resultados: tabla con columnas/filas para SELECT; alerta verde para DML; error rojo multi-línea.
- API: `POST /portal/databases/{id}/query { sql }`.

---

## A4. Dominios (DNS)
`_authed/domains/index.tsx` — API: `GET /portal/dns/zones`.

- Estados: sin hosting / cargando / vacío ("Agrega tu primer dominio…").
- Notificaciones: error rojo (cerrable) y aviso verde (auto-oculta 4 s).

### Nuevo dominio
- Botón **+ Agregar dominio** → input validado (minúsculas, alfanumérico + puntos).
- API: `POST /portal/dns/zones { zone } → { id }`; al crear expande la zona y avisa de configurar nameservers.

### Tarjeta de zona (`ZoneCard`)
- Header con nombre, **badge** Activo/Pendiente y contador de registros.
- **Pendiente**: muestra el par de **nameservers exclusivos** (ns1/ns2), botón **Copiar** y **Verificar delegación** (`POST /portal/dns/zones/{id}/verify`).
- **Activa**: "Sirviendo en ns1 y ns2".
- **Tabla de registros**: Tipo · Nombre · Valor · TTL · Prio · Acciones (editar/eliminar inline en hover).
- **Nuevo registro**: Tipo (A, AAAA, CNAME, MX, TXT, NS, CAA, SRV), Nombre, Valor, TTL (60–86400), Prioridad (MX/SRV).
- **Eliminar zona** con modal de confirmación.
- APIs: records `POST/PATCH/DELETE /portal/dns/zones/{id}/records[/{rid}]`; zona `DELETE /portal/dns/zones/{id}`.

### Sección "¿Cómo funciona?"
- Guía de 3 pasos (agregar dominio → cambiar nameservers en el registrador → verificar).

---

## A5. Correos corporativos
`_authed/email/index.tsx` — API: `GET /portal/email` (`{ domain, mailHost, accounts }`).

- Header con badge `@{domain}`; estados sin hosting/cargando; notificaciones roja y verde.

### Nuevo buzón
- Campos: **Dirección** (local, con sufijo `@dominio`) + **Espacio** (512 MB / 1 / 2 / 5 / 10 GB).
- Contraseña autogenerada, mostrada una sola vez.
- API: `POST /portal/email { local, quotaMb } → { email, password }`.

### Tabla de buzones
Columnas: Buzón · Almacenamiento (barra usado/cuota) · Creado · Acciones.
- **Contraseña** (regenera, `POST /portal/email/{id}/password`).
- **Cuota** (modal con opciones, `PATCH /portal/email/{id}/quota`).
- **Eliminar** (confirmación, `DELETE /portal/email/{id}`).

### Datos de conexión
- **IMAP** `{mailHost}:993` (SSL/TLS) y **SMTP** `{mailHost}:465` (SSL/TLS); usuario = dirección completa.

### Modales
- **Contraseña generada** (copiable, una sola vez).
- **Cambiar cuota** (botones por tamaño, marca la actual).
- **Confirmación** para regenerar/eliminar.

---

## A6. Archivos (gestor tipo cPanel)
`_authed/files/index.tsx` — APIs: `GET /portal/files/list?path=`, `GET /portal/account`.

Gestor de archivos completo con navegación, edición y transferencias.

### Toolbar / breadcrumb
- Breadcrumb navegable + checkbox **Ocultos** + **⟳ Refrescar**.
- Sin selección: **Pegar (N)**, **+ Carpeta**, **+ Archivo**, **↑ Subir**.
- Con selección: contador, **Renombrar** (1 elem.), **Copiar**, **Cortar**, **Eliminar**.

### Tabla de archivos
Columnas: checkbox (select-all) · Nombre (icono por tipo, symlink ↪) · Tamaño · Modificado (relativo) · Permisos (octal) · Acciones.
- Fila `..` para subir de nivel; ordenación por Nombre/Tamaño/Modificado (carpetas siempre arriba).
- Acciones en hover: **Extraer** (.zip/.tar.gz/.tgz), **Descargar/Zip**, **Renombrar**, **Eliminar**.

### Transferencias
- **Drag & drop** de archivos y **carpetas enteras** (preserva estructura).
- Panel de **progreso de subidas** en tiempo real (por archivo, con % y errores). API XHR `PUT /portal/files/upload?path=`.

### Editores y modales
- **Editor de texto** (Ctrl/Cmd+S guarda, Tab=2 espacios, límite 1.5 MB, contador de caracteres).
- **Vista previa de imagen** (png/jpg/gif/webp/ico/avif/bmp).
- Modales: Nuevo archivo, Nueva carpeta, Renombrar, **Cambiar permisos** (chmod octal), Confirmar eliminación.

### Operaciones de archivo (APIs)
- Leer/descargar `GET /portal/files/read`; ZIP `GET /portal/files/zip`.
- Crear carpeta `POST /portal/files/mkdir`; renombrar/mover `POST /portal/files/rename`; copiar `POST /portal/files/copy`.
- chmod `POST /portal/files/chmod`; extraer `POST /portal/files/extract`; borrar `POST /portal/files/delete`.

### Acceso SFTP (avanzado, colapsable)
- Host + Puerto 22 + Usuario; recomienda FileZilla/Cyberduck/WinSCP.

---

# Parte B — Panel de Admin (`apps/admin`)

## B0. Autenticación y layout

### Guardia de rutas (`_authed.tsx`)
- `authClient.getSession()`; sin sesión → `/login`.
- **Exige `role === "admin"`**: si no lo es, cierra sesión y bloquea el acceso.

### Login (`/login`)
- Campos Email + Contraseña; botón **Ingresar**.
- Tras autenticar, si el usuario **no es admin** hace sign-out y muestra "Acceso restringido a administradores".
- Incluye recuperación/reset de contraseña equivalentes al portal (`/forgot-password`, `/reset-password`) — sin registro público.

### Layout (`AdminLayout`)
- **Sidebar** con logo **Bezenti · admin** y navegación: Dashboard `/` · Nodes `/nodes` · Proveedores `/providers` · Clientes `/clients` · Planes `/plans`.
- Pie: email del usuario + **Cerrar sesión**.

---

## B1. Dashboard
`_authed/index.tsx`

- Cuatro tarjetas de acceso rápido (clicables): **Nodes activos**, **Clientes**, **Planes**, **Dominios**.
- Actualmente muestran contadores en `0` (stub); "Dominios" aún sin destino real.

---

## B2. Nodes (VPS)
`_authed/nodes/index.tsx` — el módulo más completo del admin.

### Tabla de nodos
Columnas: Node (nombre + versión de agente) · Proveedor · IP · Clientes · **Disco comprometido** (barra de capacidad) · Estado · Acciones.

**Estados**: `ready` (Listo, verde) · `provisioning` (Instalando, amarillo pulsante) · `degraded` (Degradado, naranja + "última señal…") · `offline` (Offline, rojo).

**Barra de capacidad**: `usedGb/totalGb GB`, color rojo ≥90 % / ámbar ≥75 % / azul <75 %.

**Acciones por nodo**:
- **Actualizar → vX** cuando hay nueva versión del agente (`POST /admin/nodes/{id}/update-agent`, refresca a los ~6 s).
- **Reintentar** (reinstala) si no está `ready`.
- **Consola** (modal de logs + exec).
- **Eliminar** con confirmación (`DELETE /admin/nodes/{id}`).

### Modal "Agregar VPS" (`AddNodeModal`)
Aprovisiona por **SSH**. Estados: form → connecting → provisioning → ready/error.
- Campos: **Nombre**, **Proveedor** (hetzner/digitalocean/vultr/aws/linode/otro), **IP/Hostname**, **Región** (opc.), **Usuario SSH** (def. root), **Puerto** (def. 22), **Contraseña SSH**.
- Nota: las credenciales SSH **no se almacenan** (solo lanzan el instalador).
- API: `POST /admin/nodes/provision` → `{ nodeId, sshTriggered, sshError, manualCmd }`.
- Si SSH falla, muestra **comando manual copiable**; hace polling `GET /admin/nodes/{nodeId}` cada 4 s hasta `ready`/`degraded`.

### Modal "Reinstalar" (`ResetNodeModal`)
- Reejecuta el instalador con nuevo token/comando (SSH opcional). API: `POST /admin/nodes/{id}/reset`.

### Modal "Consola" (`ConsoleModal`)
- **Logs** por pestaña: Instalación / Agente / cloud-init (`GET /admin/nodes/{id}/logs?source=&lines=300`).
- **Ejecutar comando** remoto (`POST /admin/nodes/{id}/exec` → output, exitCode, timedOut).
- **Historial de comandos** (`GET /admin/nodes/{id}/commands`), reutilizable con un clic.

---

## B3. Proveedores cloud
`_authed/providers/index.tsx` — API: `GET /admin/providers`.

Conecta cuentas cloud para crear VPS **por API** (cloud-init, sin SSH).

### Tabla
Columnas: Nombre · Tipo (hetzner/custom) · **Token** (badge "configurado"/"falta") · Acciones (**Crear VPS**, **Eliminar**).

### Modal "Conectar proveedor" (`AddProviderModal`)
- **Tipo**: Hetzner Cloud o Personalizado (API genérica).
- **Nombre** + **Token/API key** (con hint para el token de Hetzner).
- Para **custom**: textarea con **config JSON** (bloques `create`/`delete`, `ipPath`/`idPath`, placeholders `{{token}}`, `{{name}}`, `{{bootstrap_url}}`, `{{user_data}}`, `{{user_data_json}}`).
- API: `POST /admin/providers { name, kind, apiToken, config? }`.

### Modal "Crear VPS" (`CreateVpsModal`)
- Para **Hetzner** carga opciones (`GET /admin/providers/{id}/options`): **Tipo de servidor** (cores/RAM/disco/precio) y **Ubicación** (ciudad/país).
- Para **custom** usa el adaptador configurado (imagen Debian/Ubuntu + `user_data`).
- API: `POST /admin/providers/{id}/nodes { name, serverType, location }`; éxito → "VPS creado en {ip}, aparecerá como Listo en ~2 min".

---

## B4. Clientes
`_authed/clients/index.tsx` — API: `GET /admin/clients`.

### Tabla
Columnas: Cliente (linuxUser) · Plan · Node (`nombre (ip)`) · Estado · Acciones.
- **Estados**: Activo (verde) / Suspendido (naranja) / Eliminado (gris, filtrado de la vista).
- **Eliminar** con confirmación (borra usuario, archivos y BD en el VPS). API: `DELETE /admin/clients/{id}`.

### Modal "Nuevo cliente" (`NewClientModal`)
- Precarga usuarios (`GET /admin/users`), nodos **ready** (`GET /admin/nodes`) y planes (`GET /admin/plans`).
- Selects: **Usuario**, **Node**, **Plan** (muestra disco y precio S/).
- API: `POST /admin/clients { userId, nodeId, planId }` ("Creando en el VPS…").
- Resultado: **credenciales de una sola vez** en dos bloques copiables — **SFTP** (host/puerto/usuario/contraseña) y **Base de datos MariaDB** (host/base/usuario/contraseña).

---

## B5. Planes
`_authed/plans/index.tsx`

- Grilla de 3 planes **hardcodeados**: **Starter** (2 GB, 1 dominio, 1 BD, PHP 8.3, 128 MB, 3 workers), **Pro** (10 GB, 5/5, PHP 8.1–8.3, 256 MB, 8 workers), **Business** (30 GB, 20/20, PHP 8.1–8.3, 512 MB, 15 workers).
- Precio "S/ —" y botones **Editar** / **+ Nuevo plan** aún **sin funcionalidad** (stub).

---

# Apéndice — Endpoints de la API
Backend Hono (`apps/api/src/routes/`), consumido por ambas SPAs.

### Autenticación (`better-auth`, compartida)
`signIn.email` · `signUp.email` · `getSession` · `signOut` · `requestPasswordReset` · `resetPassword`.

### Portal (cliente) — prefijo `/portal`
- **Cuenta/métricas**: `GET /account`, `PATCH /account/slug`, `GET /metrics/usage`.
- **Proyectos**: `GET/POST /projects`, `PATCH /projects/{id}/subdomain`, `DELETE /projects/{id}`, `POST /projects/{id}/{wp-login,install,php-limits}`.
- **Bases de datos**: `GET/POST /databases`, `DELETE /databases/{id}`, `POST /databases/{id}/{adminer-login,password,query}`.
- **DNS**: `GET/POST /dns/zones`, `POST /dns/zones/{id}/verify`, `DELETE /dns/zones/{id}`, `POST/PATCH/DELETE /dns/zones/{id}/records[/{rid}]`.
- **Correo**: `GET/POST /email`, `POST /email/{id}/password`, `PATCH /email/{id}/quota`, `DELETE /email/{id}`.
- **Archivos**: `list`, `read`, `zip`, `upload`, `mkdir`, `rename`, `copy`, `chmod`, `extract`, `delete`.

### Admin — prefijo `/admin`
- **Nodes**: `GET /nodes[/{id}]`, `GET /nodes/{id}/{agent-info,logs,commands}`, `POST /nodes/{provision}`, `POST /nodes/{id}/{reset,update-agent,exec}`, `DELETE /nodes/{id}`.
- **Providers**: `GET /providers`, `GET /providers/{id}/options`, `POST /providers`, `POST /providers/{id}/nodes`, `DELETE /providers/{id}`.
- **Clients**: `GET/POST /clients`, `DELETE /clients/{id}`.
- **Users / Plans**: `GET /users`, `GET /plans`.
- **Agent**: `apps/api/src/routes/agent.ts` (canal de registro/telemetría de los agentes en los VPS).

---

# Estado de madurez por módulo

| Panel | Módulo | Estado |
|-------|--------|--------|
| Cliente | Autenticación (login/registro/reset) | ✅ Completo |
| Cliente | Mi hosting (métricas) | ✅ Completo |
| Cliente | Proyectos (+ WordPress, PHP) | ✅ Completo |
| Cliente | Bases de datos (+ Adminer SSO, SQL) | ✅ Completo |
| Cliente | Dominios / DNS | ✅ Completo |
| Cliente | Correos | ✅ Completo |
| Cliente | Archivos | ✅ Completo (gestor tipo cPanel) |
| Admin | Autenticación (con guard de rol) | ✅ Completo |
| Admin | Dashboard | 🚧 Stub (contadores en 0) |
| Admin | Nodes (VPS) | ✅ CRUD completo + consola/logs/exec |
| Admin | Proveedores cloud | ✅ Create/Read/Delete (falta editar) |
| Admin | Clientes | ✅ Create/Read/Delete (falta editar/suspender) |
| Admin | Planes | 🚧 Stub (hardcodeado, sin CRUD) |
