import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import { api, setAccessToken } from "../services/api";
import { AuthResponse, User } from "../types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading] = useState(false);

  async function login(email: string, password: string) {
    const result = await api<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password }
    });
    setAccessToken(result.accessToken);
    setUser(result.user);
  }

  async function register(firstName: string, lastName: string, email: string, password: string) {
    const result = await api<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: { firstName, lastName, email, password }
    });
    setAccessToken(result.accessToken);
    setUser(result.user);
  }

  function logout() {
    setAccessToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth AuthProvider içinde kullanılmalıdır.");
  }
  return context;
}
