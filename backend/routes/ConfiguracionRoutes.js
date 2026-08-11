const express = require("express");

const Configuracion = require(
  "../models/Configuracion"
);

const verificarToken = require(
  "../middleware/auth"
);

const router = express.Router();

router.use(verificarToken);


router.get("/", async (req, res) => {
  try {
    let configuracion =
      await Configuracion.findOne({
        usuario: req.usuario.id,
      });

    if (!configuracion) {
      configuracion =
        await Configuracion.create({
          usuario: req.usuario.id,
        });
    }

    return res.status(200).json(
      configuracion
    );
  } catch (error) {
    console.error(
      "Error al obtener configuración:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo obtener la configuración",
      error: error.message,
    });
  }
});

router.put("/", async (req, res) => {
  try {
    const {
      nombreSistema,
      nombreEmpresa,
      moneda,
      formatoFecha,
      interfazCompacta,
      mostrarBienvenida,
      notificaciones,
      notificarPendientes,
      notificarAtrasados,
    } = req.body;

    if (
      !nombreSistema ||
      nombreSistema.trim().length < 2
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre del sistema debe tener al menos 2 caracteres",
      });
    }

    const configuracion =
      await Configuracion.findOneAndUpdate(
        {
          usuario: req.usuario.id,
        },
        {
          nombreSistema:
            nombreSistema.trim(),

          nombreEmpresa:
            nombreEmpresa?.trim() || "",

          moneda: moneda || "USD",

          formatoFecha:
            formatoFecha || "dd/mm/yyyy",

          interfazCompacta:
            Boolean(interfazCompacta),

          mostrarBienvenida:
            Boolean(mostrarBienvenida),

          notificaciones:
            Boolean(notificaciones),

          notificarPendientes:
            Boolean(notificarPendientes),

          notificarAtrasados:
            Boolean(notificarAtrasados),
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

    return res.status(200).json({
      mensaje:
        "Configuración guardada correctamente",
      configuracion,
    });
  } catch (error) {
    console.error(
      "Error al guardar configuración:",
      error
    );

    return res.status(400).json({
      mensaje:
        "No se pudo guardar la configuración",
      error: error.message,
    });
  }
});

/*
========================================
RESTAURAR CONFIGURACIÓN
DELETE /api/configuracion
========================================
*/
router.delete("/", async (req, res) => {
  try {
    await Configuracion.findOneAndDelete({
      usuario: req.usuario.id,
    });

    const configuracion =
      await Configuracion.create({
        usuario: req.usuario.id,
      });

    return res.status(200).json({
      mensaje:
        "Configuración restaurada correctamente",
      configuracion,
    });
  } catch (error) {
    console.error(
      "Error al restaurar configuración:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo restaurar la configuración",
      error: error.message,
    });
  }
});

module.exports = router;