"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface AuthUser {
  username?: string | null;
  name?: string | null;
  email?: string | null;
}

function formatarNomeProprio(texto: string): string {
  const limpo = texto.trim();
  if (!limpo) return "";
  return limpo.charAt(0).toUpperCase() + limpo.slice(1).toLowerCase();
}

function obterPrimeiroNome(user: AuthUser | null | undefined): string {
  const nomeBruto = user?.username?.trim() || user?.name?.trim();
  if (nomeBruto) {
    const primeiro = nomeBruto.split(/\s+/)[0];
    return formatarNomeProprio(primeiro);
  }

  if (user?.email) {
    const usuarioEmail = user.email.split("@")[0] ?? "";
    const primeiroTrecho = usuarioEmail.split(/[._-]/)[0] ?? "";
    const formatado = formatarNomeProprio(primeiroTrecho);
    if (formatado) return formatado;
  }

  return "parceiro";
}

function obterSaudacao(hora: number): string {
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

export function DashboardWelcome({ slug }: { slug?: string }) {
  const { user } = useAuth() as { user: AuthUser | null | undefined };

  const [saudacao, setSaudacao] = useState("Olá");
  const [dataAtual, setDataAtual] = useState("");

  useEffect(() => {
    const agora = new Date();
    setSaudacao(obterSaudacao(agora.getHours()));

    const dataFormatada = agora.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    setDataAtual(
      dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1),
    );
  }, []);

  const nomeParaExibir = obterPrimeiroNome(user);

  return (
    <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800/80 pb-6">
      <div>
        {dataAtual && (
          <p className="text-xs text-zinc-500 mb-1.5">{dataAtual}</p>
        )}
        <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-100 tracking-tight">
          {saudacao},{" "}
          <span className="text-amber-400">{nomeParaExibir}</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Acompanhe os agendamentos de hoje, o faturamento e o movimento da sua
          barbearia.
        </p>
      </div>

      {slug && (
        <a
          href={`/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start sm:self-auto inline-flex items-center gap-2 text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Ver página de agendamento
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </section>
  );
}