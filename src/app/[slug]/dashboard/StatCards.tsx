interface StatCardsProps {
  faturamento: string | number;
  qtdServicos: number;
  qtdCancelados: number;
  qtdNoShow: number;
}

function formatarReais(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function StatCards({
  faturamento,
  qtdServicos,
  qtdCancelados,
  qtdNoShow,
}: StatCardsProps) {
  const faturamentoNum = Number(String(faturamento ?? 0).replace(",", "."));
  const faturamentoSeguro = Number.isFinite(faturamentoNum)
    ? faturamentoNum
    : 0;

  const servicosSeguro = Number.isFinite(qtdServicos) ? qtdServicos : 0;
  const faltasSeguro = Number.isFinite(qtdNoShow) ? qtdNoShow : 0;
  const canceladosSeguro = Number.isFinite(qtdCancelados) ? qtdCancelados : 0;

  const ticketMedio =
    servicosSeguro > 0 ? faturamentoSeguro / servicosSeguro : 0;

  return (
    <section
      aria-label="Resumo financeiro e de atendimentos"
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      {/* Faturamento */}
      <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800/90 flex flex-col justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-zinc-400">
            Faturamento no período
          </span>
          <p className="text-amber-400 text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums mt-2">
            {formatarReais(faturamentoSeguro)}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs pt-3 border-t border-zinc-800/70">
          <span className="text-zinc-500">Ticket médio por atendimento</span>
          <span className="text-zinc-200 font-medium tabular-nums">
            {servicosSeguro > 0 ? formatarReais(ticketMedio) : "—"}
          </span>
        </div>
      </div>

      {/* Atendimentos */}
      <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800/90 flex flex-col justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-zinc-400">
            Atendimentos concluídos
          </span>
          <p className="text-emerald-400 text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums mt-2">
            {servicosSeguro}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-zinc-800/70 text-xs">
          <div className="flex items-baseline gap-2">
            <span className="text-zinc-500">Faltas</span>
            <span className="text-amber-400 font-semibold text-sm tabular-nums">
              {faltasSeguro}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-zinc-500">Cancelados</span>
            <span className="text-rose-400 font-semibold text-sm tabular-nums">
              {canceladosSeguro}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}