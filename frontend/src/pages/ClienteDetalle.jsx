import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";

const CONTACTO_VACIO = { tipoContacto: "email", detalle: "", preferido: false };

const ICONOS = {
  email: "bi-envelope-fill",
  telefono: "bi-telephone-fill",
  whatsapp: "bi-whatsapp",
};

export default function ClienteDetalle() {
  const { id } = useParams();
  const [cliente, setCliente] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(CONTACTO_VACIO);
  const [editandoId, setEditandoId] = useState(null);

  const cargarCliente = async () => {
    try {
      const { data } = await api.get(`/clientes/${id}`);
      setCliente(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al cargar cliente");
    }
  };

  useEffect(() => {
    cargarCliente();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const editarContacto = (contacto) => {
    setForm({
      tipoContacto: contacto.tipoContacto,
      detalle: contacto.detalle,
      preferido: contacto.preferido,
    });
    setEditandoId(contacto._id);
  };

  const limpiarForm = () => {
    setForm(CONTACTO_VACIO);
    setEditandoId(null);
  };

  const guardarContacto = async (e) => {
    e.preventDefault();
    if (!form.detalle) {
      setError("El detalle del contacto es obligatorio");
      return;
    }
    try {
      if (editandoId) {
        await api.put(`/clientes/${id}/contactos/${editandoId}`, form);
      } else {
        await api.post(`/clientes/${id}/contactos`, form);
      }
      limpiarForm();
      await cargarCliente();
      setError("");
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al guardar contacto");
    }
  };

  const eliminarContacto = async (contactoId) => {
    if (!window.confirm("¿Eliminar este contacto?")) return;
    try {
      await api.delete(`/clientes/${id}/contactos/${contactoId}`);
      await cargarCliente();
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al eliminar contacto");
    }
  };

  if (!cliente) {
    return (
      <div className="container py-4 text-white">
        {error ? <div className="alert alert-danger">{error}</div> : <p>Cargando...</p>}
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ color: "#c9d1d9" }}>
      <Link to="/" className="btn btn-link mb-3 ps-0 text-decoration-none" style={{ color: "var(--brand-orange)" }}>
        <i className="bi bi-arrow-left me-1"></i>
        Volver a clientes
      </Link>

      {/* Tarjeta de Información Principal del Cliente */}
      <div className="card mb-4 border-0 shadow-sm" style={{ backgroundColor: "#161b22", border: "1px solid var(--border-subtle)", borderRadius: "10px" }}>
        <div className="card-body p-4">
          <h3 className="text-white fw-bold mb-1">
            {cliente.nombres} {cliente.apellidos}
          </h3>
          <p className="mb-0" style={{ color: "#8b949e", fontSize: "0.95rem" }}>
            CI: {cliente.cedulaIdentidad} {cliente.empresa && `· ${cliente.empresa}`}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        {/* Listado de contactos */}
        <div className="col-md-7">
          <h5 className="mb-3 text-white fw-semibold">
            <i className="bi bi-person-lines-fill me-2" style={{ color: "var(--brand-orange)" }}></i>
            Formas de contacto
          </h5>

          {cliente.contactos.length === 0 ? (
            <p className="p-4 rounded" style={{ backgroundColor: "#161b22", border: "1px dashed var(--border-subtle)", color: "#8b949e" }}>
              Este cliente aun no tiene contactos registrados.
            </p>
          ) : (
            <div className="d-flex flex-column gap-2 mb-4">
              {cliente.contactos.map((c) => (
                <div 
                  key={c._id} 
                  className="d-flex justify-content-between align-items-center p-3 rounded"
                  style={{ backgroundColor: "#161b22", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <i className={`bi ${ICONOS[c.tipoContacto]} fs-5`} style={{ color: "var(--brand-orange)" }}></i>
                    <div>
                      <strong className="text-capitalize text-white me-1">{c.tipoContacto}:</strong> 
                      <span style={{ color: "#c9d1d9" }}>{c.detalle}</span>
                      {c.preferido && (
                        <span className="badge ms-2" style={{ backgroundColor: "rgba(238, 108, 77, 0.2)", color: "var(--brand-orange)", border: "1px solid rgba(238, 108, 77, 0.4)" }}>
                          <i className="bi bi-star-fill me-1"></i> Preferido
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button 
                      className="btn btn-sm btn-outline-secondary" 
                      onClick={() => editarContacto(c)}
                      title="Editar"
                      style={{ borderColor: "var(--border-subtle)", color: "#c9d1d9" }}
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button 
                      className="btn btn-sm btn-outline-danger" 
                      onClick={() => eliminarContacto(c._id)}
                      title="Eliminar"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Formulario de Agregar / Editar Contacto */}
        <div className="col-md-5">
          <div className="card border-0 shadow-sm" style={{ backgroundColor: "#161b22", border: "1px solid var(--border-subtle)", borderRadius: "10px" }}>
            <div className="card-body p-4">
              <h5 className="card-title text-white fw-semibold mb-3">
                {editandoId ? "Editar contacto" : "Agregar contacto"}
              </h5>
              <form onSubmit={guardarContacto}>
                <div className="mb-3">
                  <label className="form-label small fw-bold" style={{ color: "#8b949e" }}>TIPO</label>
                  <select
                    className="form-select"
                    value={form.tipoContacto}
                    onChange={(e) => setForm({ ...form, tipoContacto: e.target.value })}
                    style={{ 
                      backgroundColor: "#0d1117", 
                      color: "#ffffff", 
                      borderColor: "var(--border-subtle)" 
                    }}
                  >
                    <option value="email" style={{ backgroundColor: "#0d1117", color: "#ffffff" }}>Email</option>
                    <option value="telefono" style={{ backgroundColor: "#0d1117", color: "#ffffff" }}>Telefono</option>
                    <option value="whatsapp" style={{ backgroundColor: "#0d1117", color: "#ffffff" }}>WhatsApp</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold" style={{ color: "#8b949e" }}>DETALLE</label>
                  <input
                    className="form-control"
                    value={form.detalle}
                    onChange={(e) => setForm({ ...form, detalle: e.target.value })}
                    placeholder="correo@ejemplo.com / +593..."
                    style={{ 
                      backgroundColor: "#0d1117", 
                      color: "#ffffff", 
                      borderColor: "var(--border-subtle)" 
                    }}
                  />
                </div>
                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="preferido"
                    checked={form.preferido}
                    onChange={(e) => setForm({ ...form, preferido: e.target.checked })}
                    style={{ backgroundColor: "#0d1117", borderColor: "var(--border-subtle)" }}
                  />
                  <label className="form-check-label text-white" htmlFor="preferido">
                    Marcar como preferido
                  </label>
                </div>
                <div className="d-flex gap-2">
                  <button 
                    type="submit" 
                    className="btn flex-fill fw-semibold text-white"
                    style={{ backgroundColor: "var(--brand-orange)", border: "none" }}
                  >
                    {editandoId ? "Actualizar" : "Agregar"}
                  </button>
                  {editandoId && (
                    <button 
                      type="button" 
                      className="btn btn-outline-secondary text-white" 
                      onClick={limpiarForm}
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}