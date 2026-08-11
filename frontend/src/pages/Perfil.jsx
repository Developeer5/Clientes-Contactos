import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const PERFIL_INICIAL = {
  nombre: "",
  email: "",
  telefono: "",
  cargo: "Administrador",
  biografia: "",
};

const PASSWORD_INICIAL = {
  passwordActual: "",
  passwordNueva: "",
  confirmarPassword: "",
};

export default function Perfil() {
  const {
    usuario,
    cargarPerfil,
    actualizarPerfil,
    cambiarPassword,
  } = useAuth();

  const [perfil, setPerfil] = useState(PERFIL_INICIAL);
  const [password, setPassword] = useState(PASSWORD_INICIAL);
  const [cargando, setCargando] = useState(true);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [mensaje, setMensaje] = useState({
    tipo: "",
    texto: "",
  });

  const iniciales = useMemo(() => {
    const palabras = perfil.nombre
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (palabras.length === 0) {
      return "U";
    }

    return palabras
      .slice(0, 2)
      .map((palabra) => palabra.charAt(0).toUpperCase())
      .join("");
  }, [perfil.nombre]);

  useEffect(() => {
    async function obtenerPerfil() {
      try {
        setCargando(true);

        const datos = await cargarPerfil();

        setPerfil({
          nombre: datos.nombre || "",
          email: datos.email || "",
          telefono: datos.telefono || "",
          cargo: datos.cargo || "Administrador",
          biografia: datos.biografia || "",
        });
      } catch (error) {
        setMensaje({
          tipo: "error",
          texto:
            error.response?.data?.mensaje ||
            "No se pudo cargar el perfil.",
        });
      } finally {
        setCargando(false);
      }
    }

    obtenerPerfil();
  }, [cargarPerfil]);

  useEffect(() => {
    if (!usuario) {
      return;
    }

    setPerfil({
      nombre: usuario.nombre || "",
      email: usuario.email || "",
      telefono: usuario.telefono || "",
      cargo: usuario.cargo || "Administrador",
      biografia: usuario.biografia || "",
    });
  }, [usuario]);

  const cambiarCampoPerfil = (evento) => {
    const { name, value } = evento.target;

    setPerfil((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  const cambiarCampoPassword = (evento) => {
    const { name, value } = evento.target;

    setPassword((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  const guardarPerfil = async (evento) => {
    evento.preventDefault();

    if (perfil.nombre.trim().length < 2) {
      setMensaje({
        tipo: "error",
        texto: "El nombre debe tener al menos 2 caracteres.",
      });

      return;
    }

    if (!perfil.email.trim()) {
      setMensaje({
        tipo: "error",
        texto: "El correo electrónico es obligatorio.",
      });

      return;
    }

    try {
      setGuardandoPerfil(true);
      setMensaje({
        tipo: "",
        texto: "",
      });

      const respuesta = await actualizarPerfil({
        nombre: perfil.nombre.trim(),
        email: perfil.email.trim(),
        telefono: perfil.telefono.trim(),
        cargo: perfil.cargo.trim(),
        biografia: perfil.biografia.trim(),
      });

      setMensaje({
        tipo: "exito",
        texto:
          respuesta.mensaje ||
          "Perfil actualizado correctamente.",
      });
    } catch (error) {
      setMensaje({
        tipo: "error",
        texto:
          error.response?.data?.mensaje ||
          "No se pudo actualizar el perfil.",
      });
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const guardarPassword = async (evento) => {
    evento.preventDefault();

    if (
      !password.passwordActual ||
      !password.passwordNueva ||
      !password.confirmarPassword
    ) {
      setMensaje({
        tipo: "error",
        texto: "Completa todos los campos de contraseña.",
      });

      return;
    }

    if (password.passwordNueva.length < 8) {
      setMensaje({
        tipo: "error",
        texto:
          "La nueva contraseña debe tener al menos 8 caracteres.",
      });

      return;
    }

    if (
      password.passwordNueva !== password.confirmarPassword
    ) {
      setMensaje({
        tipo: "error",
        texto: "Las contraseñas nuevas no coinciden.",
      });

      return;
    }

    try {
      setGuardandoPassword(true);
      setMensaje({
        tipo: "",
        texto: "",
      });

      const respuesta = await cambiarPassword(password);

      setPassword(PASSWORD_INICIAL);

      setMensaje({
        tipo: "exito",
        texto:
          respuesta.mensaje ||
          "Contraseña actualizada correctamente.",
      });
    } catch (error) {
      setMensaje({
        tipo: "error",
        texto:
          error.response?.data?.mensaje ||
          "No se pudo cambiar la contraseña.",
      });
    } finally {
      setGuardandoPassword(false);
    }
  };

  if (cargando) {
    return (
      <div className="dashboard-container">
        <div
          style={{
            minHeight: "300px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Cargando perfil...
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="perfil-encabezado">
        <div>
          <span className="perfil-etiqueta">
            Cuenta personal
          </span>

          <h1 className="perfil-titulo">
            Mi perfil
          </h1>

          <p className="perfil-subtitulo">
            Administra tus datos personales y la seguridad de tu cuenta.
          </p>
        </div>
      </div>

      {mensaje.texto && (
        <div
          className={
            mensaje.tipo === "exito"
              ? "mensaje-perfil mensaje-exito"
              : "mensaje-perfil mensaje-error"
          }
        >
          {mensaje.texto}
        </div>
      )}

      <div className="perfil-grid">
        <aside className="perfil-resumen">
          <div className="perfil-avatar">
            {iniciales}
          </div>

          <h2>{perfil.nombre || "Usuario"}</h2>

          <p className="perfil-cargo">
            {perfil.cargo || "Administrador"}
          </p>

          <div className="perfil-separador" />

          <div className="perfil-dato">
            <span>Correo</span>
            <strong>{perfil.email || "Sin correo"}</strong>
          </div>

          <div className="perfil-dato">
            <span>Teléfono</span>
            <strong>
              {perfil.telefono || "No especificado"}
            </strong>
          </div>

          <div className="perfil-dato">
            <span>ID de usuario</span>
            <code>{usuario?.id || "No disponible"}</code>
          </div>
        </aside>

        <main className="perfil-contenido">
          <section className="perfil-panel">
            <div className="perfil-panel-encabezado">
              <div>
                <h2>Información personal</h2>
                <p>Actualiza los datos de tu cuenta.</p>
              </div>
            </div>

            <form onSubmit={guardarPerfil}>
              <div className="perfil-form-grid">
                <div className="perfil-campo">
                  <label htmlFor="nombre">
                    Nombre completo
                  </label>

                  <input
                    id="nombre"
                    type="text"
                    name="nombre"
                    value={perfil.nombre}
                    onChange={cambiarCampoPerfil}
                    required
                  />
                </div>

                <div className="perfil-campo">
                  <label htmlFor="email">
                    Correo electrónico
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={perfil.email}
                    onChange={cambiarCampoPerfil}
                    required
                  />
                </div>

                <div className="perfil-campo">
                  <label htmlFor="telefono">
                    Teléfono
                  </label>

                  <input
                    id="telefono"
                    type="tel"
                    name="telefono"
                    value={perfil.telefono}
                    onChange={cambiarCampoPerfil}
                  />
                </div>

                <div className="perfil-campo">
                  <label htmlFor="cargo">
                    Cargo
                  </label>

                  <input
                    id="cargo"
                    type="text"
                    name="cargo"
                    value={perfil.cargo}
                    onChange={cambiarCampoPerfil}
                  />
                </div>

                <div className="perfil-campo perfil-campo-completo">
                  <label htmlFor="biografia">
                    Biografía
                  </label>

                  <textarea
                    id="biografia"
                    name="biografia"
                    rows="5"
                    value={perfil.biografia}
                    onChange={cambiarCampoPerfil}
                    maxLength={300}
                  />
                </div>
              </div>

              <div className="perfil-acciones">
                <button
                  type="submit"
                  className="btn-ui-orange"
                  disabled={guardandoPerfil}
                >
                  {guardandoPerfil
                    ? "Guardando..."
                    : "Guardar cambios"}
                </button>
              </div>
            </form>
          </section>

          <section className="perfil-panel">
            <div className="perfil-panel-encabezado">
              <div>
                <h2>Seguridad</h2>
                <p>Cambia la contraseña de acceso.</p>
              </div>
            </div>

            <form onSubmit={guardarPassword}>
              <div className="perfil-form-grid">
                <div className="perfil-campo perfil-campo-completo">
                  <label htmlFor="passwordActual">
                    Contraseña actual
                  </label>

                  <input
                    id="passwordActual"
                    type="password"
                    name="passwordActual"
                    value={password.passwordActual}
                    onChange={cambiarCampoPassword}
                    required
                  />
                </div>

                <div className="perfil-campo">
                  <label htmlFor="passwordNueva">
                    Nueva contraseña
                  </label>

                  <input
                    id="passwordNueva"
                    type="password"
                    name="passwordNueva"
                    value={password.passwordNueva}
                    onChange={cambiarCampoPassword}
                    minLength={8}
                    required
                  />
                </div>

                <div className="perfil-campo">
                  <label htmlFor="confirmarPassword">
                    Confirmar contraseña
                  </label>

                  <input
                    id="confirmarPassword"
                    type="password"
                    name="confirmarPassword"
                    value={password.confirmarPassword}
                    onChange={cambiarCampoPassword}
                    minLength={8}
                    required
                  />
                </div>
              </div>

              <div className="perfil-acciones">
                <button
                  type="submit"
                  className="btn-ui-outline"
                  disabled={guardandoPassword}
                >
                  {guardandoPassword
                    ? "Actualizando..."
                    : "Cambiar contraseña"}
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}