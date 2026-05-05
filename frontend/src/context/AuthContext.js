// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import { API_BASE_PATH } from "../config/api";

const AuthContext = createContext();
const PREFERENCES_API_URL = `${API_BASE_PATH}/preferences/`;

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch(PREFERENCES_API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Sessão inválida");
        setProfile(await response.json());
      } catch {
        setProfile(null);
      }
    }

    if (token) fetchProfile();
    else setProfile(null);
  }, [token]);

  const login = (jwt) => setToken(jwt);
  const logout = () => {
    setToken(null);
    setProfile(null);
  };
  const refreshProfile = async () => {
    if (!token) return;
    const response = await fetch(PREFERENCES_API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      setProfile(await response.json());
    }
  };

  return (
    <AuthContext.Provider value={{ token, profile, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
