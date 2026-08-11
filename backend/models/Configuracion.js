const mongoose = require("mongoose");

const ConfiguracionSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
      unique: true,
    },

    nombreSistema: {
      type: String,
      trim: true,
      default: "Gestión Web",
      maxlength: 60,
    },

    nombreEmpresa: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    moneda: {
      type: String,
      enum: ["USD", "EUR", "COP", "MXN"],
      default: "USD",
    },

    formatoFecha: {
      type: String,
      enum: ["dd/mm/yyyy", "mm/dd/yyyy", "yyyy-mm-dd"],
      default: "dd/mm/yyyy",
    },

    interfazCompacta: {
      type: Boolean,
      default: false,
    },

    mostrarBienvenida: {
      type: Boolean,
      default: true,
    },

    notificaciones: {
      type: Boolean,
      default: true,
    },

    notificarPendientes: {
      type: Boolean,
      default: true,
    },

    notificarAtrasados: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Configuracion",
  ConfiguracionSchema
);