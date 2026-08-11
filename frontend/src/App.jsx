import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";

import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Inicio from "./pages/Inicio";
import Clientes from "./pages/Clientes";
import ClienteDetalle from "./pages/ClienteDetalle";
import Trabajadores from "./pages/Trabajadores";
import Trabajos from "./pages/Trabajos";
import Reportes from "./pages/Reportes";
import Perfil from "./pages/Perfil";
import Configuracion from "./pages/Configuracion";

function RutaPrivada({ children }) {
  return (
    <PrivateRoute>
      {children}
    </PrivateRoute>
  );
}

export default function App() {
  const location = useLocation();

  const esPantallaPublica =
    location.pathname === "/login" ||
    location.pathname === "/registro";

  return (
    <>
      {!esPantallaPublica && <Navbar />}

      <Routes>
        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/registro"
          element={<Registro />}
        />

        <Route
          path="/"
          element={
            <RutaPrivada>
              <Inicio />
            </RutaPrivada>
          }
        />

        <Route
          path="/clientes"
          element={
            <RutaPrivada>
              <Clientes />
            </RutaPrivada>
          }
        />

        <Route
          path="/clientes/:id"
          element={
            <RutaPrivada>
              <ClienteDetalle />
            </RutaPrivada>
          }
        />

        <Route
          path="/trabajadores"
          element={
            <RutaPrivada>
              <Trabajadores />
            </RutaPrivada>
          }
        />

        <Route
          path="/trabajos"
          element={
            <RutaPrivada>
              <Trabajos />
            </RutaPrivada>
          }
        />

        <Route
          path="/reportes"
          element={
            <RutaPrivada>
              <Reportes />
            </RutaPrivada>
          }
        />

        <Route
          path="/perfil"
          element={
            <RutaPrivada>
              <Perfil />
            </RutaPrivada>
          }
        />

        <Route
          path="/configuracion"
          element={
            <RutaPrivada>
              <Configuracion />
            </RutaPrivada>
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />
      </Routes>
    </>
  );
}