import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as api from "../api";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  checking: boolean; // true while we ask the server "who is logged in?"
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  // On page load, the login cookie (if any) tells the server who we are
  useEffect(() => {
    api
      .getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  async function login(email: string, password: string) {
    setUser(await api.login(email, password));
  }

  async function signup(name: string, email: string, password: string) {
    setUser(await api.signup(name, email, password));
  }

  async function logout() {
    await api.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, checking, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
