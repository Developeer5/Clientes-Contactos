const mongoose = require("mongoose");

const UsuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [
        true,
        "El nombre es obligatorio",
      ],
      trim: true,
      minlength: [
        2,
        "El nombre debe tener al menos 2 caracteres",
      ],
      maxlength: [
        80,
        "El nombre no puede superar 80 caracteres",
      ],
    },

    email: {
      type: String,
      required: [
        true,
        "El correo electrónico es obligatorio",
      ],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "El correo electrónico no tiene un formato válido",
      ],
    },

    password: {
      type: String,
      required: [
        true,
        "La contraseña es obligatoria",
      ],
    },

    telefono: {
      type: String,
      trim: true,
      default: "",
      maxlength: [
        20,
        "El teléfono no puede superar 20 caracteres",
      ],
    },

    cargo: {
      type: String,
      trim: true,
      default: "Administrador",
      maxlength: [
        60,
        "El cargo no puede superar 60 caracteres",
      ],
    },

    biografia: {
      type: String,
      trim: true,
      default: "",
      maxlength: [
        300,
        "La biografía no puede superar 300 caracteres",
      ],
    },

    activo: {
      type: Boolean,
      default: true,
    },

    ultimoAcceso: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Usuario",
  UsuarioSchema
);