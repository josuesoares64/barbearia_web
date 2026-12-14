"use client";

import { useState, Suspense } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const searchParams = useSearchParams();

  const from = searchParams.get("from");
  const backHref = from ? `/${from}/agendamento` : "/";
  const backLabel = from ? "← Voltar ao agendamento" : "← Voltar ao início";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setIsLoading(true);

    try {
      await login(email.trim(), senha);
    } catch (error: unknown) {
      const mensagem =
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível entrar. Confira seu e-mail e senha.";
      setErro(mensagem);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href={backHref}
            className="text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            {backLabel}
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-100"
          >
            <span className="w-6 h-6 rounded-md bg-amber-500 text-zinc-950 font-bold text-xs flex items-center justify-center">
              V
            </span>
            Vynce
          </Link>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800/90 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-6">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-zinc-100 tracking-tight">
              Entrar no painel
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Acesse a agenda, clientes e movimento da sua barbearia.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-xs font-medium text-zinc-300"
              >
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-senha"
                className="text-xs font-medium text-zinc-300"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="login-senha"
                  type={mostrarSenha ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="w-full px-3.5 py-2.5 pr-16 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  {mostrarSenha ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {erro && (
              <p
                role="alert"
                className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-3.5 py-2.5"
              >
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 text-sm font-semibold py-3 rounded-xl transition-colors cursor-pointer"
            >
              {isLoading ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>

          <div className="pt-4 border-t border-zinc-800/80 text-center text-sm text-zinc-400">
            Ainda não tem conta?{" "}
            <Link
              href="/cadastrar"
              className="text-amber-400 hover:text-amber-300 font-medium underline underline-offset-4"
            >
              Cadastre sua barbearia
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function LoginSkeleton() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-md h-96 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}