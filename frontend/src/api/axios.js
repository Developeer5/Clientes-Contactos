import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

// Interceptor: agrega el token guardado en localStorage a cada peticion
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta: si el token expiro o es invalido (401),
// limpiamos la sesion y mandamos al usuario al login en vez de mostrar
// un error crudo en pantalla.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      const yaEstabaLogueado = localStorage.getItem("token");
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");

      // Evita loop de redirecciones si ya estamos en /login
      if (yaEstabaLogueado && window.location.pathname !== "/login") {
        window.location.href = "/login?sesionExpirada=1";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
