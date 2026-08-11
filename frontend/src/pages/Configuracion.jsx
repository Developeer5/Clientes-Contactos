import {
  useEffect,
  useState,
} from "react";

import api from "../api/axios";

const CONFIGURACION_INICIAL = {
  nombreSistema: "Gestión Web",
  nombreEmpresa: "",
  moneda: "USD",
  formatoFecha: "dd/mm/yyyy",
  interfazCompacta: false,
  mostrarBienvenida: true,
  notificaciones: true,
  notificarPendientes: true,
  notificarAtrasados: true,
};

function aplicarConfiguracion(datos) {
  localStorage.setItem(
    "configuracionSistema",
    JSON.stringify(datos)
  );

  localStorage.setItem(
    "nombreSistema",
    datos.nombreSistema
  );

  document.body.classList.toggle(
    "interfaz-compacta",
    Boolean(datos.interfazCompacta)
  );

  window.dispatchEvent(
    new CustomEvent(
      "configuracionActualizada",
      {
        detail: datos,
      }
    )
  );
}

export default function Configuracion() {
  const [
    configuracion,
    setConfiguracion,
  ] = useState(CONFIGURACION_INICIAL);

  const [cargando, setCargando] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  const [mensaje, setMensaje] =
    useState({
      tipo: "",
      texto: "",
    });

  /*
  ========================================
  CARGAR CONFIGURACIÓN
  ========================================
  */
  useEffect(() => {
    async function cargarConfiguracion() {
      try {
        setCargando(true);

        const { data } = await api.get(
          "/configuracion"
        );

        const datos = {
          ...CONFIGURACION_INICIAL,
          ...data,
        };

        setConfiguracion(datos);
        aplicarConfiguracion(datos);
      } catch (error) {
        setMensaje({
          tipo: "error",
          texto:
            error.response?.data?.mensaje ||
            "No se pudo cargar la configuración.",
        });
      } finally {
        setCargando(false);
      }
    }

    cargarConfiguracion();
  }, []);

  /*
  ========================================
  CAMBIAR CAMPOS
  ========================================
  */
  const cambiarCampo = (evento) => {
    const {
      name,
      value,
      type,
      checked,
    } = evento.target;

    const nuevoValor =
      type === "checkbox"
        ? checked
        : value;

    setConfiguracion((anterior) => {
      const actualizada = {
        ...anterior,
        [name]: nuevoValor,
      };

      aplicarConfiguracion(actualizada);

      return actualizada;
    });
  };

  /*
  ========================================
  GUARDAR
  ========================================
  */
  const guardarConfiguracion = async (
    evento
  ) => {
    evento.preventDefault();

    if (
      configuracion.nombreSistema
        .trim()
        .length < 2
    ) {
      setMensaje({
        tipo: "error",
        texto:
          "El nombre del sistema debe tener al menos 2 caracteres.",
      });

      return;
    }

    try {
      setGuardando(true);

      setMensaje({
        tipo: "",
        texto: "",
      });

      const { data } = await api.put(
        "/configuracion",
        configuracion
      );

      setConfiguracion(
        data.configuracion
      );

      aplicarConfiguracion(
        data.configuracion
      );

      setMensaje({
        tipo: "exito",
        texto: data.mensaje,
      });
    } catch (error) {
      setMensaje({
        tipo: "error",
        texto:
          error.response?.data?.mensaje ||
          "No se pudo guardar la configuración.",
      });
    } finally {
      setGuardando(false);
    }
  };

  /*
  ========================================
  RESTAURAR
  ========================================
  */
  const restaurarConfiguracion =
    async () => {
      const confirmar = window.confirm(
        "¿Deseas restaurar la configuración original?"
      );

      if (!confirmar) {
        return;
      }

      try {
        const { data } =
          await api.delete(
            "/configuracion"
          );

        setConfiguracion(
          data.configuracion
        );

        aplicarConfiguracion(
          data.configuracion
        );

        setMensaje({
          tipo: "exito",
          texto: data.mensaje,
        });
      } catch (error) {
        setMensaje({
          tipo: "error",
          texto:
            error.response?.data?.mensaje ||
            "No se pudo restaurar la configuración.",
        });
      }
    };

  if (cargando) {
    return (
      <div className="dashboard-container">
        <div className="config-cargando">
          Cargando configuración...
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* ENCABEZADO */}
      <div className="config-encabezado">
        <div>
          <span className="config-etiqueta">
            Preferencias del sistema
          </span>

          <h1 className="config-titulo">
            Configuración
          </h1>

          <p className="config-subtitulo">
            Personaliza el funcionamiento
            de la plataforma sin modificar
            su diseño principal.
          </p>
        </div>
      </div>

      {/* MENSAJE */}
      {mensaje.texto && (
        <div
          className={
            mensaje.tipo === "exito"
              ? "mensaje-config mensaje-config-exito"
              : "mensaje-config mensaje-config-error"
          }
        >
          <span>{mensaje.texto}</span>

          <button
            type="button"
            onClick={() =>
              setMensaje({
                tipo: "",
                texto: "",
              })
            }
          >
            ×
          </button>
        </div>
      )}

      <form
        onSubmit={guardarConfiguracion}
      >
        <div className="config-grid">
          <main className="config-contenido">
            {/* INFORMACIÓN GENERAL */}
            <section className="config-panel">
              <div className="config-panel-header">
                <div className="config-icono">
                  <i className="bi bi-sliders" />
                </div>

                <div>
                  <h2>
                    Información general
                  </h2>

                  <p>
                    Configura los datos
                    principales del sistema.
                  </p>
                </div>
              </div>

              <div className="config-form-grid">
                <div className="config-campo">
                  <label
                    htmlFor="nombreSistema"
                  >
                    Nombre del sistema
                  </label>

                  <input
                    id="nombreSistema"
                    type="text"
                    name="nombreSistema"
                    value={
                      configuracion.nombreSistema
                    }
                    onChange={cambiarCampo}
                    maxLength={60}
                    required
                  />
                </div>

                <div className="config-campo">
                  <label
                    htmlFor="nombreEmpresa"
                  >
                    Nombre de la empresa
                  </label>

                  <input
                    id="nombreEmpresa"
                    type="text"
                    name="nombreEmpresa"
                    value={
                      configuracion.nombreEmpresa
                    }
                    onChange={cambiarCampo}
                    maxLength={100}
                    placeholder="Nombre opcional"
                  />
                </div>

                <div className="config-campo">
                  <label htmlFor="moneda">
                    Moneda
                  </label>

                  <select
                    id="moneda"
                    name="moneda"
                    value={
                      configuracion.moneda
                    }
                    onChange={cambiarCampo}
                  >
                    <option value="USD">
                      USD - Dólar
                    </option>

                    <option value="EUR">
                      EUR - Euro
                    </option>

                    <option value="COP">
                      COP - Peso colombiano
                    </option>

                    <option value="MXN">
                      MXN - Peso mexicano
                    </option>
                  </select>
                </div>

                <div className="config-campo">
                  <label
                    htmlFor="formatoFecha"
                  >
                    Formato de fecha
                  </label>

                  <select
                    id="formatoFecha"
                    name="formatoFecha"
                    value={
                      configuracion.formatoFecha
                    }
                    onChange={cambiarCampo}
                  >
                    <option value="dd/mm/yyyy">
                      Día / Mes / Año
                    </option>

                    <option value="mm/dd/yyyy">
                      Mes / Día / Año
                    </option>

                    <option value="yyyy-mm-dd">
                      Año - Mes - Día
                    </option>
                  </select>
                </div>
              </div>
            </section>

            {/* INTERFAZ */}
            <section className="config-panel">
              <div className="config-panel-header">
                <div className="config-icono">
                  <i className="bi bi-window" />
                </div>

                <div>
                  <h2>
                    Comportamiento de la interfaz
                  </h2>

                  <p>
                    Activa opciones útiles sin
                    cambiar el estilo visual.
                  </p>
                </div>
              </div>

              <div className="config-opciones">
                <label className="config-switch">
                  <div>
                    <strong>
                      Interfaz compacta
                    </strong>

                    <span>
                      Reduce espacios y tamaños
                      dentro de las tarjetas.
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    name="interfazCompacta"
                    checked={
                      configuracion.interfazCompacta
                    }
                    onChange={cambiarCampo}
                  />

                  <span className="config-slider" />
                </label>

                <label className="config-switch">
                  <div>
                    <strong>
                      Mostrar bienvenida
                    </strong>

                    <span>
                      Muestra el saludo principal
                      en la pantalla Inicio.
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    name="mostrarBienvenida"
                    checked={
                      configuracion.mostrarBienvenida
                    }
                    onChange={cambiarCampo}
                  />

                  <span className="config-slider" />
                </label>
              </div>
            </section>

            {/* NOTIFICACIONES */}
            <section className="config-panel">
              <div className="config-panel-header">
                <div className="config-icono">
                  <i className="bi bi-bell" />
                </div>

                <div>
                  <h2>Notificaciones</h2>

                  <p>
                    Selecciona qué avisos debe
                    mostrar el sistema.
                  </p>
                </div>
              </div>

              <div className="config-opciones">
                <label className="config-switch">
                  <div>
                    <strong>
                      Notificaciones generales
                    </strong>

                    <span>
                      Activa o desactiva todos
                      los avisos del sistema.
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    name="notificaciones"
                    checked={
                      configuracion.notificaciones
                    }
                    onChange={cambiarCampo}
                  />

                  <span className="config-slider" />
                </label>

                <label className="config-switch">
                  <div>
                    <strong>
                      Trabajos pendientes
                    </strong>

                    <span>
                      Avisa cuando existan
                      trabajos sin completar.
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    name="notificarPendientes"
                    checked={
                      configuracion.notificarPendientes
                    }
                    onChange={cambiarCampo}
                    disabled={
                      !configuracion.notificaciones
                    }
                  />

                  <span className="config-slider" />
                </label>

                <label className="config-switch">
                  <div>
                    <strong>
                      Trabajos atrasados
                    </strong>

                    <span>
                      Avisa cuando se haya
                      superado la fecha de entrega.
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    name="notificarAtrasados"
                    checked={
                      configuracion.notificarAtrasados
                    }
                    onChange={cambiarCampo}
                    disabled={
                      !configuracion.notificaciones
                    }
                  />

                  <span className="config-slider" />
                </label>
              </div>
            </section>
          </main>

          {/* PANEL DERECHO */}
          <aside className="config-lateral">
            <section className="config-panel">
              <div className="config-panel-header">
                <div className="config-icono">
                  <i className="bi bi-eye" />
                </div>

                <div>
                  <h2>Vista previa</h2>

                  <p>
                    Así se mostrarán tus datos.
                  </p>
                </div>
              </div>

              <div className="config-preview">
                <span>
                  Nombre del sistema
                </span>

                <strong>
                  {
                    configuracion.nombreSistema
                  }
                </strong>

                <span>Empresa</span>

                <strong>
                  {configuracion.nombreEmpresa ||
                    "No especificada"}
                </strong>

                <span>Moneda</span>

                <strong>
                  {configuracion.moneda}
                </strong>

                <span>
                  Formato de fecha
                </span>

                <strong>
                  {
                    configuracion.formatoFecha
                  }
                </strong>
              </div>

              <div className="config-acciones">
                <button
                  type="submit"
                  className="btn-ui-orange"
                  disabled={guardando}
                >
                  {guardando
                    ? "Guardando..."
                    : "Guardar configuración"}
                </button>

                <button
                  type="button"
                  className="btn-ui-outline"
                  onClick={
                    restaurarConfiguracion
                  }
                >
                  Restaurar valores
                </button>
              </div>
            </section>

            <section className="config-panel">
              <div className="config-panel-header">
                <div className="config-icono">
                  <i className="bi bi-info-circle" />
                </div>

                <div>
                  <h2>
                    Información técnica
                  </h2>
                </div>
              </div>

              <div className="config-info">
                <div>
                  <span>Frontend</span>
                  <strong>
                    React + Vite
                  </strong>
                </div>

                <div>
                  <span>Backend</span>
                  <strong>
                    Node + Express
                  </strong>
                </div>

                <div>
                  <span>
                    Base de datos
                  </span>
                  <strong>MongoDB</strong>
                </div>

                <a
                  href="http://localhost:4000/api-docs"
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir Swagger
                </a>
              </div>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}