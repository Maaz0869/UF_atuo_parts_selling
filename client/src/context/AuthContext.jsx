import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";
import { DEMO_AUTH, demoLogin, demoRegister } from "@/lib/demoAuth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, restore the session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("uf_user");
    const token = localStorage.getItem("uf_token");
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const persist = (data) => {
    const { token, ...userInfo } = data;
    localStorage.setItem("uf_token", token);
    localStorage.setItem("uf_user", JSON.stringify(userInfo));
    setUser(userInfo);
  };

  const login = async (email, password) => {
    // Demo mode: skip the backend entirely (see @/lib/demoAuth)
    if (DEMO_AUTH) {
      const data = await demoLogin(email, password);
      persist(data);
      return data;
    }
    const { data } = await api.post("/auth/login", { email, password });
    persist(data);
    return data;
  };

  const register = async (payload) => {
    if (DEMO_AUTH) {
      const data = await demoRegister(payload);
      persist(data);
      return data;
    }
    const { data } = await api.post("/auth/register", payload);
    persist(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("uf_token");
    localStorage.removeItem("uf_user");
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isSeller: user?.role === "seller" || user?.role === "admin",
    isAdmin: user?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
