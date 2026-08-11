import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

import "./index.css";
try {
  const configuracionGuardada =
    JSON.parse(
      localStorage.getItem(
        "configuracionSistema"
      )
    );

  if (
    configuracionGuardada
      ?.interfazCompacta
  ) {
    document.body.classList.add(
      "interfaz-compacta"
    );
  }
} catch {
  localStorage.removeItem(
    "configuracionSistema"
  );
}
ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);