import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { api, clearSession, getRefreshToken, setSession } from "../services/api";
import type { AuthResponse, User } from "../types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const [access, refresh, storedUser] = await Promise.all([
          SecureStore.getItemAsync("shareshelf_access"),
          SecureStore.getItemAsync("shareshelf_refresh"),
          SecureStore.getItemAsync("shareshelf_user")
        ]);
        if (access && refresh && storedUser) {
          setSession(access, refresh);
          setUser(JSON.parse(storedUser) as User);
        }
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, []);

  async function saveAuth(result: AuthResponse) {
    setSession(result.accessToken, result.refreshToken);
    setUser(result.user);
    await Promise.all([
      SecureStore.setItemAsync("shareshelf_access", result.accessToken),
      SecureStore.setItemAsync("shareshelf_refresh", result.refreshToken),
      SecureStore.setItemAsync("shareshelf_user", JSON.stringify(result.user))
    ]);
  }

  async function login(email: string, password: string) {
    const result = await api<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: { email, password }
    });
    await saveAuth(result);
  }

  async function register(firstName: string, lastName: string, email: string, password: string) {
    const result = await api<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: { firstName, lastName, email, password }
    });
    await saveAuth(result);
  }

  async function logout() {
    try {
      await api("/api/auth/mobile/logout", { method: "POST", body: { refreshToken: getRefreshToken() } });
    } finally {
      clearSession();
      setUser(null);
      await Promise.all([
        SecureStore.deleteItemAsync("shareshelf_access"),
        SecureStore.deleteItemAsync("shareshelf_refresh"),
        SecureStore.deleteItemAsync("shareshelf_user")
      ]);
    }
  }

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth AuthProvider içinde kullanılmalıdır.");
  return context;
}
