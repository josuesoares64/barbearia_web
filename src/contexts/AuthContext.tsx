"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

export interface User {
  id: string;
  username?: string;
  name?: string;
  email: string;
  role: string;
  slug: string;
  plan: string;
}

interface JwtPayload {
  id?: string | number;
  username?: string;
  name?: string;
  email?: string;
  role?: string;
  slug?: string;
  plan?: string;
  exp?: number;
}

interface RegisterInput {
  username: string;
  email: string;
  senha: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  cadastrar: (dados: RegisterInput) => Promise<void>;
  atualizarUsuario: (parcial: Partial<User>) => void;
}

const TOKEN_COOKIE = "barber.token";
const USER_COOKIE = "barber.user";

const COOKIE_OPTIONS: Cookies.CookieAttributes = {
  expires: 7,
  sameSite: "lax",
  path: "/",
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

function tokenExpirado(token: string): boolean {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    if (!decoded.exp) return false;
    return decoded.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const limparSessaoLocal = useCallback(() => {
    Cookies.remove(TOKEN_COOKIE, { path: "/" });
    Cookies.remove(USER_COOKIE, { path: "/" });
    setUser(null);
  }, []);

  useEffect(() => {
    const token = Cookies.get(TOKEN_COOKIE);
    const savedUser = Cookies.get(USER_COOKIE);

    if (token && savedUser && !tokenExpirado(token)) {
      try {
        const parsed = JSON.parse(savedUser) as User;
        setUser(parsed);
      } catch {
        limparSessaoLocal();
      }
    } else if (token || savedUser) {
      limparSessaoLocal();
    }

    setLoading(false);
  }, [limparSessaoLocal]);

  const login = async (email: string, senha: string) => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), senha }),
      },
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "E-mail ou senha inválidos.");
    }

    const token: string | undefined = data.accessToken;
    if (!token) {
      throw new Error("Resposta de autenticação inválida do servidor.");
    }

    const decoded = jwtDecode<JwtPayload>(token);
    const slug = data.slug || decoded.slug || "";

    const userData: User = {
      id: String(decoded.id ?? data.user?.id ?? ""),
      username:
        data.username ||
        data.user?.username ||
        decoded.username ||
        decoded.name ||
        "",
      name: data.user?.name || decoded.name || "",
      email: decoded.email || data.user?.email || email.trim(),
      role: (decoded.role || data.user?.role || "").toLowerCase(),
      slug,
      plan: (data.plan || decoded.plan || "trial").toLowerCase(),
    };

    Cookies.set(TOKEN_COOKIE, token, COOKIE_OPTIONS);
    Cookies.set(USER_COOKIE, JSON.stringify(userData), COOKIE_OPTIONS);
    setUser(userData);

    if (!slug) {
      router.push("/criar-barbearia");
    } else {
      router.push(`/${slug}/dashboard`);
    }
  };

  const cadastrar = async ({ username, email, senha }: RegisterInput) => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          senha,
        }),
      },
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Não foi possível criar sua conta.");
    }
  };

  const atualizarUsuario = useCallback((parcial: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const atualizado = { ...prev, ...parcial };
      Cookies.set(USER_COOKIE, JSON.stringify(atualizado), COOKIE_OPTIONS);
      return atualizado;
    });
  }, []);

  const logout = useCallback(() => {
    limparSessaoLocal();
    router.push("/login");
  }, [limparSessaoLocal, router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        cadastrar,
        atualizarUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);