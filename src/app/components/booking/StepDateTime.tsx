"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Booking } from "@/app/types/Booking";
import { useRouter, useParams } from "next/navigation";

type StepDateTimeProps = {
  booking: Booking;
  setBooking: React.Dispatch<React.SetStateAction<Booking>> | any;
  onNext: () => void;
  theme: "dark" | "light";
};

type BusinessHours = {
  id: string;
  weekday: number;
  open_time: string;
  close_time: string;
  barbershop_id: string;
};

const DIAS_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const DIAS_PLURAL_FECHADO = [
  "aos domingos",
  "às segundas",
  "às terças",
  "às quartas",
  "às quintas",
  "às sextas",
  "aos sábados",
];

// Segunda (1) ... Sábado (6) ... Domingo (0)
const ORDEM_COMERCIAL: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  0: 7,
};

function formatarDataIsoLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function somarDias(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  return formatarDataIsoLocal(date);
}

function getWeekdayFromDateString(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0).getDay();
}

function formatarDataExibicao(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  const weekday = getWeekdayFromDateString(dateStr);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year} · ${DIAS_SEMANA[weekday]}`;
}

const StepDateTime = ({
  booking,
  setBooking,
  onNext,
  theme,
}: StepDateTimeProps) => {
  const router = useRouter();
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug ?? "");

  const isDark = theme === "dark";

  const text = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-500";
  const cardBg = isDark ? "bg-zinc-900/60" : "bg-zinc-50";
  const borderCard = isDark ? "border-zinc-800/90" : "border-zinc-200";
  const inputBg = isDark
    ? "bg-zinc-950 border-zinc-800 text-zinc-100"
    : "bg-white border-zinc-300 text-zinc-900";
  const chipIdle = isDark
    ? "bg-zinc-900/80 border-zinc-800 text-zinc-200 hover:border-zinc-700"
    : "bg-white border-zinc-200 text-zinc-800 hover:border-zinc-400";
  const linkSecondary = isDark
    ? "bg-zinc-900/60 hover:bg-zinc-800 border-zinc-800 text-zinc-300"
    : "bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-700";
  const fixedBar = isDark
    ? "bg-zinc-950/90 border-zinc-800/80"
    : "bg-white/90 border-zinc-200";
  const disabledBtn = isDark
    ? "bg-zinc-800 text-zinc-500"
    : "bg-zinc-200 text-zinc-400";

  const [loading, setLoading] = useState(true);
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([]);
  const [closedDays, setClosedDays] = useState<number[]>([]);
  const [erroData, setErroData] = useState("");
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");

  useEffect(() => {
    const today = formatarDataIsoLocal(new Date());
    setMinDate(today);
    setMaxDate(somarDias(today, 60));
  }, []);

  useEffect(() => {
    const fetchBusinessHours = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/hours`,
        );
        if (response.ok) {
          const data = await response.json();
          const lista: BusinessHours[] = Array.isArray(data) ? data : [];
          setBusinessHours(lista);
          const allWeekdays = [0, 1, 2, 3, 4, 5, 6];
          const workingDays = [...new Set(lista.map((hour) => hour.weekday))];
          setClosedDays(allWeekdays.filter((day) => !workingDays.includes(day)));
        }
      } catch (error) {
        console.error("Erro ao buscar horários:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBusinessHours();
  }, [slug]);

  // Gera os próximos 6 dias abertos para seleção com 1 clique
  const proximosDiasDisponiveis = useMemo(() => {
    if (!minDate || closedDays.length === 7) return [];
    const lista: { date: string; titulo: string; subtitulo: string }[] = [];

    for (let offset = 0; offset <= 21 && lista.length < 6; offset += 1) {
      const candidate = somarDias(minDate, offset);
      const weekday = getWeekdayFromDateString(candidate);
      if (closedDays.includes(weekday)) continue;

      const [, month, day] = candidate.split("-");
      const titulo =
        offset === 0
          ? "Hoje"
          : offset === 1
            ? "Amanhã"
            : DIAS_CURTOS[weekday];

      lista.push({
        date: candidate,
        titulo,
        subtitulo: `${day}/${month}`,
      });
    }

    return lista;
  }, [minDate, closedDays]);

  const selecionarData = (selectedDate: string) => {
    setErroData("");

    if (!selectedDate) {
      setBooking((prev: Booking) => ({ ...prev, date: "", time: "" }));
      return;
    }

    if (minDate && selectedDate < minDate) {
      setErroData("Não é possível escolher uma data que já passou.");
      setBooking((prev: Booking) => ({ ...prev, date: "", time: "" }));
      return;
    }

    const weekday = getWeekdayFromDateString(selectedDate);
    if (closedDays.includes(weekday)) {
      setErroData(
        `A barbearia não funciona ${DIAS_PLURAL_FECHADO[weekday]}. Escolha outro dia.`,
      );
      setBooking((prev: Booking) => ({ ...prev, date: "", time: "" }));
      return;
    }

    setBooking((prev: Booking) => ({
      ...prev,
      date: selectedDate,
      time: prev.date === selectedDate ? prev.time : "",
    }));
  };

  const hoursByDay: Record<number, BusinessHours[]> = {};
  businessHours.forEach((hour) => {
    if (!hoursByDay[hour.weekday]) hoursByDay[hour.weekday] = [];
    hoursByDay[hour.weekday].push(hour);
  });

  const sortedDays = Object.keys(hoursByDay)
    .map(Number)
    .sort((a, b) => (ORDEM_COMERCIAL[a] ?? 99) - (ORDEM_COMERCIAL[b] ?? 99));

  return (
    <div className="space-y-6 pb-24">
      {loading ? (
        <div className="space-y-4">
          <div
            className={`h-24 rounded-2xl border animate-pulse ${cardBg} ${borderCard}`}
          />
          <div
            className={`h-14 rounded-xl border animate-pulse ${cardBg} ${borderCard}`}
          />
          <div
            className={`h-44 rounded-2xl border animate-pulse ${cardBg} ${borderCard}`}
          />
        </div>
      ) : (
        <>
          {/* Atalhos rápidos */}
          {proximosDiasDisponiveis.length > 0 && (
            <div className="space-y-2.5">
              <p className={`text-xs font-medium ${subText}`}>
                Próximos dias com atendimento
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {proximosDiasDisponiveis.map((item) => {
                  const ativo = booking.date === item.date;
                  return (
                    <button
                      key={item.date}
                      type="button"
                      onClick={() => selecionarData(item.date)}
                      className={`py-2.5 px-2 rounded-xl border text-center transition-colors ${
                        ativo ? "font-semibold" : chipIdle
                      }`}
                      style={
                        ativo
                          ? {
                              backgroundColor:
                                "color-mix(in srgb, var(--color-primary, #F59E0B) 16%, transparent)",
                              borderColor: "var(--color-primary, #F59E0B)",
                              color: "var(--color-primary, #F59E0B)",
                            }
                          : undefined
                      }
                    >
                      <span className="block text-xs font-semibold">
                        {item.titulo}
                      </span>
                      <span className="block text-[11px] opacity-80 tabular-nums mt-0.5">
                        {item.subtitulo}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Seletor de calendário */}
          <div className="space-y-1.5">
            <label
              htmlFor="booking-date-input"
              className={`block text-xs font-medium ${subText}`}
            >
              Ou escolha outra data no calendário
            </label>
            <input
              id="booking-date-input"
              type="date"
              value={booking.date || ""}
              onChange={(e) => selecionarData(e.target.value)}
              min={minDate}
              max={maxDate}
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all tabular-nums ${inputBg}`}
              style={
                {
                  "--tw-ring-color": "var(--color-primary, #F59E0B)",
                } as React.CSSProperties
              }
            />
          </div>

          {erroData && (
            <p
              role="alert"
              className="text-sm text-rose-400 bg-rose-950/30 border border-rose-900/50 rounded-xl px-4 py-3"
            >
              {erroData}
            </p>
          )}

          {/* Confirmação da data escolhida */}
          {booking.date && !erroData && (
            <div
              className="rounded-xl px-4 py-3.5 border"
              style={{
                background:
                  "color-mix(in srgb, var(--color-primary, #F59E0B) 10%, transparent)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary, #F59E0B) 35%, transparent)",
              }}
            >
              <p
                className="text-sm font-semibold tabular-nums"
                style={{ color: "var(--color-primary, #F59E0B)" }}
              >
                {formatarDataExibicao(booking.date)}
              </p>
              <p className={`text-xs mt-0.5 ${subText}`}>
                Data selecionada. Clique em continuar para escolher o barbeiro.
              </p>
            </div>
          )}

          {/* Horários de funcionamento */}
          {sortedDays.length > 0 && (
            <div
              className={`${cardBg} border ${borderCard} rounded-2xl overflow-hidden`}
            >
              <div className={`px-4 py-3 border-b ${borderCard}`}>
                <p className={`text-xs font-medium ${subText}`}>
                  Horários de funcionamento
                </p>
              </div>
              <div className={`divide-y ${borderCard}`}>
                {sortedDays.map((weekday) => (
                  <div
                    key={weekday}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <span className={`font-medium ${text}`}>
                      {DIAS_SEMANA[weekday]}
                    </span>
                    <div className="flex flex-wrap justify-end gap-2">
                      {hoursByDay[weekday].map((hour) => (
                        <span
                          key={hour.id}
                          className="text-xs font-mono font-medium tabular-nums"
                          style={{ color: "var(--color-primary, #F59E0B)" }}
                        >
                          {hour.open_time.slice(0, 5)} –{" "}
                          {hour.close_time.slice(0, 5)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {closedDays.length > 0 && (
                <div className={`px-4 py-2.5 border-t ${borderCard}`}>
                  <p className={`text-xs ${subText}`}>
                    Fechado{" "}
                    {closedDays
                      .slice()
                      .sort(
                        (a, b) =>
                          (ORDEM_COMERCIAL[a] ?? 99) -
                          (ORDEM_COMERCIAL[b] ?? 99),
                      )
                      .map((d) => DIAS_PLURAL_FECHADO[d])
                      .join(", ")}
                    .
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Atalhos secundários discretos */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push(`/${slug}/meus-agendamentos`)}
              className={`text-xs font-medium py-2.5 px-3 rounded-xl border transition-colors ${linkSecondary}`}
            >
              Meus agendamentos
            </button>
            <button
              type="button"
              onClick={() => router.push(`/login?from=${slug}`)}
              className={`text-xs font-medium py-2.5 px-3 rounded-xl border transition-colors ${linkSecondary}`}
            >
              Sou profissional
            </button>
          </div>
        </>
      )}

      {/* Botão fixo alinhado ao container */}
      <div
        className={`fixed bottom-0 left-0 right-0 p-4 backdrop-blur-md border-t z-20 ${fixedBar}`}
      >
        <div className="max-w-xl mx-auto">
          <button
            type="button"
            disabled={!booking.date}
            onClick={onNext}
            className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-opacity active:scale-[0.99] ${
              !booking.date ? `cursor-not-allowed ${disabledBtn}` : "hover:opacity-90"
            }`}
            style={
              booking.date
                ? {
                    backgroundColor: "var(--color-primary, #F59E0B)",
                    color: "#09090b",
                  }
                : undefined
            }
          >
            {booking.date ? "Continuar →" : "Selecione uma data para continuar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepDateTime;