"use client";

import React, { useState, useEffect } from "react";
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

const StepDateTime = ({ booking, setBooking, onNext, theme }: StepDateTimeProps) => {
  const router = useRouter();
  const { slug } = useParams();

  const isDark = theme === "dark";

  // Paleta dinâmica
  const text        = isDark ? "text-white"      : "text-zinc-900";
  const subText     = isDark ? "text-zinc-400"   : "text-zinc-500";
  const cardBg      = isDark ? "bg-zinc-900"     : "bg-zinc-100";
  const border      = isDark ? "border-zinc-700" : "border-zinc-300";
  const borderCard  = isDark ? "border-zinc-800" : "border-zinc-200";
  const dividerBg   = isDark ? "bg-zinc-950"     : "bg-white";
  const inputBg     = isDark ? "bg-zinc-900 border-zinc-700 text-white" : "bg-white border-zinc-300 text-zinc-900";
  const btnSecondary = isDark
    ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-white"
    : "bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-900";
  const fixedBar    = isDark ? "bg-zinc-950/80 border-zinc-800" : "bg-white/80 border-zinc-200";
  const disabledBtn = isDark ? "bg-zinc-800 text-zinc-600" : "bg-zinc-200 text-zinc-400";

  const [loading, setLoading] = useState(false);
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([]);
  const [closedDays, setClosedDays] = useState<number[]>([]);
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");

  useEffect(() => {
    const fetchBusinessHours = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/hours`
        );
        if (response.ok) {
          const data: BusinessHours[] = await response.json();
          setBusinessHours(data);
          const allWeekdays = [0, 1, 2, 3, 4, 5, 6];
          const workingDays = [...new Set(data.map((hour) => hour.weekday))];
          const closed = allWeekdays.filter((day) => !workingDays.includes(day));
          setClosedDays(closed);
        }
      } catch (error) {
        console.error("Erro ao buscar horários:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBusinessHours();
  }, [slug]);

  useEffect(() => {
    const getTodayWithoutTimezone = (): string => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const addDaysWithoutTimezone = (dateStr: string, days: number): string => {
      const [year, month, day] = dateStr.split("-").map(Number);
      const date = new Date(year, month - 1, day + days);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    };

    const today = getTodayWithoutTimezone();
    setMinDate(today);
    setMaxDate(addDaysWithoutTimezone(today, 60));
  }, []);

  const getWeekdayFromDateString = (dateStr: string): number => {
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(year, month - 1, day, 12, 0, 0).getDay();
  };

  const getWeekdayName = (weekday: number): string => {
    const days = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    return days[weekday] || `Dia ${weekday}`;
  };

  const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-").map(Number);
    return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year} (${getWeekdayName(getWeekdayFromDateString(dateStr))})`;
  };

  const isPastDate = (dateStr: string): boolean => dateStr < minDate;

  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedDate = e.target.value;
    if (!selectedDate) {
      setBooking((prev: any) => ({ ...prev, date: "" }));
      return;
    }
    if (isPastDate(selectedDate)) {
      alert("Não é possível agendar para datas passadas.");
      setBooking((prev: any) => ({ ...prev, date: "" }));
      return;
    }
    const weekday = getWeekdayFromDateString(selectedDate);
    if (closedDays.includes(weekday)) {
      alert(`O estabelecimento não funciona às ${getWeekdayName(weekday)}s.`);
      setBooking((prev: any) => ({ ...prev, date: "" }));
      return;
    }
    setBooking((prev: any) => ({ ...prev, date: selectedDate }));
  }

  const hoursByDay: Record<number, BusinessHours[]> = {};
  businessHours.forEach((hour) => {
    if (!hoursByDay[hour.weekday]) hoursByDay[hour.weekday] = [];
    hoursByDay[hour.weekday].push(hour);
  });
  const sortedDays = Object.keys(hoursByDay).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-4 pb-24">

      {/* Botões superiores */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => router.push(`/${slug}/meus-agendamentos`)}
          className={`flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest py-3.5 rounded-xl border transition-all ${btnSecondary}`}
        >
          🔍 Meus agendamentos
        </button>
        <button
          type="button"
          onClick={() => router.push(`/login?from=${slug}`)}
          className={`flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest py-3.5 rounded-xl border transition-all ${btnSecondary}`}
        >
          👤 Área profissional
        </button>
      </div>

      {/* Divisor */}
      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <span className={`w-full border-t ${borderCard}`} />
        </div>
        <div className="relative flex justify-center">
          <span className={`${dividerBg} px-4 text-[10px] font-black uppercase tracking-[0.2em] ${subText}`}>
            ou agende um horário
          </span>
        </div>
      </div>

      {/* Escolha a data */}
      <div className="space-y-3">
        <h2 className={`text-lg font-black uppercase tracking-tight ${text}`}>
          Escolha a data
        </h2>

        {loading ? (
          <div className="flex flex-col items-center py-12 gap-3">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2"
              style={{ borderColor: "var(--color-primary)" }}
            />
            <p className={`text-sm ${subText}`}>Carregando horários...</p>
          </div>
        ) : (
          <>
            <div>
              <label className={`block text-xs font-bold uppercase tracking-widest mb-2 ${subText}`}>
                Selecione uma data disponível
              </label>
              <input
                type="date"
                value={booking.date || ""}
                onChange={handleDateChange}
                min={minDate}
                max={maxDate}
                className={`w-full p-3.5 rounded-xl border focus:outline-none focus:ring-2 transition-all ${inputBg}`}
                style={{ "--tw-ring-color": "var(--color-primary)" } as React.CSSProperties}
              />
            </div>

            {/* Data selecionada */}
            {booking.date && (
              <div
                className="flex items-center gap-3 rounded-xl px-4 py-3 border"
                style={{
                  background: "color-mix(in srgb, var(--color-primary) 10%, transparent)",
                  borderColor: "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                }}
              >
                <span style={{ color: "var(--color-primary)" }} className="text-lg">✓</span>
                <div>
                  <p style={{ color: "var(--color-primary)" }} className="font-black text-sm">
                    {formatDateForDisplay(booking.date)}
                  </p>
                  <p style={{ color: "var(--color-secondary)" }} className="text-xs mt-0.5">
                    Clique em "Próximo" para continuar
                  </p>
                </div>
              </div>
            )}

            {/* Período disponível */}
            <div className={`${cardBg} border ${borderCard} rounded-xl px-4 py-3 space-y-2`}>
              <p className={`text-xs font-black uppercase tracking-widest ${subText}`}>
                Período disponível
              </p>
              <div className={`flex items-center gap-2 text-sm ${text}`}>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: "var(--color-primary)" }}
                />
                {formatDateForDisplay(minDate)} → {formatDateForDisplay(maxDate)}
              </div>
              {closedDays.length > 0 && (
                <div className={`flex items-start gap-2 text-sm ${subText}`}>
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1.5" />
                  <span>
                    Fechado às{" "}
                    {closedDays.sort((a, b) => a - b).map((d) => getWeekdayName(d)).join(", ")}
                  </span>
                </div>
              )}
            </div>

            {/* Horários de funcionamento */}
            {sortedDays.length > 0 && (
              <div className={`${cardBg} border ${borderCard} rounded-xl overflow-hidden`}>
                <div className={`px-4 py-3 border-b ${borderCard}`}>
                  <p className={`text-xs font-black uppercase tracking-widest ${subText}`}>
                    Horários de funcionamento
                  </p>
                </div>
                <div className={`divide-y ${borderCard}`}>
                  {sortedDays.map((weekday) => (
                    <div key={weekday} className="flex items-center justify-between px-4 py-3">
                      <span className={`text-sm font-bold ${text}`}>{getWeekdayName(weekday)}</span>
                      <div className="flex flex-col items-end gap-0.5">
                        {hoursByDay[weekday].map((hour) => (
                          <span
                            key={hour.id}
                            className="text-xs font-bold"
                            style={{ color: "var(--color-primary)" }}
                          >
                            {hour.open_time.slice(0, 5)} – {hour.close_time.slice(0, 5)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Botão próximo fixo */}
      <div className={`fixed bottom-0 left-0 right-0 p-4 backdrop-blur-sm border-t ${fixedBar}`}>
        <button
          type="button"
          disabled={!booking.date}
          onClick={onNext}
          className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-sm transition-all active:scale-95 ${
            !booking.date ? `cursor-not-allowed ${disabledBtn}` : ""
          }`}
          style={
            booking.date
              ? {
                  background: "var(--color-primary)",
                  color: isDark ? "#000" : "#fff",
                }
              : {}
          }
        >
          {booking.date ? "Próximo →" : "Selecione uma data"}
        </button>
      </div>
    </div>
  );
};

export default StepDateTime;