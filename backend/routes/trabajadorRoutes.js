const express = require("express");
const Trabajador = require("../models/Trabajador");
const verificarToken = require("../middleware/auth");

const router = express.Router();

router.use(verificarToken);

/**
 * @swagger
 * tags:
 *   name: Trabajadores
 *   description: CRUD de trabajadores/empleados (requiere token JWT)
 */

/**
 * @swagger
 * /api/trabajadores:
 *   get:
 *     summary: Lista todos los trabajadores
 *     tags: [Trabajadores]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de trabajadores }
 */
router.get("/", async (req, res) => {
  try {
    const trabajadores = await Trabajador.find().sort({ apellidos: 1 });
    res.json(trabajadores);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al listar trabajadores", error: error.message });
  }
});

/**
 * @swagger
 * /api/trabajadores/{id}:
 *   get:
 *     summary: Consulta un trabajador por id
 *     tags: [Trabajadores]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Trabajador encontrado }
 *       404: { description: Trabajador no encontrado }
 */
router.get("/:id", async (req, res) => {
  try {
    const trabajador = await Trabajador.findById(req.params.id);
    if (!trabajador) return res.status(404).json({ mensaje: "Trabajador no encontrado" });
    res.json(trabajador);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al consultar trabajador", error: error.message });
  }
});

/**
 * @swagger
 * /api/trabajadores:
 *   post:
 *     summary: Crea un nuevo trabajador
 *     tags: [Trabajadores]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombres: { type: string }
 *               apellidos: { type: string }
 *               cedulaIdentidad: { type: string }
 *               cargo: { type: string }
 *               sueldo: { type: number }
 *     responses:
 *       201: { description: Trabajador creado }
 *       400: { description: Datos invalidos o trabajador duplicado }
 */
router.post("/", async (req, res) => {
  try {
    const { nombres, apellidos, cedulaIdentidad, cargo, sueldo } = req.body;

    if (!nombres || !apellidos || !cedulaIdentidad || !cargo) {
      return res.status(400).json({ mensaje: "nombres, apellidos, cedulaIdentidad y cargo son obligatorios" });
    }
    if (sueldo === undefined || sueldo === null || Number(sueldo) < 0) {
      return res.status(400).json({ mensaje: "sueldo es obligatorio y debe ser un numero positivo" });
    }

    const existente = await Trabajador.findOne({ cedulaIdentidad });
    if (existente) {
      return res.status(400).json({ mensaje: "Ya existe un trabajador con esa cedula" });
    }

    const nuevoTrabajador = await Trabajador.create({ nombres, apellidos, cedulaIdentidad, cargo, sueldo });
    res.status(201).json(nuevoTrabajador);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al crear trabajador", error: error.message });
  }
});

/**
 * @swagger
 * /api/trabajadores/{id}:
 *   put:
 *     summary: Actualiza los datos de un trabajador
 *     tags: [Trabajadores]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Trabajador actualizado }
 *       404: { description: Trabajador no encontrado }
 */
router.put("/:id", async (req, res) => {
  try {
    const { nombres, apellidos, cedulaIdentidad, cargo, sueldo, activo } = req.body;

    if (cedulaIdentidad) {
      const duplicado = await Trabajador.findOne({
        cedulaIdentidad,
        _id: { $ne: req.params.id },
      });
      if (duplicado) {
        return res.status(400).json({ mensaje: "Otro trabajador ya usa esa cedula" });
      }
    }

    const actualizado = await Trabajador.findByIdAndUpdate(
      req.params.id,
      { nombres, apellidos, cedulaIdentidad, cargo, sueldo, activo },
      { new: true, runValidators: true }
    );

    if (!actualizado) return res.status(404).json({ mensaje: "Trabajador no encontrado" });
    res.json(actualizado);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al actualizar trabajador", error: error.message });
  }
});

/**
 * @swagger
 * /api/trabajadores/{id}:
 *   delete:
 *     summary: Elimina un trabajador
 *     tags: [Trabajadores]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Trabajador eliminado }
 *       404: { description: Trabajador no encontrado }
 */
router.delete("/:id", async (req, res) => {
  try {
    const eliminado = await Trabajador.findByIdAndDelete(req.params.id);
    if (!eliminado) return res.status(404).json({ mensaje: "Trabajador no encontrado" });
    res.json({ mensaje: "Trabajador eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar trabajador", error: error.message });
  }
});

module.exports = router;
