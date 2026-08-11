require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const conectarDB = require("./config/db");
const swaggerSpec = require("./swagger");
const authRoutes = require("./routes/authRoutes");
const clienteRoutes = require("./routes/clienteRoutes");
const trabajadorRoutes = require("./routes/trabajadorRoutes");
const trabajoRoutes = require("./routes/trabajoRoutes");
const reporteRoutes = require("./routes/reporteRoutes");
const configuracionRoutes = require(
  "./routes/configuracionRoutes"
);
const app = express();

app.use(cors());
app.use(express.json());

conectarDB();

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/auth", authRoutes);
app.use("/api/clientes", clienteRoutes);
app.use("/api/trabajadores", trabajadorRoutes);
app.use("/api/trabajos", trabajoRoutes);
app.use("/api/reportes", reporteRoutes);

app.use(
  "/api/configuracion",
  configuracionRoutes
);

app.get("/", (req, res) => {
  res.json({ mensaje: "API Gestion de Clientes y Contactos funcionando. Ver /api-docs" });
});

// 404: cualquier ruta que no matchee con nada de arriba
app.use((req, res) => {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// Manejador de errores general: atrapa errores no controlados de cualquier ruta
// (debe ir al final y tener 4 parametros para que Express lo reconozca como error handler)
app.use((err, req, res, next) => {
  console.error("Error no controlado:", err);

  // Errores de validacion de Mongoose
  if (err.name === "ValidationError") {
    return res.status(400).json({
      mensaje: "Error de validacion",
      detalles: Object.values(err.errors).map((e) => e.message),
    });
  }

  // Id de Mongo con formato invalido
  if (err.name === "CastError") {
    return res.status(400).json({ mensaje: "Identificador invalido" });
  }

  // Clave duplicada (unique) en Mongo
  if (err.code === 11000) {
    return res.status(400).json({ mensaje: "Ya existe un registro con ese valor unico" });
  }

  res.status(err.status || 500).json({
    mensaje: err.message || "Error interno del servidor",
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Swagger disponible en http://localhost:${PORT}/api-docs`);
});
