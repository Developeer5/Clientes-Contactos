const express = require("express");
const mongoose = require("mongoose");

const Trabajo = require("../models/Trabajo");
const Cliente = require("../models/Cliente");
const Trabajador = require("../models/Trabajador");
const verificarToken = require("../middleware/auth");

const router = express.Router();

router.use(verificarToken);

const CAMPOS_CLIENTE =
  "nombres apellidos cedulaIdentidad empresa telefono email";

const CAMPOS_TRABAJADOR =
  "nombres apellidos cargo telefono activo";

const popularTrabajo = [
  {
    path: "cliente",
    select: CAMPOS_CLIENTE,
  },
  {
    path: "trabajador",
    select: CAMPOS_TRABAJADOR,
  },
];

/*
====================================
LISTAR TRABAJOS
====================================
*/
router.get("/", async (req, res) => {
  try {
    const {
      estado,
      prioridad,
      cliente,
      trabajador,
      buscar,
      fechaDesde,
      fechaHasta,
    } = req.query;

    const filtro = {
      activo: true,
    };

    if (estado) {
      filtro.estado = estado;
    }

    if (prioridad) {
      filtro.prioridad = prioridad;
    }

    if (cliente && mongoose.isValidObjectId(cliente)) {
      filtro.cliente = cliente;
    }

    if (
      trabajador &&
      mongoose.isValidObjectId(trabajador)
    ) {
      filtro.trabajador = trabajador;
    }

    if (buscar) {
      filtro.$or = [
        {
          codigo: {
            $regex: buscar,
            $options: "i",
          },
        },
        {
          tipo: {
            $regex: buscar,
            $options: "i",
          },
        },
        {
          descripcion: {
            $regex: buscar,
            $options: "i",
          },
        },
      ];
    }

    if (fechaDesde || fechaHasta) {
      filtro.fechaInicio = {};

      if (fechaDesde) {
        filtro.fechaInicio.$gte = new Date(fechaDesde);
      }

      if (fechaHasta) {
        const fechaFinal = new Date(fechaHasta);
        fechaFinal.setHours(23, 59, 59, 999);

        filtro.fechaInicio.$lte = fechaFinal;
      }
    }

    const trabajos = await Trabajo.find(filtro)
      .populate(popularTrabajo)
      .sort({
        createdAt: -1,
      });

    res.json(trabajos);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al listar los trabajos",
      error: error.message,
    });
  }
});

/*
====================================
ESTADÍSTICAS
====================================
*/
router.get("/estadisticas/resumen", async (req, res) => {
  try {
    const [
      total,
      pendientes,
      enProgreso,
      completados,
      cancelados,
      facturacion,
    ] = await Promise.all([
      Trabajo.countDocuments({
        activo: true,
      }),

      Trabajo.countDocuments({
        activo: true,
        estado: "pendiente",
      }),

      Trabajo.countDocuments({
        activo: true,
        estado: "en_progreso",
      }),

      Trabajo.countDocuments({
        activo: true,
        estado: "completado",
      }),

      Trabajo.countDocuments({
        activo: true,
        estado: "cancelado",
      }),

      Trabajo.aggregate([
        {
          $match: {
            activo: true,
            estado: "completado",
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$costo",
            },
          },
        },
      ]),
    ]);

    res.json({
      total,
      pendientes,
      enProgreso,
      completados,
      cancelados,
      facturacion:
        facturacion.length > 0
          ? facturacion[0].total
          : 0,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al obtener estadísticas",
      error: error.message,
    });
  }
});

/*
====================================
CONSULTAR UN TRABAJO
====================================
*/
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        mensaje: "Identificador inválido",
      });
    }

    const trabajo = await Trabajo.findById(
      req.params.id
    ).populate(popularTrabajo);

    if (!trabajo || !trabajo.activo) {
      return res.status(404).json({
        mensaje: "Trabajo no encontrado",
      });
    }

    res.json(trabajo);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al consultar el trabajo",
      error: error.message,
    });
  }
});

