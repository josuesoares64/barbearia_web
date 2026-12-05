"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { useAuth } from "@/contexts/AuthContext";

interface HourSlot {
  id: string;
  weekday: number;
  open_time: string;
  close_time: string;
}

const WEEKDAYS_BY_INDEX = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

// Ordem comercial para exibição (mantendo 0 = Domingo .. 6 = Sábado no banco)
const DIAS_SEMANA_ORDEM: { weekday: number; nome: string; curto: string }[] = [
  { weekday: 1, nome: "Segunda-feira", curto: "Seg" },
  { weekday: 2, nome: "Terça-feira", curto: "Ter" },
  { weekday: 3, nome: "Quarta-feira", curto: "Qua" },
  { weekday: 4, nome: "Quinta-feira", curto: "Qui" },
  { weekday: 5, nome: "Sexta-feira", curto: "Sex" },
  { weekday: 6, nome: "Sábado", curto: "Sáb" },
  { weekday: 0, nome: "Domingo", curto: "Dom" },
];

function horariosSobrepostos(
  inicioA: string,
  fimA: string,
  inicioB: string,
  fimB: string,
): boolean {
  const a1 = inicioA.slice(0, 5);
  const a2 = fimA.slice(0, 5);
  const b1 = inicioB.slice(0, 5);
  const b2 = fimB.slice(0, 5);
  return a1 < b2 && b1 < a2;
}

