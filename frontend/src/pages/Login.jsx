import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const {
    login,
    usuario,
  } = useAuth();

  const navigate = useNavigate();

  const [formulario, setFormulario] =
    useState({
      email: "",
      password: "",
    });

  const [
    mostrarPassword,
    setMostrarPassword,
  ] = useState(false);

  const [cargando, setCargando] =
    useState(false);

  const [mensaje, setMensaje] =
    useState("");

  /*
  ========================================
  REDIRIGIR SI YA EXISTE SESIÓN
  ========================================
  */
  useEffect(() => {
    if (usuario) {
      navigate("/", {
        replace: true,
      });
    }
  }, [usuario, navigate]);

  /*
  ========================================
  CAMBIAR CAMPOS
  ========================================
  */
  const cambiarCampo = (evento) => {
    const {
      name,
      value,
    } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));

    if (mensaje) {
      setMensaje("");
    }
  };

  /*
  ========================================
  INICIAR SESIÓN
  ========================================
  */
  const enviarFormulario = async (
    evento
  ) => {
    evento.preventDefault();

    const email =
      formulario.email.trim();

    if (!email) {
      setMensaje(
        "Ingresa tu correo electrónico."
      );

      return;
    }

    if (!formulario.password) {
      setMensaje(
        "Ingresa tu contraseña."
      );

      return;
    }

    try {
      setCargando(true);
      setMensaje("");

      await login(
        email,
        formulario.password
      );

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      setMensaje(
        error.response?.data?.mensaje ||
          "No se pudo iniciar sesión. Revisa tus datos."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-page">
      {/* DECORACIÓN DE FONDO */}
      <div className="login-glow login-glow-uno" />
      <div className="login-glow login-glow-dos" />
      <div className="login-grid-fondo" />

      <div className="login-layout">
        {/* PANEL DE PRESENTACIÓN */}
        <section className="login-presentacion">
          <div>
            <Link
              to="/login"
              className="login-logo"
            >
              <span className="login-logo-iniciales">
                GW
              </span>

              <span>
                Gestión Web
              </span>
            </Link>

            <div className="login-etiqueta">
              Plataforma administrativa
            </div>

            <h1>
              Gestiona tu negocio desde un solo lugar.
            </h1>

            <p className="login-descripcion">
              Administra clientes, trabajadores,
              trabajos y reportes mediante una
              plataforma centralizada, segura y
              fácil de utilizar.
            </p>

            <div className="login-beneficios">
              <article className="login-beneficio">
                <div className="login-beneficio-icono">
                  <i className="bi bi-people" />
                </div>

                <div>
                  <strong>
                    Gestión centralizada
                  </strong>

                  <span>
                    Clientes y trabajadores
                    organizados.
                  </span>
                </div>
              </article>

              <article className="login-beneficio">
                <div className="login-beneficio-icono">
                  <i className="bi bi-clipboard-data" />
                </div>

                <div>
                  <strong>
                    Seguimiento de trabajos
                  </strong>

                  <span>
                    Estados, costos y fechas en
                    tiempo real.
                  </span>
                </div>
              </article>

              <article className="login-beneficio">
                <div className="login-beneficio-icono">
                  <i className="bi bi-file-earmark-pdf" />
                </div>

                <div>
                  <strong>
                    Reportes profesionales
                  </strong>

                  <span>
                    Información lista para
                    descargar y presentar.
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div className="login-resumen">
            <div className="login-resumen-item">
              <i className="bi bi-shield-check" />

              <div>
                <strong>
                  Acceso seguro
                </strong>

                <span>
                  Sesiones protegidas con JWT
                </span>
              </div>
            </div>

            <div className="login-resumen-separador" />

            <div className="login-resumen-item">
              <i className="bi bi-database-check" />

              <div>
                <strong>
                  Datos persistentes
                </strong>

                <span>
                  Información almacenada en MongoDB
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FORMULARIO */}
        <section className="login-formulario-contenedor">
          <div className="login-formulario-panel">
            <div className="login-formulario-header">
              <div className="login-formulario-icono">
                <i className="bi bi-shield-lock" />
              </div>

              <div>
                <span>
                  Acceso administrativo
                </span>

                <h2>
                  Iniciar sesión
                </h2>

                <p>
                  Ingresa tus credenciales para
                  acceder al sistema.
                </p>
              </div>
            </div>

            {mensaje && (
              <div className="login-mensaje-error">
                <i className="bi bi-exclamation-circle" />

                <span>{mensaje}</span>

                <button
                  type="button"
                  onClick={() =>
                    setMensaje("")
                  }
                  aria-label="Cerrar mensaje"
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            )}

            <form
              onSubmit={enviarFormulario}
              className="login-formulario"
            >
              <div className="login-campo">
                <label htmlFor="email">
                  Correo electrónico
                </label>

                <div className="login-input-contenedor">
                  <i className="bi bi-envelope" />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formulario.email}
                    onChange={cambiarCampo}
                    placeholder="nombre@correo.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="login-campo">
                <div className="login-label-fila">
                  <label htmlFor="password">
                    Contraseña
                  </label>

                  <span>
                    Acceso protegido
                  </span>
                </div>

                <div className="login-input-contenedor login-password">
                  <i className="bi bi-key" />

                  <input
                    id="password"
                    type={
                      mostrarPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    value={formulario.password}
                    onChange={cambiarCampo}
                    placeholder="Ingresa tu contraseña"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setMostrarPassword(
                        (anterior) =>
                          !anterior
                      )
                    }
                    aria-label={
                      mostrarPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    <i
                      className={
                        mostrarPassword
                          ? "bi bi-eye-slash"
                          : "bi bi-eye"
                      }
                    />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-boton"
                disabled={cargando}
              >
                <span>
                  {cargando
                    ? "Validando acceso..."
                    : "Ingresar al sistema"}
                </span>

                <i
                  className={
                    cargando
                      ? "bi bi-arrow-repeat login-cargando-icono"
                      : "bi bi-arrow-right"
                  }
                />
              </button>
            </form>

            <div className="login-separador">
              <span>
                Primera vez en el sistema
              </span>
            </div>

            <p className="login-registro">
              ¿Todavía no tienes una cuenta?

              <Link to="/registro">
                Crear una cuenta
              </Link>
            </p>

            <div className="login-seguridad">
              <i className="bi bi-lock-fill" />

              <span>
                Tus credenciales se transmiten de
                forma segura.
              </span>
            </div>
          </div>

          <footer className="login-footer">
            <span>
              © 2026 Gestión Web
            </span>

            <span>
              Sistema de gestión administrativa
            </span>
          </footer>
        </section>
      </div>
    </main>
  );
}