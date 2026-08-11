# Backend - Gestión de Clientes y Contactos (Ejercicio #4)

## Requisitos previos
- Node.js 18+
- MongoDB corriendo localmente (o una URI de MongoDB Atlas)

## Instalación

```bash
cd backend
npm install
cp .env.example .env
```

Editar `.env` y poner el nombre de base de datos correcto (primer apellido de Carlos, según la consigna) y un `JWT_SECRET` propio.

## Ejecución

```bash
npm run dev
```

El servidor queda en `http://localhost:4000`.
Swagger (documentación interactiva de todos los endpoints) en `http://localhost:4000/api-docs`.

## Cómo probar el CRUD

1. **Registrar usuario**: `POST /api/auth/registrar` con `{ nombre, email, password }`.
2. **Login**: `POST /api/auth/login` con `{ email, password }` → devuelve un `token`.
3. Copiar el `token` y usarlo en Swagger (botón "Authorize", formato `Bearer <token>`) o en Postman como header `Authorization: Bearer <token>`.
4. **CRUD de clientes**:
   - `GET /api/clientes` — listar
   - `GET /api/clientes/:id` — consultar uno
   - `POST /api/clientes` — crear (`cedulaIdentidad`, `nombres`, `apellidos`, `empresa`)
   - `PUT /api/clientes/:id` — actualizar
   - `DELETE /api/clientes/:id` — eliminar
5. **CRUD de contactos** (subdocumentos):
   - `POST /api/clientes/:id/contactos` — agregar (`tipoContacto`: email/telefono/whatsapp, `detalle`, `preferido`)
   - `PUT /api/clientes/:id/contactos/:contactoId` — editar
   - `DELETE /api/clientes/:id/contactos/:contactoId` — eliminar

Todas las rutas de `/api/clientes` requieren el token JWT.

## Validaciones implementadas
- Cliente único por `cedulaIdentidad`.
- No se permiten dos contactos del mismo `tipoContacto` para un mismo cliente.
- `tipoContacto` restringido a `email`, `telefono`, `whatsapp`.
- Solo un contacto puede quedar marcado como `preferido` por cliente.
