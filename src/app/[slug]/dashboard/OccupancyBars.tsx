"use client";

interface BarbeiroOcupacao {
  nome: string;
  qtdAgendamentos: number;
  percentual: number;
  minutosTrabalhados: number;
}

interface OcupacaoData {
  geral?: number;
  porBarbeiro?: BarbeiroOcupacao[];
}

function limitarPercentual(valor: unknown): number {
  const num = Number(valor);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function formatarMinutos(minutos: unknown): string {
  const total = Math.max(0, Math.round(Number(minutos) || 0));
  if (total === 0) return "0 min";
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  if (horas === 0) return `${resto} min`;
  if (resto === 0) return `${horas}h`;
  return `${horas}h ${resto}min`;
}

function obterFaixaOcupacao(percent: number) {
  if (percent === 0) {
    return {
      barClass: "bg-zinc-700",
      textClass: "text-zinc-400",
      label: "Sem movimento",
    };
  }
  if (percent < 30) {
    return {
      barClass: "bg-rose-500",
      textClass: "text-rose-400",
      label: "Baixa",
    };
  }
  if (percent < 70) {
    return {
      barClass: "bg-amber-500",
      textClass: "text-amber-400",
      label: "Moderada",
    };
  }
  return {
    barClass: "bg-emerald-500",
    textClass: "text-emerald-400",
    label: "Alta",
  };
}

export function OccupancyMetrics({ data }: { data: OcupacaoData | null }) {
  const geral = limitarPercentual(data?.geral ?? 0);
  const porBarbeiro = Array.isArray(data?.porBarbeiro)
    ? data!.porBarbeiro
    : [];
  const faixaGeral = obterFaixaOcupacao(geral);

  return (
    <section
      aria-label="Ocupação da agenda"
      className="flex flex-col gap-4"
    >
      {/* Ocupação geral */}
      <div className="bg-zinc-900/60 p-5 sm:p-6 rounded-2xl border border-zinc-800/90">
        <div className="flex flex-wrap justify-between items-end gap-3 mb-3.5">
          <div>
            <span className="text-xs font-medium text-zinc-400">
              Capacidade da agenda
            </span>
            <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
              Ocupação geral
            </h2>
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className={`text-xs font-medium ${faixaGeral.textClass}`}>
              {faixaGeral.label}
            </span>
            <span className="text-2xl sm:text-3xl font-mono font-semibold text-amber-400 tabular-nums leading-none">
              {geral}%
            </span>
          </div>
        </div>

        <div className="w-full bg-zinc-800/80 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-amber-500 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${geral}%` }}
          />
        </div>
      </div>

      {/* Ocupação por profissional */}
      {porBarbeiro.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {porBarbeiro.map((barbeiro) => {
            const pct = limitarPercentual(barbeiro.percentual);
            const faixa = obterFaixaOcupacao(pct);
            const qtd = Number(barbeiro.qtdAgendamentos) || 0;

            return (
              <div
                key={barbeiro.nome}
                className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/80 flex flex-col gap-3"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-zinc-100 font-medium truncate">
                      {barbeiro.nome}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                      {qtd} {qtd === 1 ? "agendamento" : "agendamentos"}
                    </p>
                  </div>

                  <span className="text-sm font-mono font-semibold text-zinc-200 tabular-nums shrink-0">
                    {pct}%
                  </span>
                </div>

                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${faixa.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>
                    Em atendimento:{" "}
                    <span className="text-zinc-300 tabular-nums">
                      {formatarMinutos(barbeiro.minutosTrabalhados)}
                    </span>
                  </span>
                  <span className={faixa.textClass}>{faixa.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}