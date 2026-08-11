const mongoose = require("mongoose");

const TrabajoSchema = new mongoose.Schema(
  {
    codigo: {
      type: String,
      unique: true,
      trim: true,
    },

    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClienteCarlos",
      required: [true, "El cliente es obligatorio"],
    },

    trabajador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trabajador",
      default: null,
    },

    tipo: {
      type: String,
      required: [true, "El tipo de trabajo es obligatorio"],
      trim: true,
      maxlength: 100,
    },

    descripcion: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
      maxlength: 500,
    },

    costo: {
      type: Number,
      required: [true, "El costo es obligatorio"],
      min: [0, "El costo no puede ser negativo"],
    },

    estado: {
      type: String,
      enum: [
        "pendiente",
        "en_progreso",
        "completado",
        "cancelado",
      ],
      default: "pendiente",
    },

    prioridad: {
      type: String,
      enum: ["baja", "media", "alta", "urgente"],
      default: "media",
    },

    fechaInicio: {
      type: Date,
      default: Date.now,
    },

    fechaEntrega: {
      type: Date,
      default: null,
    },

    fechaCompletado: {
      type: Date,
      default: null,
    },

    observaciones: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

TrabajoSchema.pre("save", async function (next) {
  if (!this.codigo) {
    const cantidad = await mongoose.model("Trabajo").countDocuments();

    this.codigo = `TRB-${String(cantidad + 1).padStart(4, "0")}`;
  }

  if (
    this.estado === "completado" &&
    !this.fechaCompletado
  ) {
    this.fechaCompletado = new Date();
  }

  next();
});

module.exports = mongoose.model("Trabajo", TrabajoSchema);