const jwt = require("jsonwebtoken");

function verificarToken(req, res, next) {
  try {
    const authHeader =
      req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        mensaje:
          "No se proporcionó un token de acceso",
      });
    }

    const partes = authHeader.split(" ");

    if (
      partes.length !== 2 ||
      partes[0] !== "Bearer"
    ) {
      return res.status(401).json({
        mensaje:
          "El formato del token no es válido",
      });
    }

    const token = partes[1];

    if (!token) {
      return res.status(401).json({
        mensaje:
          "No se proporcionó un token válido",
      });
    }

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuario = {
      id: payload.id,
      email: payload.email,
      nombre: payload.nombre,
    };

    next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        mensaje:
          "La sesión ha expirado. Inicia sesión nuevamente",
      });
    }

    return res.status(401).json({
      mensaje:
        "El token es inválido o está dañado",
    });
  }
}

module.exports = verificarToken;
