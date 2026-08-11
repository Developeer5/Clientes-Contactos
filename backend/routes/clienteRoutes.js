const express = require("express");
const ClienteCarlos = require("../models/Cliente");
const verificarToken = require("../middleware/auth");

const router = express.Router();

// Todas las rutas de este archivo requieren un token valido
router.use(verificarToken);

/**
 * @swagger
 * tags:
 *   name: Clientes
 *   description: CRUD de clientes y sus contactos (requiere token JWT)
 */

/**
 * @swagger
 * /api/clientes:
 *   get:
 *     summary: Lista todos los clientes
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de clientes }
 */
router.get("/", async (req, res) => {
  try {
    const clientes = await ClienteCarlos.find().sort({ fechaRegistro: -1 });
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al listar clientes", error: error.message });
  }
});

/**
 * @swagger
 * /api/clientes/{id}:
 *   get:
 *     summary: Consulta un cliente por id
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Cliente encontrado }
 *       404: { description: Cliente no encontrado }
 */
router.get("/:id", async (req, res) => {
  try {
    const cliente = await ClienteCarlos.findById(req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: "Cliente no encontrado" });
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al consultar cliente", error: error.message });
  }
});

/**
 * @swagger
 * /api/clientes:
 *   post:
 *     summary: Crea un nuevo cliente
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cedulaIdentidad: { type: string }
 *               nombres: { type: string }
 *               apellidos: { type: string }
 *               empresa: { type: string }
 *     responses:
 *       201: { description: Cliente creado }
 *       400: { description: Datos invalidos o cliente duplicado }
 */
router.post("/", async (req, res) => {
  try {
    const { cedulaIdentidad, nombres, apellidos, empresa } = req.body;
    if (!cedulaIdentidad || !nombres || !apellidos) {
      return res.status(400).json({ mensaje: "cedulaIdentidad, nombres y apellidos son obligatorios" });
    }

    const existente = await ClienteCarlos.findOne({ cedulaIdentidad });
    if (existente) {
      return res.status(400).json({ mensaje: "Ya existe un cliente con esa cedula" });
    }

    const nuevoCliente = await ClienteCarlos.create({ cedulaIdentidad, nombres, apellidos, empresa });
    res.status(201).json(nuevoCliente);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al crear cliente", error: error.message });
  }
});

/**
 * @swagger
 * /api/clientes/{id}:
 *   put:
 *     summary: Actualiza los datos de un cliente
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Cliente actualizado }
 *       404: { description: Cliente no encontrado }
 */
router.put("/:id", async (req, res) => {
  try {
    const { cedulaIdentidad, nombres, apellidos, empresa } = req.body;

    if (cedulaIdentidad) {
      const duplicado = await ClienteCarlos.findOne({
        cedulaIdentidad,
        _id: { $ne: req.params.id },
      });
      if (duplicado) {
        return res.status(400).json({ mensaje: "Otra cliente ya usa esa cedula" });
      }
    }

    const clienteActualizado = await ClienteCarlos.findByIdAndUpdate(
      req.params.id,
      { cedulaIdentidad, nombres, apellidos, empresa },
      { new: true, runValidators: true }
    );

    if (!clienteActualizado) return res.status(404).json({ mensaje: "Cliente no encontrado" });
    res.json(clienteActualizado);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al actualizar cliente", error: error.message });
  }
});

/**
 * @swagger
 * /api/clientes/{id}:
 *   delete:
 *     summary: Elimina un cliente
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Cliente eliminado }
 *       404: { description: Cliente no encontrado }
 */
router.delete("/:id", async (req, res) => {
  try {
    const eliminado = await ClienteCarlos.findByIdAndDelete(req.params.id);
    if (!eliminado) return res.status(404).json({ mensaje: "Cliente no encontrado" });
    res.json({ mensaje: "Cliente eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar cliente", error: error.message });
  }
});

// ---------- Subrecurso: contactos ----------

