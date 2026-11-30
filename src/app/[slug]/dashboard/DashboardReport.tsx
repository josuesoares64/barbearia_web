"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { AppointmentTable } from "./AppointmentTable";
import { StatCards } from "./StatCards";
import { OccupancyMetrics } from "./OccupancyBars";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { PlanGate } from "@/app/components/PlanGate";
import { useAuth } from "@/contexts/AuthContext";

const INTERVALO_ATUALIZACAO_MS = 20_000;

function formatarDataLocal(date: Date): string {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, "0");
  const dia = String(date.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function somarDias(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return formatarDataLocal(d);
}

function inicioDoMes(): string {
  const d = new Date();
  return formatarDataLocal(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function DashboardReport({ slug }: { slug: string }) {
  const { user } = useAuth();

  const [reportData, setReportData] = useState<any>(null);
  const [occupancyData, setOccupancyData] = useState<any>(null);
  const [agendamentosBrutos, setAgendamentosBrutos] = useState<any[]>([]);
  const [barbeiros, setBarbeiros] = useState<any[]>([]);

  const [carregandoInicial, setCarregandoInicial] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [autoAtualizar, setAutoAtualizar] = useState(true);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<string>("");
  const [novosAgendamentos, setNovosAgendamentos] = useState(0);
  const [erroAcao, setErroAcao] = useState("");
  const [confirmarFaltaId, setConfirmarFaltaId] = useState<string | null>(null);
  const [processandoFalta, setProcessandoFalta] = useState(false);

  const hoje = formatarDataLocal(new Date());
  const [dataInicio, setDataInicio] = useState(hoje);
  const [dataFim, setDataFim] = useState(hoje);
  const [barbeiroId, setBarbeiroId] = useState("todos");

  const idsConhecidosRef = useRef<Set<string> | null>(null);
  const requisicaoEmAndamentoRef = useRef(false);

  const isDono = user?.role === "dono";
  const planoAtual = (user?.plan || "trial") as
    | "trial"
    | "starter"
    | "pro"
    | "premium";
  const temPlanoMetricas = ["pro", "premium"].includes(planoAtual);
  const barbeiroSelecionadoId = isDono
    ? barbeiroId
    : String(user?.id ?? "todos");

  // Carrega a lista de barbeiros
  useEffect(() => {
    async function loadBarbers() {
      if (!slug || slug === "undefined") return;
      try {
        const resB = await fetchWithAuth(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers`,
        );
        if (!resB.ok) return;
        const data = await resB.json();
        setBarbeiros(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erro ao carregar profissionais:", err);
      }
    }
    loadBarbers();
  }, [slug]);

  // Busca dados (suporta modo silencioso para atualização automática em tempo real)
  const fetchData = useCallback(
    async (silencioso = false) => {
      if (!slug || slug === "undefined" || !user) return;
      if (requisicaoEmAndamentoRef.current) return;

      requisicaoEmAndamentoRef.current = true;
      if (!silencioso) {
        setAtualizando(true);
      }

      try {
        let barbeiroQuery = "";
        if (barbeiroSelecionadoId !== "todos") {
          const selecionado = barbeiros.find(
            (b) => String(b.id) === String(barbeiroSelecionadoId),
          );
          if (selecionado?.username) {
            barbeiroQuery = `&barbeiro=${encodeURIComponent(
              selecionado.username.replace(/\s+/g, "-"),
            )}`;
          }
        }

        const resAg = await fetchWithAuth(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment?inicio=${dataInicio}&fim=${dataFim}`,
        );

        if (resAg.ok) {
          const data = await resAg.json();
          const lista = Array.isArray(data) ? data : [];

          // Detecta novos agendamentos chegados após o carregamento inicial
          const idsAtuais = new Set(lista.map((item: any) => String(item.id)));
          if (silencioso && idsConhecidosRef.current !== null) {
            let entrouNovo = 0;
            idsAtuais.forEach((id) => {
              if (!idsConhecidosRef.current!.has(id)) {
                entrouNovo += 1;
              }
            });
            if (entrouNovo > 0) {
              setNovosAgendamentos((prev) => prev + entrouNovo);
            }
          }
          idsConhecidosRef.current = idsAtuais;
          setAgendamentosBrutos(lista);
        } else if (!silencioso) {
          setAgendamentosBrutos([]);
        }

        if (isDono && temPlanoMetricas) {
          const [resFat, resOcup] = await Promise.all([
            fetchWithAuth(
              `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/dashboard/faturamento?inicio=${dataInicio}&fim=${dataFim}${barbeiroQuery}`,
            ),
            fetchWithAuth(
              `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/dashboard/ocupacao?inicio=${dataInicio}&fim=${dataFim}`,
            ),
          ]);

          if (resFat.ok) setReportData(await resFat.json());
          else if (!silencioso) setReportData(null);

          if (resOcup.ok) setOccupancyData(await resOcup.json());
          else if (!silencioso) setOccupancyData(null);
        }

        setUltimaAtualizacao(
          new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
        setErroAcao("");
      } catch (err) {
        console.error("Erro ao carregar relatório:", err);
        if (!silencioso) {
          setErroAcao(
            "Não foi possível sincronizar os dados agora. Tente atualizar novamente.",
          );
        }
      } finally {
        requisicaoEmAndamentoRef.current = false;
        setCarregandoInicial(false);
        setAtualizando(false);
      }
    },
    [
      slug,
      dataInicio,
      dataFim,
      barbeiroSelecionadoId,
      barbeiros,
      isDono,
      user,
      temPlanoMetricas,
    ],
  );

  // Reinicia baseline de novos agendamentos quando o usuário muda os filtros
  useEffect(() => {
    idsConhecidosRef.current = null;
    setNovosAgendamentos(0);
  }, [dataInicio, dataFim, barbeiroSelecionadoId]);

  // Carga inicial e quando filtros mudam
  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  // Atualização automática sem WebSocket (polling + foco/visibilidade da aba)
  useEffect(() => {
    if (!autoAtualizar || !user) return;

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchData(true);
      }
    }, INTERVALO_ATUALIZACAO_MS);

    const aoVoltarParaAba = () => {
      if (document.visibilityState === "visible") {
        fetchData(true);
      }
    };

    const aoFocarJanela = () => {
      fetchData(true);
    };

    document.addEventListener("visibilitychange", aoVoltarParaAba);
    window.addEventListener("focus", aoFocarJanela);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", aoVoltarParaAba);
      window.removeEventListener("focus", aoFocarJanela);
    };
  }, [autoAtualizar, user, fetchData]);

  // Finalizar agendamento
  const handleFinalizar = async (id: string) => {
    setErroAcao("");
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/${id}/status`,
        { method: "PATCH", body: JSON.stringify({ status: "completed" }) },
      );
      if (!res.ok) throw new Error("Falha ao concluir atendimento.");

      setAgendamentosBrutos((prev) =>
        prev.map((ag) => (ag.id === id ? { ...ag, status: "completed" } : ag)),
      );
      fetchData(true);
    } catch {
      setErroAcao("Não foi possível concluir este agendamento. Tente de novo.");
    }
  };

  // Abre confirmação inline para falta (no-show)
  const handleNoShow = (id: string) => {
    setConfirmarFaltaId(id);
  };

  const confirmarNoShow = async () => {
    if (!confirmarFaltaId) return;
    setProcessandoFalta(true);
    setErroAcao("");

    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/${confirmarFaltaId}/status`,
        { method: "PATCH", body: JSON.stringify({ status: "no_show" }) },
      );
      if (!res.ok) throw new Error("Falha ao registrar falta.");

      setAgendamentosBrutos((prev) =>
        prev.map((ag) =>
          ag.id === confirmarFaltaId ? { ...ag, status: "no_show" } : ag,
        ),
      );
      setConfirmarFaltaId(null);
      fetchData(true);
    } catch {
      setErroAcao("Não foi possível marcar falta neste horário.");
    } finally {
      setProcessandoFalta(false);
    }
  };

  // Filtra agendamentos pendentes para exibição
  const profissionalSelecionado = barbeiros.find(
    (b) => String(b.id) === String(barbeiroSelecionadoId),
  );
  const nomeBarbeiroFiltro =
    profissionalSelecionado?.username || (!isDono ? user?.username : undefined);

  const agendamentosFormatados = (
    Array.isArray(agendamentosBrutos) ? agendamentosBrutos : []
  ).filter((ag: any) => {
    const matchesBarber =
      barbeiroSelecionadoId === "todos" ||
      (nomeBarbeiroFiltro ? ag.barbeiro === nomeBarbeiroFiltro : true);
    const matchesDate = ag.data >= dataInicio && ag.data <= dataFim;
    const status = ag.status?.toLowerCase();
    const isPending = status === "scheduled" || status === "pending" || !status;
    return matchesBarber && matchesDate && isPending;
  });

  const aplicarPeriodo = (inicio: string, fim: string) => {
    setDataInicio(inicio);
    setDataFim(fim);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* FILTROS E PERÍODO */}
      <section
        aria-label="Filtros do painel"
        className="bg-zinc-900/60 p-4 sm:p-5 rounded-2xl border border-zinc-800/90 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => aplicarPeriodo(hoje, hoje)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                dataInicio === hoje && dataFim === hoje
                  ? "bg-zinc-800 border-amber-500/60 text-amber-400"
                  : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => aplicarPeriodo(somarDias(-6), hoje)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                dataInicio === somarDias(-6) && dataFim === hoje
                  ? "bg-zinc-800 border-amber-500/60 text-amber-400"
                  : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Últimos 7 dias
            </button>
            <button
              type="button"
              onClick={() => aplicarPeriodo(inicioDoMes(), hoje)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                dataInicio === inicioDoMes() && dataFim === hoje
                  ? "bg-zinc-800 border-amber-500/60 text-amber-400"
                  : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Este mês
            </button>
          </div>

          {/* Controle de sincronização automática */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            {ultimaAtualizacao && (
              <span className="tabular-nums text-zinc-500">
                Atualizado às {ultimaAtualizacao}
              </span>
            )}
            <button
              type="button"
              onClick={() => setAutoAtualizar((v) => !v)}
              className={`px-2.5 py-1 rounded-md border transition-colors ${
                autoAtualizar
                  ? "bg-zinc-950 border-zinc-700 text-zinc-200"
                  : "bg-zinc-950/40 border-zinc-800 text-zinc-500"
              }`}
            >
              {autoAtualizar ? "Ao vivo (20s)" : "Ao vivo pausado"}
            </button>
            <button
              type="button"
              onClick={() => fetchData(false)}
              disabled={atualizando}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition-colors disabled:opacity-50"
            >
              {atualizando ? "Atualizando..." : "Atualizar agora"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filtro-inicio"
              className="text-zinc-400 text-xs font-medium"
            >
              Data inicial
            </label>
            <input
              id="filtro-inicio"
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-xl px-3.5 py-2.5 outline-none text-sm focus:border-amber-500 tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filtro-fim"
              className="text-zinc-400 text-xs font-medium"
            >
              Data final
            </label>
            <input
              id="filtro-fim"
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-xl px-3.5 py-2.5 outline-none text-sm focus:border-amber-500 tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filtro-barbeiro"
              className="text-zinc-400 text-xs font-medium"
            >
              Profissional
            </label>
            <select
              id="filtro-barbeiro"
              value={barbeiroSelecionadoId}
              onChange={(e) => setBarbeiroId(e.target.value)}
              disabled={!isDono}
              className="bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 disabled:opacity-50"
            >
              {isDono && <option value="todos">Todos os profissionais</option>}
              {barbeiros.map((b: any) => (
                <option key={b.id} value={String(b.id)}>
                  {b.username}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {erroAcao && (
        <div
          role="alert"
          className="bg-rose-950/40 border border-rose-900/70 text-rose-200 text-sm rounded-xl px-4 py-3 flex items-center justify-between gap-4"
        >
          <span>{erroAcao}</span>
          <button
            type="button"
            onClick={() => setErroAcao("")}
            className="text-xs underline underline-offset-4 hover:text-white"
          >
            Fechar
          </button>
        </div>
      )}

      {/* OCUPAÇÃO */}
      {isDono && (
        <PlanGate planoAtual={planoAtual} planoNecessario="pro">
          {occupancyData && <OccupancyMetrics data={occupancyData} />}
        </PlanGate>
      )}

      {/* MÉTRICAS */}
      {isDono && (
        <PlanGate planoAtual={planoAtual} planoNecessario="pro">
          <StatCards
            faturamento={reportData?.faturamento_total || "0.00"}
            qtdServicos={reportData?.resumo?.concluidos || 0}
            qtdCancelados={reportData?.resumo?.cancelados || 0}
            qtdNoShow={reportData?.resumo?.faltas || 0}
          />
        </PlanGate>
      )}

      {/* AGENDA */}
      <section aria-label="Agenda de atendimentos" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-base font-semibold text-zinc-100">
              Agenda pendente
            </h2>
            <span className="text-xs text-zinc-400 tabular-nums">
              {agendamentosFormatados.length}{" "}
              {agendamentosFormatados.length === 1 ? "horário" : "horários"}
            </span>
          </div>

          {novosAgendamentos > 0 && (
            <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs px-3 py-1.5 rounded-lg">
              <span>
                {novosAgendamentos}{" "}
                {novosAgendamentos === 1
                  ? "novo agendamento recebido"
                  : "novos agendamentos recebidos"}
              </span>
              <button
                type="button"
                onClick={() => setNovosAgendamentos(0)}
                className="text-amber-200 hover:text-white underline underline-offset-2"
              >
                Ok
              </button>
            </div>
          )}
        </div>

        {carregandoInicial ? (
          <div className="h-48 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 animate-pulse" />
        ) : (
          <AppointmentTable
            agendamentos={agendamentosFormatados}
            onFinalizar={handleFinalizar}
            onExcluir={handleNoShow}
          />
        )}
      </section>

      {/* Modal de confirmação de falta (substitui window.confirm) */}
      {confirmarFaltaId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-falta-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => {
            if (!processandoFalta) setConfirmarFaltaId(null);
          }}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="modal-falta-titulo"
              className="text-base font-semibold text-zinc-100"
            >
              Confirmar falta do cliente?
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5">
              Esse horário será marcado como não comparecimento nos relatórios
              da barbearia.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={processandoFalta}
                onClick={() => setConfirmarFaltaId(null)}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={processandoFalta}
                onClick={confirmarNoShow}
                className="px-4 py-2 text-sm font-semibold bg-rose-500 hover:bg-rose-400 text-zinc-950 rounded-xl transition-colors disabled:opacity-50"
              >
                {processandoFalta ? "Registrando..." : "Confirmar falta"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}