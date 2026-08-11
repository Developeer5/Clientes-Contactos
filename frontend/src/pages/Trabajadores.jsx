import { useEffect, useState } from "react";
import api from "../api/axios";

const VACIO = { nombres: "", apellidos: "", cedulaIdentidad: "", cargo: "", sueldo: "" };

export default function Trabajadores() {
  const [trabajadores, setTrabajadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(VACIO);

  const cargar = async () => {
    try {
      setCargando(true);
      const { data } = await api.get("/trabajadores");
      setTrabajadores(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al cargar trabajadores");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirNuevo = () => {
    setForm(VACIO);
    setEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (t) => {
    setForm({
      nombres: t.nombres,
      apellidos: t.apellidos,
      cedulaIdentidad: t.cedulaIdentidad,
      cargo: t.cargo,
      sueldo: t.sueldo,
    });
    setEditando(t._id);
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.nombres || !form.apellidos || !form.cedulaIdentidad || !form.cargo || form.sueldo === "") {
      setError("Todos los campos son obligatorios");
      return;
    }
    try {
      const payload = { ...form, sueldo: Number(form.sueldo) };
      if (editando) {
        await api.put(`/trabajadores/${editando}`, payload);
      } else {
        await api.post("/trabajadores", payload);
      }
      setModalAbierto(false);
      await cargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al guardar trabajador");
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar este trabajador? Los trabajos ya asignados a él no se eliminan.")) return;
    try {
      await api.delete(`/trabajadores/${id}`);
      await cargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al eliminar trabajador");
    }
  };

  return (
    <div className="dashboard-container">
      {/* Encabezado Principal Estilo UI Real */}
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <span className="text-uppercase fw-semibold" style={{ fontSize: "0.75rem", letterSpacing: "1.5px", color: "var(--text-muted)" }}>
            Personal y Nómina
          </span>
          <h2 className="main-title fs-2 mb-0 mt-1" style={{ fontSize: "2.8rem", color: "#ffffff" }}>Trabajadores</h2>
        </div>
        <button className="btn-ui-orange" onClick={abrirNuevo}>
          <i className="bi bi-plus-lg"></i>
          <span>Nuevo trabajador</span>
        </button>
      </div>

      {error && (
        <div className="alert-error p-3 mb-4">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="text-center py-5" style={{ color: "var(--text-muted)" }}>Cargando registros...</div>
      ) : trabajadores.length === 0 ? (
        <div className="bento-box text-center py-5" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)" }}>
          <p className="mb-0" style={{ color: "var(--text-muted)" }}>No hay trabajadores registrados todavía.</p>
        </div>
      ) : (
        <div className="row g-4 nav-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem" }}>
          {trabajadores.map((t) => (
            <div key={t._id} style={{ width: "100%" }}>
              <div className="bento-box h-100 d-flex flex-column justify-content-between" style={{ height: "100%", backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)", padding: "1.75rem", borderRadius: "4px" }}>
                <div>
                  {/* Cabecera de la tarjeta */}
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge px-3 py-2 fw-medium" style={{ backgroundColor: "#21262d", color: "#c9d1d9", fontSize: "0.75rem", borderRadius: "2px", border: "1px solid #30363d" }}>
                      CI: {t.cedulaIdentidad}
                    </span>
                    <div className="d-flex gap-1 align-items-center">
                      <span className={`badge px-2 py-1`} style={{ fontSize: "0.7rem", backgroundColor: t.activo ? "rgba(46, 160, 67, 0.15)" : "rgba(110, 118, 129, 0.15)", color: t.activo ? "#3fb950" : "#8b949e", border: `1px solid ${t.activo ? "rgba(46, 160, 67, 0.4)" : "rgba(110, 118, 129, 0.4)"}` }}>
                        {t.activo ? "Activo" : "Inactivo"}
                      </span>
                      <button 
                        className="btn btn-sm p-1 border-0 bg-transparent ms-2" 
                        onClick={() => abrirEditar(t)}
                        title="Editar"
                      >
                        <i className="bi bi-pencil fs-6" style={{ color: "var(--text-muted)" }}></i>
                      </button>
                      <button 
                        className="btn btn-sm p-1 border-0 bg-transparent" 
                        onClick={() => eliminar(t._id)}
                        title="Eliminar"
                      >
                        <i className="bi bi-trash fs-6" style={{ color: "var(--brand-orange)" }}></i>
                      </button>
                    </div>
                  </div>

                  {/* Nombre y Cargo */}
                  <h3 className="fs-5 mb-1" style={{ color: "#ffffff", fontWeight: 700 }}>
                    {t.nombres} {t.apellidos}
                  </h3>

                  <p className="mb-4 d-flex align-items-center gap-2" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                    <i className="bi bi-briefcase" style={{ color: "#c9d1d9" }}></i>
                    <span style={{ color: "#c9d1d9" }}>{t.cargo}</span>
                  </p>
                </div>

                {/* Pie de tarjeta con Sueldo */}
                <div className="pt-3 border-top mt-auto d-flex justify-content-between align-items-center" style={{ borderColor: "var(--border-subtle)" }}>
                  <span className="text-muted" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px" }}>Sueldo Mensual</span>
                  <span className="fs-4 fw-bold" style={{ color: "#ffffff" }}>${Number(t.sueldo).toLocaleString("es-EC")}</span>
                </div>
              </div>
            </div>
          ))}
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
                    {editando ? "Editar trabajador" : "Nuevo trabajador"}
                  </h5>
                  <button type="button" className="btn-close btn-close-white shadow-none" onClick={() => setModalAbierto(false)}></button>
                </div>
                <div className="modal-body py-4">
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
                    <label className="form-label mb-1" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, color: "var(--text-muted)" }}>Cargo</label>
                    <input
                      className="ui-input dashboard-input"
                      placeholder="Ej: Técnico, Electricista, Supervisor"
                      value={form.cargo}
                      onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                      style={{ backgroundColor: "#0b0c10", border: "1px solid var(--border-subtle)", color: "#ffffff" }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label mb-1" style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, color: "var(--text-muted)" }}>Sueldo mensual (USD)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="ui-input dashboard-input"
                      value={form.sueldo}
                      onChange={(e) => setForm({ ...form, sueldo: e.target.value })}
                      placeholder="0.00"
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