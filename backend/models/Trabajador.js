const mongoose = require("mongoose");

// Trabajador: empleado que ejecuta trabajos para los clientes.
// Es una colección propia (no un subdocumento) porque un mismo trabajador
// participa de muchos trabajos: relación uno (Trabajador) a muchos (Trabajo).
const TrabajadorSchema = new mongoose.Schema({
  nombres: { type: String, required: true, trim: true },
  apellidos: { type: String, required: true, trim: true },
  cedulaIdentidad: { type: String, required: true, unique: true, trim: true },
  cargo: { type: String, required: true, trim: true },
  sueldo: { type: Number, required: true, min: 0 },
  fechaContratacion: { type: Date, default: Date.now },
  activo: { type: Boolean, default: true },
});

module.exports = mongoose.model("Trabajador", TrabajadorSchema);
