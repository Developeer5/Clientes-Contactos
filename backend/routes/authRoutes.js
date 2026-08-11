const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Usuario = require("../models/Usuario");
const verificarToken = require("../middleware/auth");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*
========================================
VALIDAR CONTRASEÑA
========================================
*/
function validarPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres";
  }

  if (!/[a-zA-Z]/.test(password)) {
    return "La contraseña debe incluir al menos una letra";
  }

  if (!/[0-9]/.test(password)) {
    return "La contraseña debe incluir al menos un número";
  }

  return null;
}

/*
========================================
GENERAR TOKEN
========================================
*/
function generarToken(usuario) {
  return jwt.sign(
    {
      id: usuario._id,
      email: usuario.email,
      nombre: usuario.nombre,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "8h",
    }
  );
}

/*
========================================
FORMATEAR USUARIO
========================================
*/
function formatearUsuario(usuario) {
  return {
    id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    telefono: usuario.telefono || "",
    cargo: usuario.cargo || "Administrador",
    biografia: usuario.biografia || "",
    activo: usuario.activo,
    ultimoAcceso: usuario.ultimoAcceso,
    createdAt: usuario.createdAt,
    updatedAt: usuario.updatedAt,
  };
}

/**
 * @swagger
 * tags:
 *   name: Autenticacion
 *   description: Registro, acceso y administración del perfil
 */

/**
 * @swagger
 * /api/auth/registrar:
 *   post:
 *     summary: Registra un nuevo usuario
 *     tags: [Autenticacion]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, email, password]
 *             properties:
 *               nombre: { type: string, example: "Juan Perez" }
 *               email: { type: string, example: "juan@correo.com" }
 *               password: { type: string, example: "Clave1234" }
 *               telefono: { type: string, example: "0999999999" }
 *               cargo: { type: string, example: "Administrador" }
 *     responses:
 *       201: { description: Usuario registrado correctamente }
 *       400: { description: Datos invalidos o usuario ya existe }
 */
router.post("/registrar", async (req, res) => {
  try {
    const {
      nombre,
      email,
      password,
      telefono,
      cargo,
    } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        mensaje:
          "Nombre, correo electrónico y contraseña son obligatorios",
      });
    }

    if (
      typeof nombre !== "string" ||
      nombre.trim().length < 2
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre debe tener al menos 2 caracteres",
      });
    }

    if (
      typeof email !== "string" ||
      !EMAIL_REGEX.test(email.trim())
    ) {
      return res.status(400).json({
        mensaje:
          "El correo electrónico no tiene un formato válido",
      });
    }

    const errorPassword = validarPassword(password);

    if (errorPassword) {
      return res.status(400).json({
        mensaje: errorPassword,
      });
    }

    const emailNormalizado = email
      .toLowerCase()
      .trim();

    const usuarioExistente = await Usuario.findOne({
      email: emailNormalizado,
    });

    if (usuarioExistente) {
      return res.status(400).json({
        mensaje:
          "Ya existe un usuario con ese correo electrónico",
      });
    }

    const passwordHash = await bcrypt.hash(
      password,
      10
    );

    const nuevoUsuario = await Usuario.create({
      nombre: nombre.trim(),
      email: emailNormalizado,
      password: passwordHash,
      telefono: telefono?.trim() || "",
      cargo: cargo?.trim() || "Administrador",
      activo: true,
    });

    return res.status(201).json({
      mensaje: "Usuario registrado correctamente",
      usuario: formatearUsuario(nuevoUsuario),
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al registrar el usuario",
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Inicia sesión y devuelve un token JWT
 *     tags: [Autenticacion]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "juan@correo.com" }
 *               password: { type: string, example: "Clave1234" }
 *     responses:
 *       200: { description: Login exitoso, devuelve token }
 *       401: { description: Credenciales invalidas }
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        mensaje:
          "El correo electrónico y la contraseña son obligatorios",
      });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        mensaje:
          "El correo electrónico no tiene un formato válido",
      });
    }

    const usuario = await Usuario.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!usuario) {
      return res.status(401).json({
        mensaje:
          "El correo electrónico o la contraseña son incorrectos",
      });
    }

    if (usuario.activo === false) {
      return res.status(403).json({
        mensaje:
          "Esta cuenta se encuentra desactivada",
      });
    }

    const passwordValido = await bcrypt.compare(
      password,
      usuario.password
    );

    if (!passwordValido) {
      return res.status(401).json({
        mensaje:
          "El correo electrónico o la contraseña son incorrectos",
      });
    }

    usuario.ultimoAcceso = new Date();
    await usuario.save();

    const token = generarToken(usuario);

    return res.json({
      mensaje: "Inicio de sesión exitoso",
      token,
      usuario: formatearUsuario(usuario),
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: "Error al iniciar sesión",
      error: error.message,
    });
  }
});

