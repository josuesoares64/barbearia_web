"use client";

import type { ReactNode } from "react";

type PlanoTipo = "trial" | "starter" | "pro" | "premium";

const HIERARQUIA: PlanoTipo[] = ["trial", "starter", "pro", "premium"];

const LABEL_PLANO: Record<PlanoTipo, string> = {
  trial: "Trial",
  starter: "Starter",
  pro: "Pro",
  premium: "Premium",
};

const BENEFICIO_PLANO: Record<PlanoTipo, string> = {
  trial: "Recursos iniciais para testar a agenda da sua barbearia.",
  starter: "Ideal para organizar os horários do dia a dia com seus clientes.",
  pro: "Acompanhe faturamento real, faltas e a ocupação de cada barbeiro em um só lugar.",
  premium: "Gestão completa com indicadores avançados para escalar sua equipe.",
};

function normalizarPlano(valor: string): PlanoTipo {
  const limpo = (valor || "").toLowerCase().trim() as PlanoTipo;
  return HIERARQUIA.includes(limpo) ? limpo : "trial";
}

function temAcesso(planoAtual: PlanoTipo, planoNecessario: PlanoTipo): boolean {
  return (
    HIERARQUIA.indexOf(normalizarPlano(planoAtual)) >=
    HIERARQUIA.indexOf(normalizarPlano(planoNecessario))
  );
}

interface PlanGateProps {
  planoAtual: PlanoTipo;
  planoNecessario: PlanoTipo;
  children: ReactNode;
  titulo?: string;
  descricao?: string;
}

export function PlanGate({
  planoAtual,
  planoNecessario,
  children,
  titulo,
  descricao,
}: PlanGateProps) {
  const planoAlvo = normalizarPlano(planoNecessario);

  if (temAcesso(planoAtual, planoAlvo)) {
    return <>{children}</>;
  }

  const nomePlano = LABEL_PLANO[planoAlvo];
  const textoWhatsapp = encodeURIComponent(
    `Olá! Uso a Vynce na minha barbearia e quero saber como liberar o plano ${nomePlano}.`,
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Aviso de plano */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-zinc-900/70 border border-zinc-800/90 rounded-2xl p-4 sm:px-6 sm:py-4 gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <svg
              className="w-4 h-4 text-amber-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" strokeWidth={1.6} />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.6}
                d="M7 11V7a5 5 0 0110 0v4"
              />
            </svg>
          </div>

          <div>
            <p className="text-zinc-100 text-sm font-semibold">
              {titulo ?? (
                <>
                  Recurso do plano{" "}
                  <span className="text-amber-400">{nomePlano}</span>
                </>
              )}
            </p>
            <p className="text-zinc-400 text-xs mt-0.5 leading-relaxed">
              {descricao ?? BENEFICIO_PLANO[planoAlvo]}
            </p>
          </div>
        </div>

        <a
          href={`https://wa.me/558881185172?text=${textoWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start sm:self-auto shrink-0 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold py-2 px-4 rounded-xl text-xs transition-colors whitespace-nowrap"
        >
          Liberar plano {nomePlano}
        </a>
      </div>

      {/* Prévia visual bloqueada */}
      {children && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none opacity-35 blur-sm overflow-hidden rounded-2xl"
        >
          {children}
        </div>
      )}
    </div>
  );
}