/*
====================================
CREAR TRABAJO
====================================
*/
router.post("/", async (req, res) => {
  try {
    const {
      cliente,
      trabajador,
      tipo,
      descripcion,
      costo,
      estado,
      prioridad,
      fechaInicio,
      fechaEntrega,
      observaciones,
    } = req.body;

    if (!cliente || !tipo || !descripcion) {
      return res.status(400).json({
        mensaje:
          "Cliente, tipo y descripción son obligatorios",
      });
    }

    if (!mongoose.isValidObjectId(cliente)) {
      return res.status(400).json({
        mensaje: "El cliente seleccionado no es válido",
      });
    }

    if (
      trabajador &&
      !mongoose.isValidObjectId(trabajador)
    ) {
      return res.status(400).json({
        mensaje:
          "El trabajador seleccionado no es válido",
      });
    }

    const clienteExiste = await Cliente.findById(
      cliente
    );

    if (!clienteExiste) {
      return res.status(404).json({
        mensaje: "El cliente no existe",
      });
    }

    if (trabajador) {
      const trabajadorExiste =
        await Trabajador.findById(trabajador);

      if (!trabajadorExiste) {
        return res.status(404).json({
          mensaje: "El trabajador no existe",
        });
      }
    }

    const nuevoTrabajo = new Trabajo({
      cliente,
      trabajador: trabajador || null,
      tipo,
      descripcion,
      costo: Number(costo),
      estado: estado || "pendiente",
      prioridad: prioridad || "media",
      fechaInicio: fechaInicio || new Date(),
      fechaEntrega: fechaEntrega || null,
      observaciones: observaciones || "",
    });

    await nuevoTrabajo.save();

    await nuevoTrabajo.populate(popularTrabajo);

    res.status(201).json(nuevoTrabajo);
  } catch (error) {
    res.status(400).json({
      mensaje: "Error al crear el trabajo",
      error: error.message,
    });
  }
});

/*
====================================
ACTUALIZAR TRABAJO
====================================
*/
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        mensaje: "Identificador inválido",
      });
    }

    const datos = {
      cliente: req.body.cliente,
      trabajador: req.body.trabajador || null,
      tipo: req.body.tipo,
      descripcion: req.body.descripcion,
      costo: Number(req.body.costo),
      estado: req.body.estado,
      prioridad: req.body.prioridad,
      fechaInicio: req.body.fechaInicio,
      fechaEntrega: req.body.fechaEntrega || null,
      observaciones: req.body.observaciones || "",
    };

    if (datos.estado === "completado") {
      datos.fechaCompletado = new Date();
    }

    const actualizado =
      await Trabajo.findByIdAndUpdate(
        req.params.id,
        datos,
        {
          new: true,
          runValidators: true,
        }
      ).populate(popularTrabajo);

    if (!actualizado) {
      return res.status(404).json({
        mensaje: "Trabajo no encontrado",
      });
    }

    res.json(actualizado);
  } catch (error) {
    res.status(400).json({
      mensaje: "Error al actualizar el trabajo",
      error: error.message,
    });
  }
});

/*
====================================
CAMBIAR ESTADO RÁPIDAMENTE
====================================
*/
router.patch("/:id/estado", async (req, res) => {
  try {
    const { estado } = req.body;

    const estadosPermitidos = [
      "pendiente",
      "en_progreso",
      "completado",
      "cancelado",
    ];

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: "Estado no válido",
      });
    }

    const cambios = {
      estado,
    };

    if (estado === "completado") {
      cambios.fechaCompletado = new Date();
    }

    const actualizado =
      await Trabajo.findByIdAndUpdate(
        req.params.id,
        cambios,
        {
          new: true,
          runValidators: true,
        }
      ).populate(popularTrabajo);

    if (!actualizado) {
      return res.status(404).json({
        mensaje: "Trabajo no encontrado",
      });
    }

    res.json(actualizado);
  } catch (error) {
    res.status(400).json({
      mensaje: "Error al cambiar el estado",
      error: error.message,
    });
  }
});

/*
====================================
ELIMINAR LÓGICAMENTE
====================================
*/
router.delete("/:id", async (req, res) => {
  try {
    const eliminado =
      await Trabajo.findByIdAndUpdate(
        req.params.id,
        {
          activo: false,
        },
        {
          new: true,
        }
      );

    if (!eliminado) {
      return res.status(404).json({
        mensaje: "Trabajo no encontrado",
      });
    }

    res.json({
      mensaje: "Trabajo eliminado correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al eliminar el trabajo",
      error: error.message,
    });
  }
});

module.exports = router;