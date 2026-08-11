import { useEffect, useState } from "react";
import api from "../api/axios";

const VACIO = {
  cliente: "",
  trabajador: "",
  tipo: "",
  descripcion: "",
  costo: "",
  estado: "pendiente",
  prioridad: "media",
  fechaInicio: "",
  fechaEntrega: "",
  observaciones: "",
};

const ETIQUETA_ESTADO = {
  pendiente: {
    texto: "Pendiente",
    color: "secondary",
  },
  en_progreso: {
    texto: "En progreso",
    color: "warning",
  },
  completado: {
    texto: "Completado",
    color: "success",
  },
  cancelado: {
    texto: "Cancelado",
    color: "danger",
  },
};

const ETIQUETA_PRIORIDAD = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
  urgente: "Urgente",
};

export default function Trabajos() {
  const [trabajos, setTrabajos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [trabajadores, setTrabajadores] =
    useState([]);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] =
    useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [filtroEstado, setFiltroEstado] =
    useState("");

  const [modalAbierto, setModalAbierto] =
    useState(false);

  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(VACIO);

  /*
  =========================================
  CARGAR DATOS
  =========================================
  */
  const cargarTodo = async (estado = "") => {
    try {
      setCargando(true);

      const [
        resTrabajos,
        resClientes,
        resTrabajadores,
      ] = await Promise.all([
        api.get("/trabajos", {
          params: estado
            ? {
                estado,
              }
            : {},
        }),
        api.get("/clientes"),
        api.get("/trabajadores"),
      ]);

      setTrabajos(
        Array.isArray(resTrabajos.data)
          ? resTrabajos.data
          : []
      );

      setClientes(
        Array.isArray(resClientes.data)
          ? resClientes.data
          : []
      );

      setTrabajadores(
        Array.isArray(resTrabajadores.data)
          ? resTrabajadores.data
          : []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
          "Error al cargar los trabajos"
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  /*
  =========================================
  FILTRAR
  =========================================
  */
  const aplicarFiltro = (estado) => {
    setFiltroEstado(estado);
    cargarTodo(estado);
  };

  /*
  =========================================
  ABRIR NUEVO
  =========================================
  */
  const abrirNuevo = () => {
    if (clientes.length === 0) {
      setError(
        "Necesitas registrar al menos un cliente antes de crear un trabajo."
      );

      return;
    }

    setError("");
    setMensaje("");

    setForm({
      ...VACIO,
      cliente: clientes[0]?._id || "",
      trabajador:
        trabajadores[0]?._id || "",
      fechaInicio: new Date()
        .toISOString()
        .substring(0, 10),
    });

    setEditando(null);
    setModalAbierto(true);
  };

  /*
  =========================================
  ABRIR EDITAR
  =========================================
  */
  const abrirEditar = (trabajo) => {
    setError("");
    setMensaje("");

    setForm({
      cliente:
        trabajo.cliente?._id ||
        trabajo.cliente ||
        "",

      trabajador:
        trabajo.trabajador?._id ||
        trabajo.trabajador ||
        "",

      tipo: trabajo.tipo || "",

      descripcion:
        trabajo.descripcion || "",

      costo:
        trabajo.costo !== undefined &&
        trabajo.costo !== null
          ? trabajo.costo
          : "",

      estado:
        trabajo.estado || "pendiente",

      prioridad:
        trabajo.prioridad || "media",

      fechaInicio: trabajo.fechaInicio
        ? String(trabajo.fechaInicio).substring(
            0,
            10
          )
        : "",

      fechaEntrega: trabajo.fechaEntrega
        ? String(
            trabajo.fechaEntrega
          ).substring(0, 10)
        : "",

      observaciones:
        trabajo.observaciones || "",
    });

    setEditando(trabajo._id);
    setModalAbierto(true);
  };

  /*
  =========================================
  CAMBIAR CAMPO
  =========================================
  */
  const cambiarCampo = (evento) => {
    const { name, value } = evento.target;

    setForm((anterior) => ({
      ...anterior,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  /*
  =========================================
  CERRAR MODAL
  =========================================
  */
  const cerrarModal = () => {
    if (guardando) {
      return;
    }

    setModalAbierto(false);
    setEditando(null);
    setForm(VACIO);
  };

  /*
  =========================================
  GUARDAR
  =========================================
  */
  const guardar = async (evento) => {
    evento.preventDefault();

    if (!form.cliente) {
      setError(
        "Debes seleccionar un cliente."
      );

      return;
    }

    if (!form.tipo.trim()) {
      setError(
        "Debes seleccionar un tipo de trabajo."
      );

      return;
    }

    if (!form.descripcion.trim()) {
      setError(
        "La descripción del trabajo es obligatoria."
      );

      return;
    }

    if (
      form.costo === "" ||
      Number.isNaN(Number(form.costo)) ||
      Number(form.costo) < 0
    ) {
      setError(
        "Ingresa un costo válido."
      );

      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const payload = {
        cliente: form.cliente,

        trabajador:
          form.trabajador || null,

        tipo: form.tipo.trim(),

        descripcion:
          form.descripcion.trim(),

        costo: Number(form.costo),

        estado:
          form.estado || "pendiente",

        prioridad:
          form.prioridad || "media",

        fechaInicio:
          form.fechaInicio || undefined,

        fechaEntrega:
          form.fechaEntrega || null,

        observaciones:
          form.observaciones.trim(),
      };

      if (editando) {
        await api.put(
          `/trabajos/${editando}`,
          payload
        );

        setMensaje(
          "Trabajo actualizado correctamente."
        );
      } else {
        await api.post(
          "/trabajos",
          payload
        );

        setMensaje(
          "Trabajo registrado correctamente."
        );
      }

      setModalAbierto(false);
      setEditando(null);
      setForm(VACIO);

      await cargarTodo(filtroEstado);
    } catch (err) {
      console.error(
        "Error al guardar trabajo:",
        err
      );

      setError(
        err.response?.data?.mensaje ||
          err.response?.data?.error ||
          "Error al guardar el trabajo"
      );
    } finally {
      setGuardando(false);
    }
  };

  /*
  =========================================
  ELIMINAR
  =========================================
  */
  const eliminar = async (id) => {
    const confirmar = window.confirm(
      "¿Seguro que deseas eliminar este trabajo?"
    );

    if (!confirmar) {
      return;
    }

    try {
      setError("");
      setMensaje("");

      await api.delete(
        `/trabajos/${id}`
      );

      setMensaje(
        "Trabajo eliminado correctamente."
      );

      await cargarTodo(filtroEstado);
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
          "Error al eliminar el trabajo"
      );
    }
  };

  return (
    <div className="dashboard-container">
      {/* ENCABEZADO */}
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <span
            className="text-uppercase fw-semibold"
            style={{
              fontSize: "0.75rem",
              letterSpacing: "1.5px",
              color: "var(--text-muted)",
            }}
          >
            Control operativo
          </span>

          <h2
            className="main-title fs-2 mb-0 mt-1"
            style={{
              fontSize: "2.8rem",
              color: "#ffffff",
            }}
          >
            Gestión de Trabajos
          </h2>
        </div>

        <button
          type="button"
          className="btn-ui-orange"
          onClick={abrirNuevo}
        >
          <i className="bi bi-plus-lg" />
          <span>Nuevo trabajo</span>
        </button>
      </div>

      {/* FILTROS */}
      <div className="d-flex gap-2 mb-4 flex-wrap">
        {[
          "",
          "pendiente",
          "en_progreso",
          "completado",
          "cancelado",
        ].map((estado) => (
          <button
            key={estado || "todos"}
            type="button"
            className="btn-ui-outline"
            style={{
              backgroundColor:
                filtroEstado === estado
                  ? "rgba(249, 66, 58, 0.15)"
                  : "var(--bento-card-light)",

              borderColor:
                filtroEstado === estado
                  ? "var(--brand-orange)"
                  : "var(--border-subtle)",

              color:
                filtroEstado === estado
                  ? "#ffffff"
                  : "var(--text-muted)",

              padding: "0.5rem 1rem",
              fontSize: "0.85rem",
              borderRadius: "4px",
            }}
            onClick={() =>
              aplicarFiltro(estado)
            }
          >
            {estado
              ? ETIQUETA_ESTADO[estado]
                  ?.texto || estado
              : "Todos los trabajos"}
          </button>
        ))}
      </div>

      {/* MENSAJES */}
      {error && (
        <div className="alert-error p-3 mb-4">
          {error}
        </div>
      )}

      {mensaje && (
        <div
          className="p-3 mb-4"
          style={{
            color: "#67d391",
            backgroundColor:
              "rgba(42, 173, 97, 0.1)",
            border:
              "1px solid rgba(42, 173, 97, 0.35)",
            borderRadius: "4px",
          }}
        >
          {mensaje}
        </div>
      )}

      {/* CONTENIDO */}
      {cargando ? (
        <div
          className="text-center py-5"
          style={{
            color: "var(--text-muted)",
          }}
        >
          Cargando registros...
        </div>
      ) : trabajos.length === 0 ? (
        <div
          className="bento-box text-center py-5"
          style={{
            backgroundColor:
              "var(--bento-card-light)",

            border:
              "1px solid var(--border-subtle)",
          }}
        >
          <i
            className="bi bi-clipboard-x"
            style={{
              display: "block",
              marginBottom: "1rem",
              fontSize: "2.4rem",
              color:
                "var(--brand-orange)",
            }}
          />

          <p
            className="mb-2"
            style={{
              color: "#ffffff",
              fontWeight: 700,
            }}
          >
            No hay trabajos registrados todavía
          </p>

          <p
            className="mb-3"
            style={{
              color: "var(--text-muted)",
            }}
          >
            Comienza registrando el primer
            trabajo para uno de tus clientes.
          </p>

          <button
            type="button"
            className="btn-ui-orange"
            onClick={abrirNuevo}
          >
            <i className="bi bi-plus-lg" />
            Crear primer trabajo
          </button>
        </div>
      ) : (
        <div
          className="row g-4 nav-grid"
          style={{
            display: "grid",

            gridTemplateColumns:
              "repeat(auto-fit, minmax(300px, 1fr))",

            gap: "1.25rem",
          }}
        >
          {trabajos.map((trabajo) => {
            const estado =
              ETIQUETA_ESTADO[
                trabajo.estado
              ] ||
              ETIQUETA_ESTADO.pendiente;

            return (
              <div
                key={trabajo._id}
                style={{
                  width: "100%",
                }}
              >
                <div
                  className="bento-box h-100 d-flex flex-column justify-content-between"
                  style={{
                    height: "100%",

                    backgroundColor:
                      "var(--bento-card-light)",

                    border:
                      "1px solid var(--border-subtle)",

                    padding: "1.75rem",
                    borderRadius: "4px",
                  }}
                >
                  <div>
                    {/* CABECERA */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex gap-2 flex-wrap">
                        <span
                          className="badge px-3 py-2 fw-medium"
                          style={{
                            backgroundColor:
                              "#21262d",

                            color: "#c9d1d9",

                            fontSize:
                              "0.75rem",

                            borderRadius:
                              "2px",

                            border:
                              "1px solid #30363d",
                          }}
                        >
                          {estado.texto}
                        </span>

                        <span
                          className="badge px-3 py-2 fw-medium"
                          style={{
                            backgroundColor:
                              "rgba(249,66,58,0.1)",

                            color:
                              "var(--brand-orange)",

                            border:
                              "1px solid rgba(249,66,58,0.25)",

                            borderRadius:
                              "2px",
                          }}
                        >
                          {ETIQUETA_PRIORIDAD[
                            trabajo.prioridad
                          ] || "Media"}
                        </span>
                      </div>

                      <div className="d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm p-1 border-0 bg-transparent"
                          onClick={() =>
                            abrirEditar(
                              trabajo
                            )
                          }
                          title="Editar"
                        >
                          <i
                            className="bi bi-pencil fs-6"
                            style={{
                              color:
                                "var(--text-muted)",
                            }}
                          />
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm p-1 border-0 bg-transparent"
                          onClick={() =>
                            eliminar(
                              trabajo._id
                            )
                          }
                          title="Eliminar"
                        >
                          <i
                            className="bi bi-trash fs-6"
                            style={{
                              color:
                                "var(--brand-orange)",
                            }}
                          />
                        </button>
                      </div>
                    </div>

                    {/* TIPO */}
                    <div
                      className="mb-2"
                      style={{
                        color:
                          "var(--brand-orange)",

                        fontSize: "0.76rem",
                        fontWeight: 700,

                        letterSpacing:
                          "1px",

                        textTransform:
                          "uppercase",
                      }}
                    >
                      {trabajo.tipo ||
                        "Trabajo"}
                    </div>

                    {/* DESCRIPCIÓN */}
                    <h3
                      className="fs-5 mb-3"
                      style={{
                        color: "#ffffff",
                        fontWeight: 700,
                        lineHeight: "1.4",
                      }}
                    >
                      {trabajo.descripcion}
                    </h3>

                    <div
                      className="d-flex flex-column gap-2 mb-4"
                      style={{
                        fontSize: "0.9rem",
                        color:
                          "var(--text-muted)",
                      }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <i
                          className="bi bi-person-fill"
                          style={{
                            color: "#c9d1d9",
                          }}
                        />

                        <span
                          style={{
                            color: "#c9d1d9",
                          }}
                        >
                          Cliente:{" "}
                          {trabajo.cliente
                            ? `${trabajo.cliente.nombres || ""} ${trabajo.cliente.apellidos || ""}`.trim()
                            : "N/D"}
                        </span>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <i
                          className="bi bi-person-badge"
                          style={{
                            color: "#c9d1d9",
                          }}
                        />

                        <span
                          style={{
                            color: "#c9d1d9",
                          }}
                        >
                          Trabajador:{" "}
                          {trabajo.trabajador
                            ? `${trabajo.trabajador.nombres || ""} ${trabajo.trabajador.apellidos || ""}`.trim()
                            : "Sin asignar"}
                        </span>
                      </div>

                      {trabajo.fechaEntrega && (
                        <div className="d-flex align-items-center gap-2">
                          <i
                            className="bi bi-calendar-event"
                            style={{
                              color:
                                "#c9d1d9",
                            }}
                          />

                          <span
                            style={{
                              color:
                                "#c9d1d9",
                            }}
                          >
                            Entrega:{" "}
                            {new Date(
                              trabajo.fechaEntrega
                            ).toLocaleDateString(
                              "es-EC"
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* COSTO */}
                  <div
                    className="pt-3 border-top mt-auto d-flex justify-content-between align-items-center"
                    style={{
                      borderColor:
                        "var(--border-subtle)",
                    }}
                  >
                    <span
                      className="text-muted"
                      style={{
                        fontSize: "0.8rem",
                        textTransform:
                          "uppercase",
                        letterSpacing:
                          "1px",
                      }}
                    >
                      Costo total
                    </span>

                    <span
                      className="fs-4 fw-bold"
                      style={{
                        color: "#ffffff",
                      }}
                    >
                      $
                      {Number(
                        trabajo.costo || 0
                      ).toLocaleString(
                        "es-EC",
                        {
                          minimumFractionDigits:
                            2,
                          maximumFractionDigits:
                            2,
                        }
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL */}
      {modalAbierto && (
        <div
          className="modal d-block ui-modal-backdrop"
          style={{
            position: "fixed",
            inset: 0,
            width: "100vw",
            height: "100vh",
            zIndex: 1050,

            backgroundColor:
              "rgba(11, 12, 16, 0.88)",

            overflowY: "auto",
            padding: "2rem 0",
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div
              className="modal-content ui-modal-content"
              style={{
                backgroundColor:
                  "var(--bento-card-light)",

                border:
                  "1px solid var(--border-subtle)",

                color: "#ffffff",
                padding: "1.5rem",
                borderRadius: "4px",
              }}
            >
              <form onSubmit={guardar}>
                {/* HEADER */}
                <div className="modal-header border-0 pb-0 d-flex justify-content-between align-items-center">
                  <div>
                    <span
                      style={{
                        color:
                          "var(--brand-orange)",

                        fontSize: "0.7rem",
                        fontWeight: 700,
                        letterSpacing:
                          "1.4px",

                        textTransform:
                          "uppercase",
                      }}
                    >
                      Gestión operativa
                    </span>

                    <h5
                      className="fs-4 mb-0 mt-1"
                      style={{
                        color: "#ffffff",
                        fontWeight: 800,
                      }}
                    >
                      {editando
                        ? "Editar trabajo"
                        : "Nuevo trabajo"}
                    </h5>
                  </div>

                  <button
                    type="button"
                    className="btn-close btn-close-white shadow-none"
                    onClick={cerrarModal}
                    disabled={guardando}
                  />
                </div>

                {/* BODY */}
                <div className="modal-body py-4">
                  <div className="row g-3">
                    {/* CLIENTE */}
                    <div className="col-md-6">
                      <label className="form-label trabajo-label">
                        Cliente *
                      </label>

                      <select
                        name="cliente"
                        className="ui-input dashboard-input form-select"
                        value={form.cliente}
                        onChange={
                          cambiarCampo
                        }
                        required
                        style={estiloCampo}
                      >
                        <option value="">
                          Seleccione un cliente
                        </option>

                        {clientes.map(
                          (cliente) => (
                            <option
                              key={
                                cliente._id
                              }
                              value={
                                cliente._id
                              }
                              style={
                                estiloOpcion
                              }
                            >
                              {cliente.nombres}{" "}
                              {
                                cliente.apellidos
                              }
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    {/* TRABAJADOR */}
                    <div className="col-md-6">
                      <label className="form-label trabajo-label">
                        Trabajador asignado
                      </label>

                      <select
                        name="trabajador"
                        className="ui-input dashboard-input form-select"
                        value={
                          form.trabajador
                        }
                        onChange={
                          cambiarCampo
                        }
                        style={estiloCampo}
                      >
                        <option value="">
                          Sin asignar
                        </option>

                        {trabajadores.map(
                          (trabajador) => (
                            <option
                              key={
                                trabajador._id
                              }
                              value={
                                trabajador._id
                              }
                              style={
                                estiloOpcion
                              }
                            >
                              {
                                trabajador.nombres
                              }{" "}
                              {
                                trabajador.apellidos
                              }
                              {trabajador.cargo
                                ? ` — ${trabajador.cargo}`
                                : ""}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    {/* TIPO */}
                    <div className="col-md-6">
                      <label className="form-label trabajo-label">
                        Tipo de trabajo *
                      </label>

                      <select
                        name="tipo"
                        className="ui-input dashboard-input form-select"
                        value={form.tipo}
                        onChange={
                          cambiarCampo
                        }
                        required
                        style={estiloCampo}
                      >
                        <option value="">
                          Seleccione un tipo
                        </option>

                        <option value="Mantenimiento">
                          Mantenimiento
                        </option>

                        <option value="Reparación">
                          Reparación
                        </option>

                        <option value="Instalación">
                          Instalación
                        </option>

                        <option value="Soporte técnico">
                          Soporte técnico
                        </option>

                        <option value="Desarrollo">
                          Desarrollo
                        </option>

                        <option value="Consultoría">
                          Consultoría
                        </option>

                        <option value="Otro">
                          Otro
                        </option>
                      </select>
                    </div>

                    {/* PRIORIDAD */}
                    <div className="col-md-6">
                      <label className="form-label trabajo-label">
                        Prioridad
                      </label>

                      <select
                        name="prioridad"
                        className="ui-input dashboard-input form-select"
                        value={
                          form.prioridad
                        }
                        onChange={
                          cambiarCampo
                        }
                        style={estiloCampo}
                      >
                        <option value="baja">
                          Baja
                        </option>

                        <option value="media">
                          Media
                        </option>

                        <option value="alta">
                          Alta
                        </option>

                        <option value="urgente">
                          Urgente
                        </option>
                      </select>
                    </div>

                    {/* DESCRIPCIÓN */}
                    <div className="col-12">
                      <label className="form-label trabajo-label">
                        Descripción del trabajo *
                      </label>

                      <textarea
                        name="descripcion"
                        className="ui-input dashboard-input"
                        value={
                          form.descripcion
                        }
                        onChange={
                          cambiarCampo
                        }
                        placeholder="Describe claramente el trabajo que debe realizarse"
                        rows={4}
                        required
                        style={{
                          ...estiloCampo,
                          minHeight:
                            "110px",
                          resize: "vertical",
                        }}
                      />
                    </div>

                    {/* COSTO */}
                    <div className="col-md-4">
                      <label className="form-label trabajo-label">
                        Costo (USD) *
                      </label>

                      <input
                        name="costo"
                        type="number"
                        min="0"
                        step="0.01"
                        className="ui-input dashboard-input"
                        value={form.costo}
                        onChange={
                          cambiarCampo
                        }
                        placeholder="0.00"
                        required
                        style={estiloCampo}
                      />
                    </div>

                    {/* ESTADO */}
                    <div className="col-md-4">
                      <label className="form-label trabajo-label">
                        Estado
                      </label>

                      <select
                        name="estado"
                        className="ui-input dashboard-input form-select"
                        value={form.estado}
                        onChange={
                          cambiarCampo
                        }
                        style={estiloCampo}
                      >
                        <option value="pendiente">
                          Pendiente
                        </option>

                        <option value="en_progreso">
                          En progreso
                        </option>

                        <option value="completado">
                          Completado
                        </option>

                        <option value="cancelado">
                          Cancelado
                        </option>
                      </select>
                    </div>

                    {/* FECHA INICIO */}
                    <div className="col-md-4">
                      <label className="form-label trabajo-label">
                        Fecha de inicio
                      </label>

                      <input
                        name="fechaInicio"
                        type="date"
                        className="ui-input dashboard-input"
                        value={
                          form.fechaInicio
                        }
                        onChange={
                          cambiarCampo
                        }
                        style={estiloCampo}
                      />
                    </div>

                    {/* FECHA ENTREGA */}
                    <div className="col-md-6">
                      <label className="form-label trabajo-label">
                        Fecha de entrega
                      </label>

                      <input
                        name="fechaEntrega"
                        type="date"
                        className="ui-input dashboard-input"
                        value={
                          form.fechaEntrega
                        }
                        onChange={
                          cambiarCampo
                        }
                        min={
                          form.fechaInicio ||
                          undefined
                        }
                        style={estiloCampo}
                      />
                    </div>

                    {/* OBSERVACIONES */}
                    <div className="col-md-6">
                      <label className="form-label trabajo-label">
                        Observaciones
                      </label>

                      <textarea
                        name="observaciones"
                        className="ui-input dashboard-input"
                        value={
                          form.observaciones
                        }
                        onChange={
                          cambiarCampo
                        }
                        placeholder="Información adicional"
                        rows={3}
                        style={{
                          ...estiloCampo,
                          resize: "vertical",
                        }}
                      />
                    </div>
                  </div>

                  <p
                    className="mt-3 mb-0"
                    style={{
                      color:
                        "var(--text-muted)",

                      fontSize: "0.75rem",
                    }}
                  >
                    Los campos marcados con * son
                    obligatorios.
                  </p>
                </div>

                {/* FOOTER */}
                <div className="modal-footer border-0 pt-0 d-flex gap-2">
                  <button
                    type="button"
                    className="btn-ui-outline"
                    onClick={cerrarModal}
                    disabled={guardando}
                    style={{
                      color:
                        "var(--text-muted)",

                      borderColor:
                        "var(--border-subtle)",
                    }}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="btn-ui-orange"
                    disabled={guardando}
                  >
                    <i
                      className={
                        guardando
                          ? "bi bi-arrow-repeat"
                          : "bi bi-floppy"
                      }
                    />

                    {guardando
                      ? "Guardando..."
                      : editando
                        ? "Actualizar trabajo"
                        : "Guardar trabajo"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const estiloCampo = {
  width: "100%",
  backgroundColor: "#0b0c10",
  border:
    "1px solid var(--border-subtle)",
  color: "#ffffff",
  borderRadius: "3px",
  padding: "0.85rem 1rem",
};

const estiloOpcion = {
  backgroundColor: "#0b0c10",
  color: "#ffffff",
};