export function HoursManager({ slug }: { slug: string }) {
  const { user, loading: authLoading } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);

  const [hours, setHours] = useState<HourSlot[]>([]);
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);
  const [slotParaExcluir, setSlotParaExcluir] = useState<HourSlot | null>(null);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [diasSelecionados, setDiasSelecionados] = useState<number[]>([1]);
  const [openTime, setOpenTime] = useState("09:00");
  const [closeTime, setCloseTime] = useState("19:00");

  const isOwner = user?.role?.toLowerCase() === "dono";

  const mostrarSucesso = (mensagem: string) => {
    setErro("");
    setSucesso(mensagem);
    setTimeout(() => {
      setSucesso((atual) => (atual === mensagem ? "" : atual));
    }, 3000);
  };

  const fetchHours = useCallback(async () => {
    if (!slug) return;
    try {
      const response = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/hours`,
      );
      if (!response.ok) throw new Error();
      const data = await response.json();
      const lista = Array.isArray(data) ? data : [];
      setHours(
        lista.sort(
          (a: HourSlot, b: HourSlot) =>
            a.weekday - b.weekday || a.open_time.localeCompare(b.open_time),
        ),
      );
    } catch {
      setErro("Não foi possível carregar os horários de funcionamento.");
    } finally {
      setCarregandoDados(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!slug || !isOwner) {
      setCarregandoDados(false);
      return;
    }
    setCarregandoDados(true);
    fetchHours();
  }, [slug, isOwner, fetchHours]);

  const alternarDia = (weekday: number) => {
    setDiasSelecionados((prev) =>
      prev.includes(weekday)
        ? prev.filter((d) => d !== weekday)
        : [...prev, weekday],
    );
  };

  const selecionarDiasComerciais = (incluirSabado: boolean) => {
    setDiasSelecionados(
      incluirSabado ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5],
    );
  };

  const prepararTurnoParaDia = (weekday: number) => {
    setDiasSelecionados([weekday]);
    setErro("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (diasSelecionados.length === 0) {
      setErro("Selecione pelo menos um dia da semana.");
      return;
    }

    if (!openTime || !closeTime) {
      setErro("Informe os horários de abertura e fechamento.");
      return;
    }

    if (openTime >= closeTime) {
      setErro("O horário de fechamento precisa ser depois da abertura.");
      return;
    }

    // Verifica conflitos locais antes de enviar
    const conflitosLocais = diasSelecionados.filter((weekday) =>
      hours.some(
        (slot) =>
          slot.weekday === weekday &&
          horariosSobrepostos(openTime, closeTime, slot.open_time, slot.close_time),
      ),
    );

    if (conflitosLocais.length > 0 && diasSelecionados.length === 1) {
      const nomeDia = WEEKDAYS_BY_INDEX[conflitosLocais[0]];
      setErro(
        `Já existe um turno em ${nomeDia} que conflita com ${openTime} – ${closeTime}.`,
      );
      return;
    }

    setSalvando(true);
    try {
      const resultados = await Promise.all(
        diasSelecionados.map(async (weekday) => {
          const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/hours`,
            {
              method: "POST",
              body: JSON.stringify({
                weekday,
                open_time: openTime,
                close_time: closeTime,
              }),
            },
          );
          return { weekday, ok: response.ok };
        }),
      );

      const salvos = resultados.filter((r) => r.ok);
      const falhos = resultados.filter((r) => !r.ok);

      if (salvos.length > 0) {
        await fetchHours();
      }

      if (falhos.length === 0) {
        mostrarSucesso(
          salvos.length === 1
            ? "Turno adicionado com sucesso."
            : `Turno adicionado em ${salvos.length} dias da semana.`,
        );
      } else if (salvos.length > 0) {
        const nomesFalhos = falhos
          .map((f) => WEEKDAYS_BY_INDEX[f.weekday])
          .join(", ");
        setErro(
          `Salvo em ${salvos.length} dia(s). Não foi possível salvar em ${nomesFalhos} por conflito de horário.`,
        );
      } else {
        setErro(
          "Não foi possível salvar o turno. Verifique se já não existe um horário conflitante.",
        );
      }
    } catch {
      setErro("Erro de conexão ao salvar o horário.");
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = async () => {
    if (!slotParaExcluir) return;
    setExcluindoId(slotParaExcluir.id);
    setErro("");

    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/hours/${slotParaExcluir.id}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error();
      setSlotParaExcluir(null);
      await fetchHours();
      mostrarSucesso("Turno removido.");
    } catch {
      setErro("Não foi possível remover este turno.");
    } finally {
      setExcluindoId(null);
    }
  };

  if (authLoading || (isOwner && carregandoDados)) {
    return (
      <div className="space-y-6">
        <div className="h-44 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
        <div className="h-72 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-8 text-center space-y-4">
        <p className="text-base font-semibold text-zinc-100">
          Área restrita ao proprietário
        </p>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          Apenas o responsável pela barbearia pode alterar os dias e horários de
          funcionamento.
        </p>
        <Link
          href={`/${slug}/dashboard`}
          className="inline-block text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 px-4 py-2 rounded-xl transition-colors"
        >
          Voltar para a agenda
        </Link>
      </div>
    );
  }

  const diasAbertosCount = new Set(hours.map((h) => h.weekday)).size;

  return (
    <div className="space-y-8">
      {/* Formulário */}
      <form
        ref={formRef}
        onSubmit={handleCreate}
        className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Adicionar turno de atendimento
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Marque um ou mais dias para aplicar o mesmo horário de uma só vez.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => selecionarDiasComerciais(false)}
              className="text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg transition-colors"
            >
              Seg a Sex
            </button>
            <button
              type="button"
              onClick={() => selecionarDiasComerciais(true)}
              className="text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg transition-colors"
            >
              Seg a Sáb
            </button>
          </div>
        </div>

        {/* Seleção de dias */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-zinc-400 block">
            Dias da semana
          </span>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {DIAS_SEMANA_ORDEM.map((dia) => {
              const ativo = diasSelecionados.includes(dia.weekday);
              return (
                <button
                  key={dia.weekday}
                  type="button"
                  onClick={() => alternarDia(dia.weekday)}
                  aria-pressed={ativo}
                  className={`py-2.5 px-2 rounded-xl text-xs font-medium border transition-colors ${
                    ativo
                      ? "bg-amber-500/15 border-amber-500/70 text-amber-300"
                      : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  {dia.curto}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horários + botão */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="horario-abertura"
              className="text-xs font-medium text-zinc-400"
            >
              Abertura
            </label>
            <input
              id="horario-abertura"
              type="time"
              value={openTime}
              onChange={(e) => setOpenTime(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 tabular-nums"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="horario-fechamento"
              className="text-xs font-medium text-zinc-400"
            >
              Fechamento
            </label>
            <input
              id="horario-fechamento"
              type="time"
              value={closeTime}
              onChange={(e) => setCloseTime(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 tabular-nums"
              required
            />
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold py-2.5 px-5 rounded-xl transition-colors disabled:opacity-50"
          >
            {salvando ? "Salvando..." : "Adicionar turno"}
          </button>
        </div>

        {erro && (
          <p
            role="alert"
            className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-3.5 py-2.5"
          >
            {erro}
          </p>
        )}

        {sucesso && (
          <p
            role="status"
            className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/70 rounded-xl px-3.5 py-2.5"
          >
            {sucesso}
          </p>
        )}
      </form>

      {/* Grade semanal */}
      <section aria-label="Grade semanal da barbearia" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-zinc-100">
            Grade da semana
          </h2>
          <span className="text-xs text-zinc-400 tabular-nums">
            {diasAbertosCount === 0
              ? "Nenhum dia configurado ainda"
              : `Aberto em ${diasAbertosCount} ${
                  diasAbertosCount === 1 ? "dia" : "dias"
                } da semana`}
          </span>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
          {DIAS_SEMANA_ORDEM.map((dia) => {
            const daySlots = hours.filter((h) => h.weekday === dia.weekday);
            const aberto = daySlots.length > 0;

            return (
              <div
                key={dia.weekday}
                className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex items-center justify-between md:justify-start gap-3 md:w-48 shrink-0">
                  <span
                    className={`text-sm font-medium ${
                      aberto ? "text-zinc-100" : "text-zinc-500"
                    }`}
                  >
                    {dia.nome}
                  </span>
                  <button
                    type="button"
                    onClick={() => prepararTurnoParaDia(dia.weekday)}
                    className="md:hidden text-xs font-medium text-amber-400 hover:text-amber-300"
                  >
                    + Turno
                  </button>
                </div>

                <div className="flex-1 flex flex-wrap items-center gap-2.5">
                  {aberto ? (
                    daySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="bg-zinc-950/80 border border-zinc-800 pl-3.5 pr-2 py-1.5 rounded-xl inline-flex items-center gap-2.5"
                      >
                        <span className="text-amber-400 text-xs sm:text-sm font-mono font-medium tabular-nums">
                          {slot.open_time.slice(0, 5)} –{" "}
                          {slot.close_time.slice(0, 5)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSlotParaExcluir(slot)}
                          aria-label={`Remover turno ${slot.open_time.slice(
                            0,
                            5,
                          )} às ${slot.close_time.slice(0, 5)} de ${dia.nome}`}
                          className="text-zinc-500 hover:text-rose-400 p-1 rounded-lg transition-colors"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-500">Fechado</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => prepararTurnoParaDia(dia.weekday)}
                  className="hidden md:inline-flex text-xs font-medium text-zinc-400 hover:text-amber-400 transition-colors shrink-0 whitespace-nowrap"
                >
                  + Turno
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal de confirmação de remoção */}
      {slotParaExcluir && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-excluir-turno-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => {
            if (!excluindoId) setSlotParaExcluir(null);
          }}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="modal-excluir-turno-titulo"
              className="text-base font-semibold text-zinc-100"
            >
              Remover turno de atendimento?
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5">
              O horário das{" "}
              <span className="text-zinc-200 font-mono tabular-nums">
                {slotParaExcluir.open_time.slice(0, 5)} às{" "}
                {slotParaExcluir.close_time.slice(0, 5)}
              </span>{" "}
              de{" "}
              <span className="text-zinc-200 font-medium">
                {WEEKDAYS_BY_INDEX[slotParaExcluir.weekday]}
              </span>{" "}
              não ficará mais disponível para agendamentos.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={Boolean(excluindoId)}
                onClick={() => setSlotParaExcluir(null)}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(excluindoId)}
                onClick={confirmarExclusao}
                className="px-4 py-2 text-sm font-semibold bg-rose-500 hover:bg-rose-400 text-zinc-950 rounded-xl transition-colors disabled:opacity-50"
              >
                {excluindoId ? "Removendo..." : "Remover turno"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}