/*
========================================
OBTENER PERFIL ACTUAL
========================================
*/
router.get(
  "/perfil",
  verificarToken,
  async (req, res) => {
    try {
      const usuario = await Usuario.findById(
        req.usuario.id
      ).select("-password");

      if (!usuario) {
        return res.status(404).json({
          mensaje: "Usuario no encontrado",
        });
      }

      if (usuario.activo === false) {
        return res.status(403).json({
          mensaje:
            "La cuenta del usuario está desactivada",
        });
      }

      return res.json(
        formatearUsuario(usuario)
      );
    } catch (error) {
      return res.status(500).json({
        mensaje: "Error al obtener el perfil",
        error: error.message,
      });
    }
  }
);

/*
========================================
ACTUALIZAR PERFIL
========================================
*/
router.put(
  "/perfil",
  verificarToken,
  async (req, res) => {
    try {
      const {
        nombre,
        email,
        telefono,
        cargo,
        biografia,
      } = req.body;

      if (
        !nombre ||
        typeof nombre !== "string" ||
        nombre.trim().length < 2
      ) {
        return res.status(400).json({
          mensaje:
            "El nombre debe tener al menos 2 caracteres",
        });
      }

      if (
        !email ||
        typeof email !== "string" ||
        !EMAIL_REGEX.test(email.trim())
      ) {
        return res.status(400).json({
          mensaje:
            "El correo electrónico no es válido",
        });
      }

      const emailNormalizado = email
        .toLowerCase()
        .trim();

      const correoUtilizado =
        await Usuario.findOne({
          email: emailNormalizado,
          _id: {
            $ne: req.usuario.id,
          },
        });

      if (correoUtilizado) {
        return res.status(400).json({
          mensaje:
            "El correo electrónico ya pertenece a otro usuario",
        });
      }

      const usuario =
        await Usuario.findByIdAndUpdate(
          req.usuario.id,
          {
            nombre: nombre.trim(),
            email: emailNormalizado,
            telefono: telefono?.trim() || "",
            cargo:
              cargo?.trim() || "Administrador",
            biografia:
              biografia?.trim() || "",
          },
          {
            new: true,
            runValidators: true,
          }
        ).select("-password");

      if (!usuario) {
        return res.status(404).json({
          mensaje: "Usuario no encontrado",
        });
      }

      const token = generarToken(usuario);

      return res.json({
        mensaje:
          "Perfil actualizado correctamente",
        token,
        usuario: formatearUsuario(usuario),
      });
    } catch (error) {
      return res.status(400).json({
        mensaje:
          "No se pudo actualizar el perfil",
        error: error.message,
      });
    }
  }
);

/*
========================================
CAMBIAR CONTRASEÑA
========================================
*/
router.put(
  "/cambiar-password",
  verificarToken,
  async (req, res) => {
    try {
      const {
        passwordActual,
        passwordNueva,
        confirmarPassword,
      } = req.body;

      if (
        !passwordActual ||
        !passwordNueva ||
        !confirmarPassword
      ) {
        return res.status(400).json({
          mensaje:
            "Todos los campos de contraseña son obligatorios",
        });
      }

      if (
        passwordNueva !== confirmarPassword
      ) {
        return res.status(400).json({
          mensaje:
            "La nueva contraseña y su confirmación no coinciden",
        });
      }

      const errorPassword =
        validarPassword(passwordNueva);

      if (errorPassword) {
        return res.status(400).json({
          mensaje: errorPassword,
        });
      }

      const usuario =
        await Usuario.findById(
          req.usuario.id
        );

      if (!usuario) {
        return res.status(404).json({
          mensaje: "Usuario no encontrado",
        });
      }

      const passwordActualValido =
        await bcrypt.compare(
          passwordActual,
          usuario.password
        );

      if (!passwordActualValido) {
        return res.status(400).json({
          mensaje:
            "La contraseña actual es incorrecta",
        });
      }

      const esMismaPassword =
        await bcrypt.compare(
          passwordNueva,
          usuario.password
        );

      if (esMismaPassword) {
        return res.status(400).json({
          mensaje:
            "La nueva contraseña debe ser diferente a la actual",
        });
      }

      usuario.password = await bcrypt.hash(
        passwordNueva,
        10
      );

      await usuario.save();

      return res.json({
        mensaje:
          "Contraseña actualizada correctamente",
      });
    } catch (error) {
      return res.status(500).json({
        mensaje:
          "No se pudo cambiar la contraseña",
        error: error.message,
      });
    }
  }
);

/*
========================================
VALIDAR SESIÓN
========================================
*/
router.get(
  "/validar-sesion",
  verificarToken,
  async (req, res) => {
    try {
      const usuario = await Usuario.findById(
        req.usuario.id
      ).select("-password");

      if (!usuario || usuario.activo === false) {
        return res.status(401).json({
          mensaje: "Sesión no válida",
        });
      }

      return res.json({
        valida: true,
        usuario: formatearUsuario(usuario),
      });
    } catch (error) {
      return res.status(500).json({
        mensaje:
          "No se pudo validar la sesión",
        error: error.message,
      });
    }
  }
);

module.exports = router;