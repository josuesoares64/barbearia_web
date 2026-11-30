"use client";

interface Appointment {
  id: string;
  data: string;
  horario: string;
  servico: string;
  valor: string;
  cliente: string;
  phone?: string;
  barbeiro: string;
  status: string;
}

interface TableProps {
  agendamentos: Appointment[];
  onFinalizar: (id: string) => void;
  onExcluir: (id: string) => void;
  updatingId?: string | null;
  showOnlyPending?: boolean;
}

function formatarDataBr(data: string): string {
  if (!data) return "—";
  if (/^\d{4}-\d{2}-\d{2}/.test(data)) {
    const [ano, mes, dia] = data.slice(0, 10).split("-");
    return `${dia}/${mes}/${ano}`;
  }
  return data;
}

function formatarMoeda(valor: string | number): string {
  const numero = Number(String(valor ?? "0").replace(",", "."));
  if (!Number.isFinite(numero)) return "R$ 0,00";
  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function gerarLinkWhatsApp(telefone?: string): string | null {
  if (!telefone) return null;
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length < 10) return null;
  const comDdi = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${comDdi}`;
}

function obterStatusInfo(status?: string) {
  const normalizado = status?.toLowerCase();
  if (normalizado === "completed") {
    return { label: "Finalizado", classe: "text-emerald-400" };
  }
  if (normalizado === "no_show") {
    return { label: "Faltou", classe: "text-rose-400" };
  }
  return { label: "Aguardando", classe: "text-amber-400" };
}

export function AppointmentTable({
  agendamentos,
  onFinalizar,
  onExcluir,
  updatingId,
  showOnlyPending = true,
}: TableProps) {
  const filteredAgendamentos = showOnlyPending
    ? agendamentos.filter((ag) => {
        const st = ag.status?.toLowerCase();
        return st === "scheduled" || st === "pending" || !st;
      })
    : agendamentos;

  if (filteredAgendamentos.length === 0) {
    return (
      <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800/90 px-6 py-12 text-center">
        <p className="text-sm font-medium text-zinc-300">
          Nenhum atendimento pendente neste período
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          Novos agendamentos feitos pelo seu link aparecerão aqui
          automaticamente.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Visualização em cards no celular */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filteredAgendamentos.map((ag) => {
          const st = ag.status?.toLowerCase();
          const pendente = st === "scheduled" || st === "pending" || !st;
          const statusInfo = obterStatusInfo(ag.status);
          const whatsappUrl = gerarLinkWhatsApp(ag.phone);
          const processando = updatingId === ag.id;

          return (
            <article
              key={ag.id}
              className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-base font-semibold text-amber-400 tabular-nums">
                      {ag.horario?.substring(0, 5) || "—"}
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {formatarDataBr(ag.data)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-zinc-100 mt-1">
                    {ag.cliente}
                  </p>
                </div>

                <span className={`text-xs font-medium ${statusInfo.classe}`}>
                  {statusInfo.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 border-t border-zinc-800/70 pt-3">
                <div>
                  <span className="text-zinc-200 font-medium">
                    {ag.servico}
                  </span>
                  <span className="text-zinc-600 mx-1.5">·</span>
                  <span className="text-amber-400 font-medium tabular-nums">
                    {formatarMoeda(ag.valor)}
                  </span>
                </div>
                <span className="text-zinc-500">com {ag.barbeiro}</span>
              </div>

              {ag.phone && (
                <div className="text-xs">
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-400 hover:text-emerald-400 transition-colors tabular-nums"
                    >
                      WhatsApp: {ag.phone} ↗
                    </a>
                  ) : (
                    <span className="text-zinc-400 tabular-nums">
                      Tel: {ag.phone}
                    </span>
                  )}
                </div>
              )}

              {pendente && (
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onFinalizar(ag.id)}
                    disabled={processando}
                    className="min-h-[40px] bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 border border-emerald-500/30 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
                  >
                    {processando ? "Salvando..." : "Finalizar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onExcluir(ag.id)}
                    disabled={processando}
                    className="min-h-[40px] bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-zinc-950 border border-rose-500/30 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
                  >
                    {processando ? "Salvando..." : "Faltou"}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Tabela no desktop */}
      <div className="hidden md:block bg-zinc-900/60 rounded-2xl border border-zinc-800/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900/90 border-b border-zinc-800 text-zinc-400 text-xs font-medium">
              <tr>
                <th className="px-5 py-3.5">Horário</th>
                <th className="px-5 py-3.5">Serviço</th>
                <th className="px-5 py-3.5">Cliente</th>
                <th className="px-5 py-3.5">Profissional</th>
                <th className="px-5 py-3.5">Situação</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredAgendamentos.map((ag) => {
                const st = ag.status?.toLowerCase();
                const pendente = st === "scheduled" || st === "pending" || !st;
                const statusInfo = obterStatusInfo(ag.status);
                const whatsappUrl = gerarLinkWhatsApp(ag.phone);
                const processando = updatingId === ag.id;

                return (
                  <tr
                    key={ag.id}
                    className="hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-mono text-amber-400 font-semibold text-sm tabular-nums">
                        {ag.horario?.substring(0, 5) || "—"}
                      </div>
                      <div className="text-xs text-zinc-500 tabular-nums mt-0.5">
                        {formatarDataBr(ag.data)}
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="text-zinc-100 font-medium">
                        {ag.servico}
                      </div>
                      <div className="text-xs text-amber-400/90 tabular-nums mt-0.5">
                        {formatarMoeda(ag.valor)}
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="text-zinc-200 font-medium">
                        {ag.cliente}
                      </div>
                      {ag.phone &&
                        (whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-zinc-400 hover:text-emerald-400 transition-colors tabular-nums mt-0.5 inline-block"
                          >
                            {ag.phone}
                          </a>
                        ) : (
                          <div className="text-xs text-zinc-400 tabular-nums mt-0.5">
                            {ag.phone}
                          </div>
                        ))}
                    </td>

                    <td className="px-5 py-3.5 text-zinc-300">
                      {ag.barbeiro || "—"}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${statusInfo.classe}`}
                      >
                        {statusInfo.label}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {pendente ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onFinalizar(ag.id)}
                            disabled={processando}
                            className="bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 border border-emerald-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {processando ? "Salvando..." : "Finalizar"}
                          </button>
                          <button
                            type="button"
                            onClick={() => onExcluir(ag.id)}
                            disabled={processando}
                            className="bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-zinc-950 border border-rose-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {processando ? "Salvando..." : "Faltou"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-500">Concluído</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}