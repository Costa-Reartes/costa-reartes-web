"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api } from "./api";
import {
  clearSession,
  persistSession,
  readSession,
  type StoredUser,
} from "./auth-storage";

type User = StoredUser;

interface GoogleAuthResponse {
  access_token: string;
  /** El backend lo devuelve hoy; se trata como opcional por robustez. */
  user?: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  /** Intercambia el ID token de Google por la sesión del backoffice. */
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      // readSession ya descarta sesiones corruptas ("undefined", JSON inválido) o expiradas.
      const session = readSession();
      if (session) {
        setToken(session.token);
        setUser(session.user);
      }
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const data = await api.post<GoogleAuthResponse>("/auth/google", { idToken });
    // `persistSession` valida la respuesta: si falta `user`, lo arma desde el JWT
    // (`sub`, `email`); nunca guarda `undefined`.
    const user = persistSession(data?.access_token, data?.user);
    setToken(data.access_token);
    setUser(user);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loginWithGoogle, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
