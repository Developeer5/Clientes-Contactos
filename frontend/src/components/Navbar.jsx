import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";

export default function Navbar() {
  const {
    usuario,
    cerrarSesion,
    logout,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] =
    useState(false);

  const [
    nombreSistema,
    setNombreSistema,
  ] = useState(
    () =>
      localStorage.getItem(
        "nombreSistema"
      ) || "Gestión Web"
  );

  /*
  ========================================
  DETECTAR SCROLL
  ========================================
  */
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true,
      }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  /*
  ========================================
  ACTUALIZAR NOMBRE DEL SISTEMA
  ========================================
  */
  useEffect(() => {
    const actualizarConfiguracion = (
      evento
    ) => {
      const nuevoNombre =
        evento.detail?.nombreSistema ||
        localStorage.getItem(
          "nombreSistema"
        ) ||
        "Gestión Web";

      setNombreSistema(nuevoNombre);
    };

    window.addEventListener(
      "configuracionActualizada",
      actualizarConfiguracion
    );

    return () => {
      window.removeEventListener(
        "configuracionActualizada",
        actualizarConfiguracion
      );
    };
  }, []);

  /*
  ========================================
  OCULTAR NAVBAR EN LOGIN Y REGISTRO
  ========================================
  */
  const esRutaPublica =
    location.pathname === "/login" ||
    location.pathname === "/registro";

  if (esRutaPublica) {
    return null;
  }

  /*
  ========================================
  CERRAR SESIÓN
  ========================================
  */
  const handleLogout = () => {
    if (
      typeof cerrarSesion === "function"
    ) {
      cerrarSesion();
    } else if (
      typeof logout === "function"
    ) {
      logout();
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
    }

    navigate("/login", {
      replace: true,
    });
  };

  const headerStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    zIndex: 1000,

    transition:
      "background-color 0.3s ease, border-color 0.3s ease, padding 0.3s ease",

    padding: scrolled
      ? "0.8rem 2rem"
      : "1.2rem 2rem",

    backgroundColor: scrolled
      ? "var(--bento-card-light)"
      : "rgba(10, 12, 17, 0.94)",

    borderBottom:
      "1px solid var(--border-subtle)",

    backdropFilter: "blur(10px)",
  };

  const enlaces = [
    {
      to: "/",
      label: "INICIO",
      end: true,
    },
    {
      to: "/clientes",
      label: "CLIENTES",
    },
    {
      to: "/trabajos",
      label: "TRABAJOS",
    },
    {
      to: "/trabajadores",
      label: "TRABAJADORES",
    },
    {
      to: "/reportes",
      label: "REPORTES",
    },
    {
      to: "/perfil",
      label: "PERFIL",
    },
    {
      to: "/configuracion",
      label: "CONFIGURACIÓN",
    },
  ];

  return (
    <>
      <header style={headerStyle}>
        <div
          className="d-flex align-items-center justify-content-between"
          style={{
            maxWidth: "1600px",
            margin: "0 auto",
            gap: "1.5rem",
          }}
        >
          {/* MARCA */}
          <Link
            to="/"
            className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
          >
            <span
              className="fw-bold fs-5 text-white"
              style={{
                letterSpacing: "-0.5px",
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  color:
                    "var(--brand-orange)",
                }}
              >
                G
              </span>

              W{" "}

              <span
                className="fw-normal"
                style={{
                  opacity: 0.85,
                  fontSize: "0.95rem",
                }}
              >
                {nombreSistema}
              </span>
            </span>
          </Link>

          {/* NAVEGACIÓN */}
          <nav className="d-none d-lg-flex align-items-center gap-1">
            {enlaces.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className="text-decoration-none px-3 py-2 fw-semibold text-uppercase position-relative"
                style={({ isActive }) => ({
                  color: isActive
                    ? "#ffffff"
                    : "var(--text-muted)",

                  backgroundColor:
                    isActive
                      ? "rgba(255,255,255,0.08)"
                      : "transparent",

                  borderRadius: "6px",
                  fontSize: "0.8rem",
                  letterSpacing: "1px",

                  transition:
                    "all 0.2s ease-in-out",
                })}
              >
                {({ isActive }) => (
                  <>
                    <span
                      style={{
                        color: isActive
                          ? "#ffffff"
                          : "var(--text-muted)",

                        transition:
                          "color 0.2s ease",
                      }}
                    >
                      {link.label}
                    </span>

                    <span
                      className="riot-line"
                      style={{
                        position: "absolute",
                        bottom: "-2px",
                        left: "10px",
                        right: "10px",
                        height: "2.5px",

                        backgroundColor:
                          "var(--brand-orange)",

                        borderRadius: "2px",

                        transform: isActive
                          ? "scaleX(1)"
                          : "scaleX(0)",

                        transition:
                          "transform 0.25s ease-in-out",

                        transformOrigin:
                          "center",
                      }}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* USUARIO */}
          <div className="d-flex align-items-center gap-3">
            {usuario && (
              <Link
                to="/perfil"
                className="d-none d-md-flex align-items-center gap-2 px-3 py-2 text-decoration-none"
                style={{
                  backgroundColor:
                    "#161b22",

                  border:
                    "1px solid var(--border-subtle)",

                  borderRadius: "6px",
                }}
              >
                <i
                  className="bi bi-person-fill"
                  style={{
                    color:
                      "var(--brand-orange)",

                    fontSize: "1rem",
                  }}
                />

                <span
                  className="fw-medium"
                  style={{
                    fontSize: "0.85rem",
                    color: "#c9d1d9",
                  }}
                >
                  {usuario.nombre ||
                    "Usuario"}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="btn d-flex align-items-center gap-2 px-3 py-2"
              style={{
                backgroundColor:
                  "transparent",

                border:
                  "1px solid var(--border-subtle)",

                color:
                  "var(--text-muted)",

                borderRadius: "6px",
                fontSize: "0.85rem",

                transition:
                  "all 0.2s ease",
              }}
              onMouseEnter={(evento) => {
                evento.currentTarget.style.borderColor =
                  "var(--brand-orange)";

                evento.currentTarget.style.color =
                  "#ffffff";

                evento.currentTarget.style.backgroundColor =
                  "rgba(238, 108, 77, 0.05)";
              }}
              onMouseLeave={(evento) => {
                evento.currentTarget.style.borderColor =
                  "var(--border-subtle)";

                evento.currentTarget.style.color =
                  "var(--text-muted)";

                evento.currentTarget.style.backgroundColor =
                  "transparent";
              }}
            >
              <i
                className="bi bi-box-arrow-right"
                style={{
                  fontSize: "0.95rem",
                }}
              />

              <span className="d-none d-sm-inline">
                Cerrar sesión
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ESPACIO PARA EL HEADER FIJO */}
      <div
        style={{
          height: scrolled
            ? "73px"
            : "85px",
        }}
      />
    </>
  );
}