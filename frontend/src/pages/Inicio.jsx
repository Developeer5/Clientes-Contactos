import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Inicio() {
  const { usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/reportes/resumen")
      .then(({ data }) => setResumen(data))
      .catch((err) => setError(err.response?.data?.mensaje || "Error al cargar el resumen"));
  }, []);

  const tarjetas = [
    {
      icono: "bi-people-fill",
      titulo: "Gestión de clientes",
      texto: "Registra, consulta, edita y elimina los clientes almacenados en MongoDB.",
      boton: "Abrir clientes",
      to: "/clientes",
    },
    {
      icono: "bi-tools",
      titulo: "Gestión de trabajos",
      texto: "Registra trabajos, asigna trabajadores, actualiza estados y costos.",
      boton: "Abrir trabajos",
      to: "/trabajos",
    },
    {
      icono: "bi-person-badge-fill",
      titulo: "Trabajadores",
      texto: "Administra el personal, sus cargos y sueldos.",
      boton: "Abrir trabajadores",
      to: "/trabajadores",
    },
    {
      icono: "bi-bar-chart-fill",
      titulo: "Reportes",
      texto: "Consulta estadísticas y descarga reportes de trabajos en CSV.",
      boton: "Ver reportes",
      to: "/reportes",
    },
  ];

  return (
    <div className="dashboard-container">
      {/* Encabezado estilo Hero (Basado en la imagen) */}
      <header className="dashboard-hero">
        <p className="greeting">BIENVENIDO AL SISTEMA, {usuario?.email}</p>
        <h1 className="main-title">PLATAFORMA DE<br/>GESTIÓN CLIENTE</h1>
        <p className="subtitle">
          Administra clientes, trabajos, trabajadores y reportes desde un solo lugar.
        </p>
      </header>

      {/* Manejo de Errores */}
      {error && <div className="alert-error">{error}</div>}

      {/* KPIs Dinámicos */}
      {resumen && (
        <section className="kpi-section">
          <ResumenCard 
            icono="bi-people-fill" 
            valor={resumen.totalClientes} 
            etiqueta="Clientes" 
          />
          <ResumenCard 
            icono="bi-person-badge-fill" 
            valor={resumen.totalTrabajadores} 
            etiqueta="Trabajadores activos" 
          />
          <ResumenCard 
            icono="bi-tools" 
            valor={resumen.totalTrabajos} 
            etiqueta="Trabajos registrados" 
          />
          <ResumenCard
            icono="bi-cash-coin"
            valor={`$${Number(resumen.facturacionTotal).toLocaleString("es-EC")}`}
            etiqueta="Facturación"
            esDestacado={true}
          />
        </section>
      )}

      {/* Tarjetas de Navegación */}
      <section className="nav-grid">
        {tarjetas.map((t) => (
          <div className="nav-card" key={t.to}>
            <div className="card-header">
              <div className="icon-wrapper">
                <i className={`bi ${t.icono}`}></i>
              </div>
              <h3>{t.titulo}</h3>
            </div>
            <p>{t.texto}</p>
            <div className="card-footer">
              <Link to={t.to} className="btn-pill">
                {t.boton}
              </Link>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function ResumenCard({ icono, valor, etiqueta, esDestacado }) {
  return (
    <div className={`kpi-box ${esDestacado ? 'kpi-highlight' : ''}`}>
      <div className="kpi-info">
        <span className="kpi-label">{etiqueta}</span>
        <span className="kpi-value">{valor}</span>
      </div>
      <div className="kpi-icon">
        <i className={`bi ${icono}`}></i>
      </div>
    </div>
  );
}