/**
 * @swagger
 * /api/clientes/{id}/contactos:
 *   post:
 *     summary: Agrega un contacto a un cliente
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tipoContacto: { type: string, enum: [email, telefono, whatsapp] }
 *               detalle: { type: string }
 *               preferido: { type: boolean }
 *     responses:
 *       201: { description: Contacto agregado }
 *       400: { description: Tipo de contacto duplicado o invalido }
 *       404: { description: Cliente no encontrado }
 */
router.post("/:id/contactos", async (req, res) => {
  try {
    const { tipoContacto, detalle, preferido } = req.body;
    const tiposValidos = ["email", "telefono", "whatsapp"];

    if (!tiposValidos.includes(tipoContacto)) {
      return res.status(400).json({ mensaje: "tipoContacto debe ser email, telefono o whatsapp" });
    }
    if (!detalle) {
      return res.status(400).json({ mensaje: "detalle es obligatorio" });
    }

    const cliente = await ClienteCarlos.findById(req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: "Cliente no encontrado" });

    // Validar unicidad del contacto por tipo
    const yaExiste = cliente.contactos.some((c) => c.tipoContacto === tipoContacto);
    if (yaExiste) {
      return res.status(400).json({ mensaje: `El cliente ya tiene un contacto de tipo ${tipoContacto}` });
    }

    // Si este contacto se marca preferido, se desmarca cualquier otro
    if (preferido) {
      cliente.contactos.forEach((c) => (c.preferido = false));
    }

    cliente.contactos.push({ tipoContacto, detalle, preferido: !!preferido });
    await cliente.save();

    res.status(201).json(cliente);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al agregar contacto", error: error.message });
  }
});

/**
 * @swagger
 * /api/clientes/{id}/contactos/{contactoId}:
 *   put:
 *     summary: Edita un contacto de un cliente
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: contactoId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Contacto actualizado }
 *       404: { description: Cliente o contacto no encontrado }
 */
router.put("/:id/contactos/:contactoId", async (req, res) => {
  try {
    const { tipoContacto, detalle, preferido } = req.body;
    const tiposValidos = ["email", "telefono", "whatsapp"];

    const cliente = await ClienteCarlos.findById(req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: "Cliente no encontrado" });

    const contacto = cliente.contactos.id(req.params.contactoId);
    if (!contacto) return res.status(404).json({ mensaje: "Contacto no encontrado" });

    if (tipoContacto) {
      if (!tiposValidos.includes(tipoContacto)) {
        return res.status(400).json({ mensaje: "tipoContacto debe ser email, telefono o whatsapp" });
      }
      const duplicado = cliente.contactos.some(
        (c) => c.tipoContacto === tipoContacto && c._id.toString() !== req.params.contactoId
      );
      if (duplicado) {
        return res.status(400).json({ mensaje: `Ya existe otro contacto de tipo ${tipoContacto}` });
      }
      contacto.tipoContacto = tipoContacto;
    }

    if (detalle) contacto.detalle = detalle;

    if (typeof preferido === "boolean") {
      if (preferido) cliente.contactos.forEach((c) => (c.preferido = false));
      contacto.preferido = preferido;
    }

    await cliente.save();
    res.json(cliente);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al actualizar contacto", error: error.message });
  }
});

/**
 * @swagger
 * /api/clientes/{id}/contactos/{contactoId}:
 *   delete:
 *     summary: Elimina un contacto de un cliente
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: contactoId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Contacto eliminado }
 *       404: { description: Cliente o contacto no encontrado }
 */
router.delete("/:id/contactos/:contactoId", async (req, res) => {
  try {
    const cliente = await ClienteCarlos.findById(req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: "Cliente no encontrado" });

    const contacto = cliente.contactos.id(req.params.contactoId);
    if (!contacto) return res.status(404).json({ mensaje: "Contacto no encontrado" });

    contacto.deleteOne();
    await cliente.save();

    res.json({ mensaje: "Contacto eliminado correctamente", cliente });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar contacto", error: error.message });
  }
});

module.exports = router;
