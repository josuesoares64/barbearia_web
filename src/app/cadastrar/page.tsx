"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CadastrarPage() {
  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [email, setEmail] = useState("");
  const [confirmarEmail, setConfirmarEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState("");

  const { cadastrar } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    const nomeLimpo = nome.trim();
    const sobrenomeLimpo = sobrenome.trim();
    const emailLimpo = email.trim().toLowerCase();
    const confirmarLimpo = confirmarEmail.trim().toLowerCase();

    if (!nomeLimpo || !sobrenomeLimpo) {
      setErro("Informe seu nome e sobrenome.");
      return;
    }

    if (emailLimpo !== confirmarLimpo) {
      setErro("Os e-mails digitados não são iguais. Confira e tente de novo.");
      return;
    }

    if (senha.length < 6) {
      setErro("Escolha uma senha com pelo menos 6 caracteres.");
      return;
    }

    setIsLoading(true);
    try {
      const username = `${nomeLimpo} ${sobrenomeLimpo}`;
      await cadastrar({ username, email: emailLimpo, senha });
      setSucesso(true);
    } catch (error: unknown) {
      const mensagem =
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível criar sua conta agora. Tente novamente.";
      setErro(mensagem);
    } finally {
      setIsLoading(false);
    }
  };

  if (sucesso) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 px-4 py-10">
        <div className="w-full max-w-md bg-zinc-900/70 border border-zinc-800/90 p-6 sm:p-8 rounded-2xl shadow-2xl text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <svg
              className="w-6 h-6 text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-zinc-100">
              Conta criada com sucesso
            </h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Tudo certo! Agora entre com seu e-mail e senha para configurar o
              link e os horários da sua barbearia.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold py-3 rounded-xl transition-colors cursor-pointer"
          >
            Ir para o login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            ← Voltar ao início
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
              Crie sua conta
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Em poucos minutos sua barbearia já terá um link próprio para
              receber agendamentos.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cad-nome"
                  className="text-xs font-medium text-zinc-300"
                >
                  Nome
                </label>
                <input
                  id="cad-nome"
                  type="text"
                  autoComplete="given-name"
                  autoCapitalize="words"
                  required
                  placeholder="Seu nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="cad-sobrenome"
                  className="text-xs font-medium text-zinc-300"
                >
                  Sobrenome
                </label>
                <input
                  id="cad-sobrenome"
                  type="text"
                  autoComplete="family-name"
                  autoCapitalize="words"
                  required
                  placeholder="Seu sobrenome"
                  value={sobrenome}
                  onChange={(e) => setSobrenome(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cad-email"
                className="text-xs font-medium text-zinc-300"
              >
                E-mail
              </label>
              <input
                id="cad-email"
                type="email"
                autoComplete="email"
                required
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cad-confirmar-email"
                className="text-xs font-medium text-zinc-300"
              >
                Confirme seu e-mail
              </label>
              <input
                id="cad-confirmar-email"
                type="email"
                autoComplete="email"
                required
                placeholder="Digite o e-mail novamente"
                value={confirmarEmail}
                onChange={(e) => setConfirmarEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cad-senha"
                className="text-xs font-medium text-zinc-300"
              >
                Senha
              </label>
              <div className="relative">
                <input
                  id="cad-senha"
                  type={mostrarSenha ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Mínimo de 6 caracteres"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-16 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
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
              {isLoading ? "Criando conta..." : "Criar minha conta"}
            </button>
          </form>

          <div className="pt-4 border-t border-zinc-800/80 text-center text-sm text-zinc-400">
            Já tem uma conta?{" "}
            <Link
              href="/login"
              className="text-amber-400 hover:text-amber-300 font-medium underline underline-offset-4"
            >
              Entrar no painel
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}