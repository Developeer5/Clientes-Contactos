const mongoose = require("mongoose");

// Subdocumento: cada cliente puede tener varias formas de contacto
const ContactoSchema = new mongoose.Schema({
  tipoContacto: {
    type: String,
    required: true,
    enum: ["email", "telefono", "whatsapp"],
  },
  detalle: { type: String, required: true, trim: true },
  preferido: { type: Boolean, default: false },
  fechaCreacion: { type: Date, default: Date.now },
});

// Esquema principal: ClienteCarlos (Ejercicio #4)
const ClienteSchema = new mongoose.Schema({
  cedulaIdentidad: {
    type: String,
    required: true,
    unique: true, // el cliente es unico por cedula
    trim: true,
  },
  nombres: { type: String, required: true, trim: true },
  apellidos: { type: String, required: true, trim: true },
  empresa: { type: String, trim: true },
  fechaRegistro: { type: Date, default: Date.now },
  contactos: [ContactoSchema],
});

module.exports = mongoose.model("ClienteCarlos", ClienteSchema);
