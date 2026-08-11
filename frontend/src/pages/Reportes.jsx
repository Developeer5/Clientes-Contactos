import { useEffect, useState } from "react";
import api from "../api/axios";

const ETIQUETA_ESTADO = {
  pendiente: { texto: "Pendiente" },
  en_progreso: { texto: "En progreso" },
  completado: { texto: "Completado" },
};

export default function Reportes() {
  const [facturacion, setFacturacion] = useState([]);
  const [nomina, setNomina] = useState([]);
  const [porEstado, setPorEstado] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const [f, n, e] = await Promise.all([
          api.get("/reportes/facturacion-por-cliente"),
          api.get("/reportes/nomina-por-cargo"),
          api.get("/reportes/trabajos-por-estado"),
        ]);
        setFacturacion(f.data);
        setNomina(n.data);
        setPorEstado(e.data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.mensaje || "Error al cargar los reportes");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const descargarCSV = async () => {
    try {
      const { data } = await api.get("/reportes/trabajos.csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "trabajos.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Error al descargar el CSV");
    }
  };

  return (
    <div className="dashboard-container">
      {/* Encabezado Principal Estilo UI Real */}
      <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-2">
        <div>
          <span className="text-uppercase fw-semibold" style={{ fontSize: "0.75rem", letterSpacing: "1.5px", color: "var(--text-muted)" }}>
            Análisis y Datos
          </span>
          <h2 className="main-title fs-2 mb-0 mt-1" style={{ fontSize: "2.8rem", color: "#ffffff" }}>Reportes</h2>
        </div>
        <button className="btn-ui-orange d-flex align-items-center gap-2" onClick={descargarCSV}>
          <i className="bi bi-download"></i>
          <span>Exportar trabajos a CSV</span>
        </button>
      </div>

      {error && (
        <div className="alert-error p-3 mb-4">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="text-center py-5" style={{ color: "var(--text-muted)" }}>Cargando reportes...</div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {/* Facturación por cliente */}
          <div className="bento-box p-4" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)", borderRadius: "4px" }}>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <div>
                <h3 className="fs-5 mb-1" style={{ color: "#ffffff", fontWeight: 700 }}>Facturación por cliente</h3>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Suma de costos de trabajos, agrupado con $lookup + $group</span>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table mb-0 align-middle" style={{ color: "#ffffff", "--bs-table-bg": "transparent", "--bs-table-color": "#ffffff" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                    <th className="pb-3 bg-transparent border-bottom-0">Cliente</th>
                    <th className="pb-3 bg-transparent border-bottom-0">Empresa</th>
                    <th className="pb-3 bg-transparent border-bottom-0">Trabajos</th>
                    <th className="pb-3 bg-transparent border-bottom-0">Total facturado</th>
                  </tr>
                </thead>
                <tbody>
                  {facturacion.length === 0 ? (
                    <tr><td colSpan="4" className="text-muted text-center py-4 bg-transparent">Sin datos todavía</td></tr>
                  ) : (
                    facturacion.map((f) => (
                      <tr key={f.clienteId} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                        <td className="py-3 bg-transparent" style={{ color: "#c9d1d9" }}>{f.nombreCliente}</td>
                        <td className="py-3 bg-transparent" style={{ color: "var(--text-muted)" }}>{f.empresa || "—"}</td>
                        <td className="py-3 bg-transparent" style={{ color: "#c9d1d9" }}>{f.cantidadTrabajos}</td>
                        <td className="py-3 bg-transparent fw-bold" style={{ color: "#ffffff" }}>${Number(f.totalFacturado).toLocaleString("es-EC")}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="row g-4" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.25rem" }}>
            {/* Nómina por cargo */}
            <div className="bento-box p-4 h-100 d-flex flex-column" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)", borderRadius: "4px" }}>
              <div className="mb-4">
                <h3 className="fs-5 mb-0" style={{ color: "#ffffff", fontWeight: 700 }}>Nómina por cargo</h3>
              </div>
              <div className="table-responsive mt-auto">
                <table className="table mb-0 align-middle" style={{ color: "#ffffff", "--bs-table-bg": "transparent", "--bs-table-color": "#ffffff" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                      <th className="pb-3 bg-transparent border-bottom-0">Cargo</th>
                      <th className="pb-3 bg-transparent border-bottom-0">Trabajadores</th>
                      <th className="pb-3 bg-transparent border-bottom-0">Sueldo prom.</th>
                      <th className="pb-3 bg-transparent border-bottom-0">Nómina total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nomina.length === 0 ? (
                      <tr><td colSpan="4" className="text-muted text-center py-4 bg-transparent">Sin datos todavía</td></tr>
                    ) : (
                      nomina.map((n) => (
                        <tr key={n.cargo} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                          <td className="py-3 bg-transparent" style={{ color: "#c9d1d9" }}>{n.cargo}</td>
                          <td className="py-3 bg-transparent" style={{ color: "var(--text-muted)" }}>{n.cantidadTrabajadores}</td>
                          <td className="py-3 bg-transparent" style={{ color: "#c9d1d9" }}>${Number(n.sueldoPromedio).toLocaleString("es-EC")}</td>
                          <td className="py-3 bg-transparent fw-bold" style={{ color: "#ffffff" }}>${Number(n.nominaTotal).toLocaleString("es-EC")}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Trabajos por estado */}
            <div className="bento-box p-4 h-100 d-flex flex-column" style={{ backgroundColor: "var(--bento-card-light)", border: "1px solid var(--border-subtle)", borderRadius: "4px" }}>
              <div className="mb-4">
                <h3 className="fs-5 mb-0" style={{ color: "#ffffff", fontWeight: 700 }}>Trabajos por estado</h3>
              </div>
              <div className="table-responsive mt-auto">
                <table className="table mb-0 align-middle" style={{ color: "#ffffff", "--bs-table-bg": "transparent", "--bs-table-color": "#ffffff" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border-subtle)", color: "var(--text-muted)", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                      <th className="pb-3 bg-transparent border-bottom-0">Estado</th>
                      <th className="pb-3 bg-transparent border-bottom-0">Cantidad</th>
                      <th className="pb-3 bg-transparent border-bottom-0">Costo total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {porEstado.length === 0 ? (
                      <tr><td colSpan="3" className="text-muted text-center py-4 bg-transparent">Sin datos todavía</td></tr>
                    ) : (
                      porEstado.map((p) => {
                        const estText = ETIQUETA_ESTADO[p.estado]?.texto || p.estado.replace("_", " ");
                        return (
                          <tr key={p.estado} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                            <td className="py-3 bg-transparent" style={{ color: "#c9d1d9" }}>{estText}</td>
                            <td className="py-3 bg-transparent" style={{ color: "var(--text-muted)" }}>{p.cantidad}</td>
                            <td className="py-3 bg-transparent fw-bold" style={{ color: "#ffffff" }}>${Number(p.costoTotal).toLocaleString("es-EC")}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}