import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PrivateRoute({
  children,
}) {
  const {
    usuario,
    cargandoSesion,
  } = useAuth();

  const token =
    localStorage.getItem("token");

  if (cargandoSesion) {
    return (
      <div
        style={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
        }}
      >
        <div
          className="spinner-border"
          role="status"
        />

        <span>Validando sesión...</span>
      </div>
    );
  }

  if (!usuario || !token) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return children;
}