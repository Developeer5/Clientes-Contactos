import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const CLIENTE_VACIO = { cedulaIdentidad: "", nombres: "", apellidos: "", empresa: "" };

const ICONOS_CONTACTO = {
  email: "bi-envelope-fill",
  telefono: "bi-telephone-fill",
  whatsapp: "bi-whatsapp",
};

// Quita tildes/acentos para que la busqueda "Perez" tambien encuentre "Pérez"
const normalizar = (texto = "") =>
  texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Genera las iniciales para el avatar de cada cliente (ej: "Juan Perez" -> "JP")
const iniciales = (nombres = "", apellidos = "") => {
  const n = nombres.trim().charAt(0) || "";
  const a = apellidos.trim().charAt(0) || "";
  return (n + a).toUpperCase() || "?";
};

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(CLIENTE_VACIO);
  const [busqueda, setBusqueda] = useState("");

  const cargarClientes = async () => {
    try {
      setCargando(true);
      const { data } = await api.get("/clientes");
      setClientes(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al cargar clientes");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  const abrirNuevo = () => {
    setForm(CLIENTE_VACIO);
    setEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (cliente) => {
    setForm({
      cedulaIdentidad: cliente.cedulaIdentidad,
      nombres: cliente.nombres,
      apellidos: cliente.apellidos,
      empresa: cliente.empresa || "",
    });
    setEditando(cliente._id);
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.cedulaIdentidad || !form.nombres || !form.apellidos) {
      setError("Cédula, nombres y apellidos son obligatorios");
      return;
    }
    try {
      if (editando) {
        await api.put(`/clientes/${editando}`, form);
      } else {
        await api.post("/clientes", form);
      }
      setModalAbierto(false);
      await cargarClientes();
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al guardar cliente");
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar este cliente y todos sus contactos?")) return;
    try {
      await api.delete(`/clientes/${id}`);
      await cargarClientes();
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al eliminar cliente");
    }
  };

  // --- Buscador: filtra por nombres, apellidos, cedula o empresa ---
  const clientesFiltrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    if (!termino) return clientes;
    return clientes.filter((c) => {
      const bolsa = normalizar(
        `${c.nombres} ${c.apellidos} ${c.cedulaIdentidad} ${c.empresa || ""}`
      );
      return bolsa.includes(termino);
    });
  }, [clientes, busqueda]);

  // --- KPIs calculados en vivo a partir de la lista de clientes ---
  const kpis = useMemo(() => {
    const totalClientes = clientes.length;
    const totalContactos = clientes.reduce((acc, c) => acc + (c.contactos?.length || 0), 0);
    const conPreferido = clientes.filter((c) => c.contactos?.some((ct) => ct.preferido)).length;
    const empresas = new Set(
      clientes.filter((c) => c.empresa && c.empresa.trim()).map((c) => normalizar(c.empresa))
    ).size;
    return { totalClientes, totalContactos, conPreferido, empresas };
  }, [clientes]);

  return (
    <div className="dashboard-container">
      {/* Encabezado Principal Estilo UI Real */}
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <span className="text-uppercase fw-semibold" style={{ fontSize: "0.75rem", letterSpacing: "1.5px", color: "var(--text-muted)" }}>
            Directorio Central
          </span>
          <h2 className="main-title fs-2 mb-0 mt-1" style={{ fontSize: "2.8rem", color: "#ffffff" }}>Gestión de Clientes</h2>
        </div>
        <button className="btn-ui-orange" onClick={abrirNuevo}>
          <i className="bi bi-plus-lg"></i>
          <span>Nuevo cliente</span>
        </button>
      </div>

      {error && (
        <div className="alert-error p-3 mb-4">
          {error}
        </div>
      )}

      {/* KPIs de la cartera de clientes */}
      {!cargando && clientes.length > 0 && (
        <section className="kpi-section">
          <div className="kpi-box">
            <div className="kpi-info">
              <span className="kpi-label">Clientes</span>
              <span className="kpi-value">{kpis.totalClientes}</span>
            </div>
            <div className="kpi-icon">
              <i className="bi bi-people-fill"></i>
            </div>
          </div>
          <div className="kpi-box">
            <div className="kpi-info">
              <span className="kpi-label">Contactos registrados</span>
              <span className="kpi-value">{kpis.totalContactos}</span>
            </div>
            <div className="kpi-icon">
              <i className="bi bi-person-lines-fill"></i>
            </div>
          </div>
          <div className="kpi-box">
            <div className="kpi-info">
              <span className="kpi-label">Con contacto preferido</span>
              <span className="kpi-value">{kpis.conPreferido}</span>
            </div>
            <div className="kpi-icon">
              <i className="bi bi-star-fill"></i>
            </div>
          </div>
          <div className="kpi-box kpi-highlight">
            <div className="kpi-info">
              <span className="kpi-label">Empresas distintas</span>
              <span className="kpi-value">{kpis.empresas}</span>
            </div>
            <div className="kpi-icon">
              <i className="bi bi-building"></i>
            </div>
          </div>
        </section>
      )}

      {/* Buscador */}
      {!cargando && clientes.length > 0 && (
        <div className="buscador-wrapper mb-4">
          <i className="bi bi-search buscador-icono"></i>
          <input
            type="text"
            className="ui-input buscador-input"
            placeholder="Buscar por nombre, apellido, cédula o empresa..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {busqueda && (
            <button
              type="button"
              className="buscador-limpiar"
              onClick={() => setBusqueda("")}
              title="Limpiar búsqueda"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          )}
        </div>
      )}

      {cargando ? (
        <div className="text-center py-5" style={{ color: "var(--text-muted)" }}>Cargando registros...</div>
      ) : clientes.length === 0 ? (
        <div className="bento-box text-center py-5" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)" }}>
          <p className="mb-0" style={{ color: "var(--text-muted)" }}>No hay clientes registrados todavía.</p>
        </div>
      ) : clientesFiltrados.length === 0 ? (
        <div className="bento-box text-center py-5" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)" }}>
          <i className="bi bi-search fs-3 d-block mb-2" style={{ color: "var(--text-muted)" }}></i>
          <p className="mb-0" style={{ color: "var(--text-muted)" }}>
            Ningún cliente coincide con "<strong style={{ color: "#ffffff" }}>{busqueda}</strong>".
          </p>
        </div>
      ) : (
        <div className="row g-4 nav-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem" }}>
          {clientesFiltrados.map((cliente) => {
            const preferido = cliente.contactos?.find((c) => c.preferido);
            return (
              <div key={cliente._id} style={{ width: "100%" }}>
                <div className="bento-box h-100 d-flex flex-column justify-content-between" style={{ height: "100%", backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)", padding: "1.75rem", borderRadius: "4px" }}>
                  <div>
                    {/* Cabecera de la tarjeta */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <span className="avatar-iniciales">{iniciales(cliente.nombres, cliente.apellidos)}</span>
                        <span className="badge px-3 py-2 fw-medium" style={{ backgroundColor: "#21262d", color: "#c9d1d9", fontSize: "0.75rem", borderRadius: "2px", border: "1px solid #30363d" }}>
                          CI: {cliente.cedulaIdentidad}
                        </span>
                      </div>
                      <div className="d-flex gap-1">
                        <button 
                          className="btn btn-sm p-1 border-0 bg-transparent" 
                          onClick={() => abrirEditar(cliente)}
                          title="Editar"
                        >
                          <i className="bi bi-pencil fs-6" style={{ color: "var(--text-muted)" }}></i>
                        </button>
                        <button 
                          className="btn btn-sm p-1 border-0 bg-transparent" 
                          onClick={() => eliminar(cliente._id)}
                          title="Eliminar"
                        >
                          <i className="bi bi-trash fs-6" style={{ color: "var(--brand-orange)" }}></i>
                        </button>
                      </div>
                    </div>

                    {/* Información del cliente */}
                    <h3 className="fs-5 mb-1" style={{ color: "#ffffff", fontWeight: 700 }}>
                      {cliente.nombres} {cliente.apellidos}
                    </h3>

                    {cliente.empresa && (
                      <p className="mb-3 d-flex align-items-center gap-2" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                        <i className="bi bi-building" style={{ color: "#c9d1d9" }}></i>
                        <span style={{ color: "#c9d1d9" }}>{cliente.empresa}</span>
                      </p>
                    )}

                    <div className="mb-3 d-flex align-items-center gap-2" style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      <i className="bi bi-person-lines-fill"></i>
                      <span>{cliente.contactos?.length || 0} contacto(s) registrado(s)</span>
                    </div>

                    {preferido && (
                      <div className="mb-3 p-2 rounded-2 d-flex align-items-center gap-2" style={{ backgroundColor: "rgba(249, 66, 58, 0.08)", border: "1px solid rgba(249, 66, 58, 0.25)", color: "#ffb4ab", fontSize: "0.85rem" }}>
                        <i className={`bi ${ICONOS_CONTACTO[preferido.tipoContacto] || "bi-star-fill"}`} style={{ color: "var(--brand-orange)" }}></i>
                        <span className="text-truncate">Preferido: {preferido.tipoContacto} - {preferido.detalle}</span>
                      </div>
                    )}
                  </div>

                  {/* Pie de tarjeta con botón de acción real */}
                  <div className="pt-3 border-top mt-3" style={{ borderColor: "var(--border-subtle)" }}>
                    <Link to={`/clientes/${cliente._id}`} className="btn-ui-outline w-100 text-center">
                      <i className="bi bi-arrow-right-short fs-5"></i>
                      <span>Ver Contactos</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Estilo UI Real */}
      {modalAbierto && (
        <div className="modal d-block ui-modal-backdrop" style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: 1050, backgroundColor: "rgba(11, 12, 16, 0.85)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content ui-modal-content" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)", color: "#ffffff", padding: "1.5rem", borderRadius: "4px" }}>
              <form onSubmit={guardar}>
                <div className="modal-header border-0 pb-0 d-flex justify-content-between align-items-center">
                  <h5 className="fs-5 mb-0" style={{ color: "#ffffff", fontWeight: 700 }}>
                    {editando ? "Editar cliente" : "Nuevo cliente"}
                  </h5>
                  <button type="button" className="btn-close btn-close-white shadow-none" onClick={() => setModalAbierto(false)}></button>
                </div>
                <div className="modal-body py-4">
                  <div className="mb-3">
                    <label className="form-label mb-1" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, color: "var(--text-muted)" }}>Cédula de identidad</label>
                    <input
                      className="ui-input dashboard-input"
                      value={form.cedulaIdentidad}
                      onChange={(e) => setForm({ ...form, cedulaIdentidad: e.target.value })}
                      placeholder="Ingrese número de cédula"
                      style={{ backgroundColor: "#0b0c10", border: "1px solid var(--border-subtle)", color: "#ffffff" }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label mb-1" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, color: "var(--text-muted)" }}>Nombres</label>
                    <input
                      className="ui-input dashboard-input"
                      value={form.nombres}
                      onChange={(e) => setForm({ ...form, nombres: e.target.value })}
                      placeholder="Nombres completos"
                      style={{ backgroundColor: "#0b0c10", border: "1px solid var(--border-subtle)", color: "#ffffff" }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label mb-1" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, color: "var(--text-muted)" }}>Apellidos</label>
                    <input
                      className="ui-input dashboard-input"
                      value={form.apellidos}
                      onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                      placeholder="Apellidos completos"
                      style={{ backgroundColor: "#0b0c10", border: "1px solid var(--border-subtle)", color: "#ffffff" }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label mb-1" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, color: "var(--text-muted)" }}>Empresa (Opcional)</label>
                    <input
                      className="ui-input dashboard-input"
                      value={form.empresa}
                      onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                      placeholder="Compañía o negocio"
                      style={{ backgroundColor: "#0b0c10", border: "1px solid var(--border-subtle)", color: "#ffffff" }}
                    />
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0 d-flex gap-2">
                  <button type="button" className="btn-ui-outline" onClick={() => setModalAbierto(false)} style={{ color: "var(--text-muted)", borderColor: "var(--border-subtle)" }}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn-ui-orange">
                    Guardar cambios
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
