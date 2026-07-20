# Tarea S19 Kodigo — API de Alumnos con Autenticación

API REST construida con **Node.js**, **Express** y **PostgreSQL** (a través de **Prisma ORM**), para la gestión de alumnos, con un sistema de autenticación y autorización basado en **JWT** y **roles** (ADMIN / COORDINADOR).

## Tabla de contenido

- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración de variables de entorno](#configuración-de-variables-de-entorno)
- [Configuración de la base de datos (Prisma)](#configuración-de-la-base-de-datos-prisma)
- [Ejecución del proyecto](#ejecución-del-proyecto)
- [Autenticación y roles](#autenticación-y-roles)
- [Endpoints de la API](#endpoints-de-la-api)
  - [Alumnos](#alumnos)
  - [Autenticación / Usuarios](#autenticación--usuarios)
- [Códigos de estado esperados](#códigos-de-estado-esperados)
- [Solución de problemas comunes](#solución-de-problemas-comunes)

---

## Tecnologías utilizadas

- **Node.js** (v24+) con módulos ESM (`import`/`export`)
- **Express** — framework de servidor HTTP
- **Prisma ORM** — acceso a base de datos
- **PostgreSQL** — motor de base de datos relacional
- **bcryptjs** — hash de contraseñas
- **jsonwebtoken (JWT)** — autenticación basada en tokens
- **dotenv** — manejo de variables de entorno

---

## Estructura del proyecto

```
Tarea_S19_Kodigo/
├─ prisma/
│  ├─ migrations/
│  └─ schema.prisma
├─ src/
│  ├─ config/
│  │  └─ prisma.js          # Cliente de Prisma (conexión a la BD)
│  ├─ controllers/
│  │  ├─ alumno.controller.js
│  │  └─ auth.controller.js
│  ├─ errors/
│  │  └─ appError.js        # Clase de error personalizada
│  ├─ generated/
│  │  └─ prisma/            # Cliente de Prisma generado (output personalizado)
│  ├─ middleware/
│  │  ├─ apikey.js          # Validación de API Key
│  │  ├─ auth.js            # Validación de JWT (requireAuth)
│  │  ├─ requireRole.js     # Validación de rol (requireRole)
│  │  └─ errorHandler.js    # Manejo centralizado de errores
│  ├─ repositories/
│  │  ├─ alumno.repository.js
│  │  └─ usuario.repository.js
│  ├─ routes/
│  │  ├─ alumno.routes.js
│  │  └─ auth.routes.js
│  ├─ services/
│  │  ├─ alumno.service.js
│  │  └─ auth.service.js
│  └─ utils/
│     ├─ password.js        # hashPassword / comparePassword
│     └─ token.js           # generarToken / verificarToken
├─ .env
├─ .env.example
├─ index.js
└─ package.json
```

---

## Requisitos previos

Antes de instalar el proyecto, asegúrate de tener:

- **Node.js** v20 o superior instalado ([nodejs.org](https://nodejs.org))
- **PostgreSQL** instalado y corriendo localmente (o accesible remotamente)
- **npm** (viene incluido con Node.js)
- Un cliente para probar la API, como **Postman** o **Thunder Client**
- (Opcional) **pgAdmin 4** para administrar la base de datos visualmente

---

## Instalación

1. Clona o descarga el proyecto en tu máquina.

2. Abre una terminal dentro de la carpeta del proyecto:

   ```powershell
   cd Tarea_S19_Kodigo
   ```

3. Instala las dependencias:

   ```powershell
   npm install
   ```

   Esto instalará, entre otras, las siguientes dependencias principales:

   ```powershell
   npm i express dotenv bcryptjs jsonwebtoken
   npm i prisma --save-dev
   npm i @prisma/client @prisma/adapter-pg
   ```

---

## Configuración de variables de entorno

Crea (o edita) el archivo `.env` en la raíz del proyecto con el siguiente contenido, ajustando los valores a tu entorno:

```dotenv
PORT=3000
API_KEY=abc12345

DATABASE_URL="postgresql://postgres:admin@127.0.0.1:5432/coedhaiti?schema=public"

JWT_SECRET=mi_clave_secreta_super_segura_123

```

**Notas importantes:**

- `API_KEY`: clave que deben enviar los clientes en el header `x-api-key` para las rutas protegidas de alumnos.
- `DATABASE_URL`: cadena de conexión a PostgreSQL. Reemplaza `TU_CONTRASEÑA` y `NOMBRE_BASE_DATOS` con tus valores reales.
- `JWT_SECRET`: clave usada para firmar y verificar los tokens JWT. Debe mantenerse en secreto y no compartirse.

Si no recuerdas la contraseña de tu usuario `postgres`, puedes restablecerla temporalmente cambiando el método de autenticación a `trust` en el archivo `pg_hba.conf` de tu instalación de PostgreSQL, reiniciando el servicio, ejecutando `ALTER USER postgres PASSWORD 'nueva_contraseña';` desde `psql`, y luego revirtiendo el archivo a su configuración original (`scram-sha-256`).

---

## Configuración de la base de datos (Prisma)

1. Verifica que la base de datos indicada en `DATABASE_URL` ya exista en PostgreSQL. Puedes crearla desde pgAdmin (clic derecho en "Databases" → "Create" → "Database…") o desde `psql`:

   ```sql
   CREATE DATABASE coedhaiti;
   ```

2. Genera el cliente de Prisma:

   ```powershell
   npx prisma generate
   ```

3. Ejecuta las migraciones para crear las tablas (`alumnos`, `usuario`, etc.):

   ```powershell
   npx prisma migrate dev --name init
   ```

4. (Opcional) Abre Prisma Studio para inspeccionar visualmente los datos:

   ```powershell
   npx prisma studio
   ```

---

## Ejecución del proyecto

Para levantar el servidor en modo desarrollo (con reinicio automático ante cambios):

```powershell
npm run dev
```

Si todo está configurado correctamente, deberías ver en la terminal:

```
Servidor corriendo en: http://localhost:3000
```

---

## Autenticación y roles

El proyecto maneja dos capas de seguridad:

1. **API Key** (`x-api-key`): requerida en las rutas de alumnos que modifican datos. Se envía como header:

   ```
   x-api-key: abc12345
   ```

2. **JWT (Bearer Token)**: requerido en las rutas de autenticación protegidas (perfil, cambio de contraseña, listado de usuarios). Se obtiene al iniciar sesión (`/api/auth/login`) y se envía como header:

   ```
   Authorization: Bearer <token>
   ```

   **Roles soportados:** `ADMIN` y `COORDINADOR`. Algunas rutas (como listar usuarios) requieren específicamente el rol `ADMIN`; si un usuario con rol `COORDINADOR` intenta acceder, la API devuelve un error de autorización.

---

## Endpoints de la API

### Alumnos

Base: `/api/alumnos`

| Método | Ruta | Protección | Descripción |
|---|---|---|---|
| GET | `/` | API Key | Lista todos los alumnos (admite filtro `?grado=`) |
| GET | `/:id` | — | Obtiene un alumno por su ID |
| POST | `/` | API Key | Crea un nuevo alumno |
| PATCH | `/:id` | API Key | Actualiza un alumno existente |
| DELETE | `/:id` | API Key | Elimina un alumno por su ID |

**Ejemplo — crear alumno:**

```http
POST /api/alumnos
x-api-key: abc12345
Content-Type: application/json

{
  "nombre": "María",
  "apellido": "González",
  "grado": "5to",
  "seccion": "A"
}
```

### Autenticación / Usuarios

Base: `/api/auth`

| Método | Ruta | Protección | Descripción |
|---|---|---|---|
| POST | `/registro` | — | Registra un nuevo usuario |
| POST | `/login` | — | Inicia sesión y devuelve un token JWT |
| GET | `/perfil` | JWT | Devuelve los datos del usuario autenticado |
| PATCH | `/usuarios/:id/password` | JWT | Cambia la contraseña de un usuario |
| GET | `/usuarios` | JWT + rol `ADMIN` | Lista todos los usuarios registrados |

**Ejemplo — registro:**

```http
POST /api/auth/registro
Content-Type: application/json

{
  "nombre": "Jeremías Rosa",
  "email": "gerardorosa@gmail.com",
  "password": "abc12345"
}
```

**Ejemplo — login:**

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "gerardorosa@gmail.com",
  "password": "abc12345"
}
```

Respuesta esperada (contiene el token a usar en las siguientes peticiones protegidas):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJtZXJjZWRlc2NyaXN0bzI3OEBnbWFpbC5jb20iLCJyb2wiOiJBRE1JTiIsImlhdCI6MTcxOTk1MjYwMCwiZXhwIjoxNzIwMDM5MDAwfQ.mi_clave_secreta_super_segura_123_signature",
  "usuario": {
    "id": 1,
    "nombre": "Mercedes Cristo",
    "email": "mercedescristo278@gmail.com"
  }
}
```

**Ejemplo — cambiar contraseña:**

```http
PATCH /api/auth/usuarios/1/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "passwordActual": "cristo123",
  "passwordNueva": "nuevaClaveSegura123"
}
```

---

## Códigos de estado esperados

| Código | Significado | Ejemplo en este proyecto |
|---|---|---|
| 200 | OK | Consulta exitosa (GET, login) |
| 201 | Created | Alumno o usuario creado exitosamente |
| 204 | No Content | Eliminación o actualización sin cuerpo de respuesta |
| 400 | Bad Request | Faltan campos requeridos en el body |
| 401 | Unauthorized | API Key inválida, token no proporcionado/inválido, o credenciales incorrectas |
| 403 | Forbidden | El usuario autenticado no tiene el rol requerido (ej. no es ADMIN) |
| 404 | Not Found | Alumno/usuario no encontrado, o ruta inexistente |
| 409 | Conflict | Se intenta crear un registro duplicado (mismo alumno o mismo email) |
| 500 | Internal Server Error | Error inesperado del servidor |

---

## Solución de problemas comunes

**"Cannot find module ..." al iniciar el servidor**
Verifica que el nombre de la carpeta/archivo en el import coincida exactamente (mayúsculas, plural/singular) con la ubicación real del archivo.

**"API key invalida o ausente"**
Asegúrate de enviar el header `x-api-key` con el mismo valor definido en tu `.env`.

**"Token no proporcionado" / "Token inválido o expirado"**
Verifica que el header `Authorization` tenga el formato exacto `Bearer <token>` (con un solo espacio, sin espacios adicionales en el nombre del header).

**Error `P1010` de Prisma (credenciales denegadas)**
Revisa que el usuario, contraseña y nombre de base de datos en `DATABASE_URL` sean correctos y que la base de datos exista.

**"secretOrPrivateKey must have a value"**
Falta la variable `JWT_SECRET` en el archivo `.env`, o el servidor no se reinició después de agregarla.

---

## Evidencias de prueba

A continuación, capturas de pantalla de las pruebas realizadas sobre la API durante su desarrollo (disponibles también en la carpeta `capturas/`).

### Middleware y validaciones de Alumnos

## Evidencias de prueba

## Evidencias de prueba

A continuación, se presentan las 12 capturas de pantalla que demuestran el funcionamiento real de la API en el entorno de desarrollo local, organizadas por módulo.

### 🔑 Módulo de Autenticación y Usuarios (Auth)

**1. Registro de un nuevo usuario en el sistema**
* **Archivo:** `capturas/image14.png` (o `Captura_02.PNG`)
* **Función:** Petición `POST /api/auth/registro`. Registra exitosamente al usuario en la base de datos y responde con un estado `201 Created`.

**2. Inicio de sesión (Login) y generación de Token JWT**
* **Archivo:** `capturas/Captura_03.PNG`
* **Función:** Petición `POST /api/auth/login`. Valida las credenciales correctas del usuario y genera el Bearer Token con el rol correspondiente (`ADMIN`).

**3. Verificación de contraseñas seguras (Hasheadas)**
* **Archivo:** `capturas/Captura1.PNG`
* **Función:** Consulta SQL en pgAdmin 4 sobre la tabla `usuarios`. Demuestra el uso de `bcryptjs` para proteger las contraseñas reales.

**4. Consulta protegida de usuarios del sistema (Acceso ADMIN)**
* **Archivo:** `capturas/Captura12.PNG`
* **Función:** Petición `GET /api/auth/usuarios`. El middleware `requireRole.js` valida el token e identifica los privilegios de administrador, respondiendo con un estado `200 OK`.

---

### ⚙️ Configuración y Estructura del Entorno

**5. Plantilla base para variables de entorno**
* **Archivo:** `capturas/Captura04.PNG`
* **Función:** Archivo `.env.example`. Muestra las variables esenciales (`DATABASE_URL`, `JWT_SECRET`, `API_KEY`) necesarias para desplegar el proyecto.

---

### 👨‍🎓 Módulo de Alumnos y Persistencia

**6. Registro exitoso del primer alumno con API Key**
* **Archivo:** `capturas/Captura05.PNG`
* **Función:** Petición `POST /api/alumnos`. El middleware `apikey.js` aprueba el header `x-api-key` y Prisma guarda el registro `201 Created`.

**7. Registro secuencial de alumnos (Población de datos)**
* **Archivo:** `capturas/Captura06.PNG`
* **Función:** Inserción de múltiples estudiantes (como Josué Flores) para comprobar la consistencia y el incremento automático de los identificadores.

**8. Verificación de almacenamiento real de alumnos**
* **Archivo:** `capturas/Captura07.PNG`
* **Función:** Vista de la tabla `alumnos` desde pgAdmin 4. Confirma que los 6 estudiantes se guardaron con éxito en la base de datos `coedhaiti`.

---

### ⚠️ Validaciones y Control de Errores

**9. Control de alumnos duplicados (Error de conflicto)**
* **Archivo:** `capturas/Captura08.PNG`
* **Función:** Respuesta `409 Conflict`. El backend intercepta el intento de registrar un alumno con un nombre y un apellido que ya existen.

**10. Control e historial de migraciones con Prisma**
* **Archivo:** `capturas/Captura09.PNG`
* **Función:** Tabla `_prisma_migrations` en pgAdmin 4. Garantiza que los esquemas y las tablas de la base de datos estén sincronizados.

**11. Validación de campos obligatorios vacíos**
* **Archivo:** `capturas/Captura10.PNG`
* **Función:** Respuesta `400 Bad Request`. El sistema detiene la petición si se intenta enviar un alumno sin completar campos requeridos como la sección.

**12. Servidor activo y escuchando peticiones**
* **Archivo:** Se visualiza en la consola de las capturas de Thunder Client.
* **Función:** Muestra el mensaje en verde `Servidor corriendo en: http://localhost:3000` con recarga automática activa.
---

## Autor

Proyecto desarrollado como parte de la Tarea S19 — Kodigo.
