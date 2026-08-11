# Proyecto Final - Desarrollo Web
## Ejercicio #4: Gestión de Clientes y Contactos (+ módulo de Trabajos y Reportes)
**Integrantes:** Carlos y compañero

Arquitectura MERN completa: MongoDB + Express + React + Node.

> El núcleo del proyecto (clientes + contactos) responde a la consigna original.
> El módulo de **Trabajos**, **Trabajadores** y **Reportes** es una ampliación
> propia del equipo para reforzar el diseño de la base de datos (relaciones
> entre colecciones, agregaciones) y dar una presentación más completa.

## Estructura

```
proyecto-clientes-contactos/
├── backend/     → API REST (Express + Mongoose + JWT + Swagger)
└── frontend/    → React + Vite + Axios + React Router + Bootstrap
```

## Puesta en marcha rápida

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env    # editar MONGO_URI y JWT_SECRET
npm run dev
```
API en `http://localhost:4000` — Swagger en `http://localhost:4000/api-docs`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App en `http://localhost:5173`

> Asegúrense de que el backend esté corriendo antes de usar el frontend (la URL de la API está fija en `http://localhost:4000/api` en `frontend/src/api/axios.js`).

## Flujo de uso
1. Ir a `http://localhost:5173/registro` y crear una cuenta.
2. Iniciar sesión (te lleva al **Inicio**, con el dashboard general).
3. **Clientes**: crear clientes y, desde "Contactos", agregar/editar/eliminar sus formas de contacto (email, teléfono, whatsapp) y marcar la preferida.
4. **Trabajadores**: registrar el personal (cargo y sueldo).
5. **Trabajos**: crear un trabajo, asignándole un cliente y un trabajador ya existentes, con costo y estado (pendiente / en progreso / completado).
6. **Reportes**: ver facturación total por cliente, nómina por cargo y trabajos por estado (todo calculado con agregaciones de MongoDB), y exportar los trabajos a CSV.
7. **Perfil** / **Configuración**: datos del usuario logueado e información técnica de la sesión (incluye el detalle del token JWT: cuándo se emitió y cuándo expira).
8. Cerrar sesión con el botón "Cerrar sesión" (borra el token de localStorage y bloquea las rutas protegidas). Si el token expira mientras navegás, la sesión se cierra sola y te redirige al login.

## Modelo de datos (pensado para el profesor de Bases de Datos)
- **Usuario**: cuenta de acceso al sistema (independiente de los clientes).
- **ClienteCarlos**: cliente, con `contactos` como subdocumento embebido (relación 1:N que no necesita su propia colección porque los contactos no existen sin su cliente).
- **Trabajador**: empleado, colección propia porque un mismo trabajador participa de muchos trabajos.
- **Trabajo**: colección relacional real — referencia (`ObjectId`) tanto a `ClienteCarlos` como a `Trabajador`. Es el nodo central que conecta ambas entidades (relación N:M entre clientes y trabajadores, materializada a través de los trabajos).
- Los reportes usan `$lookup` (equivalente a un JOIN), `$group`, `$sum`, `$avg` para calcular estadísticas reales sobre esas relaciones, no datos precalculados.

## Cumplimiento de la consigna
- ✅ Esquema principal `ClienteCarlos` con subdocumento `contactos` (uno a muchos).
- ✅ CRUD completo de clientes y de contactos.
- ✅ Autenticación JWT (`/registrar`, `/login`) + middleware que protege `/api/clientes`, `/api/trabajadores`, `/api/trabajos` y `/api/reportes`.
- ✅ Documentación automática con Swagger en `/api-docs`.
- ✅ Frontend con Axios, React Router, `PrivateRoute`, login/logout con `localStorage`.
- ✅ Formularios con validación (frontend) y validaciones de negocio (backend: email/password al registrar, cédula única, contacto único por tipo).
- ✅ Indicador visual del contacto preferido (badge verde).
- ✅ Manejo de errores centralizado en Express (404 + errores generales).
- ✅ Logout automático en el frontend cuando el token expira.
- ➕ Módulo extra de Trabajos/Trabajadores con relaciones reales entre colecciones y reportes agregados.

## Pendiente por hacer ustedes
- Ajustar `MONGO_URI` en `.env` con el primer apellido de Carlos como nombre de base de datos.
- Tomar capturas de pantalla de Swagger, login y CRUD funcionando para el informe (ver `Informe_Tecnico.docx`).
- Subir el proyecto a GitHub (ver `COMO_SUBIR_A_GITHUB.md`).
- Cargar algunos trabajadores y trabajos de ejemplo para que los reportes no aparezcan vacíos en la demo.

