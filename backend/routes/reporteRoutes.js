const express = require("express");
const Trabajo = require("../models/Trabajo");
const Trabajador = require("../models/Trabajador");
const verificarToken = require("../middleware/auth");

const router = express.Router();

router.use(verificarToken);

/**
 * @swagger
 * tags:
 *   name: Reportes
 *   description: Estadisticas agregadas sobre clientes, trabajadores y trabajos (requiere token JWT)
 */

/**
 * @swagger
 * /api/reportes/facturacion-por-cliente:
 *   get:
 *     summary: Suma el costo de los trabajos agrupado por cliente (join con $lookup)
 *     tags: [Reportes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Totales por cliente }
 */
router.get("/facturacion-por-cliente", async (req, res) => {
  try {
    const resultado = await Trabajo.aggregate([
      {
        $group: {
          _id: "$cliente",
          totalFacturado: { $sum: "$costo" },
          cantidadTrabajos: { $sum: 1 },
        },
      },
      {
        // join manual con la coleccion de clientes (equivalente a un INNER JOIN)
        $lookup: {
          from: "clientecarlos",
          localField: "_id",
          foreignField: "_id",
          as: "cliente",
        },
      },
      { $unwind: "$cliente" },
      {
        $project: {
          _id: 0,
          clienteId: "$cliente._id",
          nombreCliente: { $concat: ["$cliente.nombres", " ", "$cliente.apellidos"] },
          empresa: "$cliente.empresa",
          cantidadTrabajos: 1,
          totalFacturado: 1,
        },
      },
      { $sort: { totalFacturado: -1 } },
    ]);

    res.json(resultado);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al generar el reporte", error: error.message });
  }
});

/**
 * @swagger
 * /api/reportes/nomina-por-cargo:
 *   get:
 *     summary: Suma los sueldos de los trabajadores agrupados por cargo
 *     tags: [Reportes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Totales por cargo }
 */
router.get("/nomina-por-cargo", async (req, res) => {
  try {
    const resultado = await Trabajador.aggregate([
      { $match: { activo: true } },
      {
        $group: {
          _id: "$cargo",
          cantidadTrabajadores: { $sum: 1 },
          nominaTotal: { $sum: "$sueldo" },
          sueldoPromedio: { $avg: "$sueldo" },
        },
      },
      {
        $project: {
          _id: 0,
          cargo: "$_id",
          cantidadTrabajadores: 1,
          nominaTotal: 1,
          sueldoPromedio: { $round: ["$sueldoPromedio", 2] },
        },
      },
      { $sort: { nominaTotal: -1 } },
    ]);

    res.json(resultado);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al generar el reporte", error: error.message });
  }
});

/**
 * @swagger
 * /api/reportes/trabajos-por-estado:
 *   get:
 *     summary: Cuenta cuantos trabajos hay en cada estado
 *     tags: [Reportes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Cantidad de trabajos por estado }
 */
router.get("/trabajos-por-estado", async (req, res) => {
  try {
    const resultado = await Trabajo.aggregate([
      { $group: { _id: "$estado", cantidad: { $sum: 1 }, costoTotal: { $sum: "$costo" } } },
      { $project: { _id: 0, estado: "$_id", cantidad: 1, costoTotal: 1 } },
      { $sort: { estado: 1 } },
    ]);

    res.json(resultado);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al generar el reporte", error: error.message });
  }
});

/**
 * @swagger
 * /api/reportes/resumen:
 *   get:
 *     summary: Numeros generales del sistema para el dashboard
 *     tags: [Reportes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Resumen general }
 */
router.get("/resumen", async (req, res) => {
  try {
    const [totales] = await Trabajo.aggregate([
      {
        $group: {
          _id: null,
          totalTrabajos: { $sum: 1 },
          facturacionTotal: { $sum: "$costo" },
        },
      },
    ]);

    const ClienteCarlos = require("../models/Cliente");
    const [totalClientes, totalTrabajadores] = await Promise.all([
      ClienteCarlos.countDocuments(),
      Trabajador.countDocuments({ activo: true }),
    ]);

    res.json({
      totalClientes,
      totalTrabajadores,
      totalTrabajos: totales?.totalTrabajos || 0,
      facturacionTotal: totales?.facturacionTotal || 0,
    });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al generar el resumen", error: error.message });
  }
});

/**
 * @swagger
 * /api/reportes/trabajos.csv:
 *   get:
 *     summary: Exporta todos los trabajos (con cliente y trabajador) como CSV
 *     tags: [Reportes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Archivo CSV }
 */
router.get("/trabajos.csv", async (req, res) => {
  try {
    const trabajos = await Trabajo.find()
      .populate("cliente", "nombres apellidos")
      .populate("trabajador", "nombres apellidos")
      .sort({ fechaInicio: -1 });

    const encabezado = "descripcion,cliente,trabajador,costo,estado,fechaInicio\n";
    const filas = trabajos
      .map((t) => {
        const cliente = t.cliente ? `${t.cliente.nombres} ${t.cliente.apellidos}` : "N/D";
        const trabajador = t.trabajador ? `${t.trabajador.nombres} ${t.trabajador.apellidos}` : "N/D";
        const descripcion = `"${(t.descripcion || "").replace(/"/g, '""')}"`;
        const fecha = t.fechaInicio ? t.fechaInicio.toISOString().slice(0, 10) : "";
        return `${descripcion},${cliente},${trabajador},${t.costo},${t.estado},${fecha}`;
      })
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=trabajos.csv");
    res.send(encabezado + filas);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al exportar CSV", error: error.message });
  }
});

module.exports = router;
