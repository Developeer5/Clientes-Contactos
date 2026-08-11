import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

function obtenerUsuarioGuardado() {
  try {
    const valor = localStorage.getItem("usuario");

    if (!valor) {
      return null;
    }

    return JSON.parse(valor);
  } catch (error) {
    localStorage.removeItem("usuario");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(
    obtenerUsuarioGuardado
  );

  const [cargandoSesion, setCargandoSesion] =
    useState(true);

  const guardarUsuario = useCallback(
    (datosUsuario) => {
      if (!datosUsuario) {
        localStorage.removeItem("usuario");
        setUsuario(null);
        return;
      }

      localStorage.setItem(
        "usuario",
        JSON.stringify(datosUsuario)
      );

      setUsuario(datosUsuario);
    },
    []
  );

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", {
      email,
      password,
    });

    localStorage.setItem("token", data.token);
    guardarUsuario(data.usuario);

    return data;
  };

  const registrar = async (
    nombre,
    email,
    password
  ) => {
    const { data } = await api.post(
      "/auth/registrar",
      {
        nombre,
        email,
        password,
      }
    );

    return data;
  };

  const cargarPerfil = useCallback(async () => {
    const { data } = await api.get(
      "/auth/perfil"
    );

    guardarUsuario(data);

    return data;
  }, [guardarUsuario]);

  const actualizarPerfil = async (
    datosPerfil
  ) => {
    const { data } = await api.put(
      "/auth/perfil",
      datosPerfil
    );

    if (data.token) {
      localStorage.setItem(
        "token",
        data.token
      );
    }

    guardarUsuario(data.usuario);

    return data;
  };

  const cambiarPassword = async (
    datosPassword
  ) => {
    const { data } = await api.put(
      "/auth/cambiar-password",
      datosPassword
    );

    return data;
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }, []);

  const cerrarSesion = logout;

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setCargandoSesion(false);
      return;
    }

    api
      .get("/auth/validar-sesion")
      .then(({ data }) => {
        guardarUsuario(data.usuario);
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        setUsuario(null);
      })
      .finally(() => {
        setCargandoSesion(false);
      });
  }, [guardarUsuario]);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargandoSesion,
        login,
        registrar,
        logout,
        cerrarSesion,
        cargarPerfil,
        actualizarPerfil,
        cambiarPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider"
    );
  }

  return contexto;
}