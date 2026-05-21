"use client";

import React from "react";

type StepTimeProps = {
  times: string[];
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  onNext: () => void;
  onBack: () => void;
  theme: "dark" | "light";
};

const StepTime = ({ times, booking, setBooking, onNext, onBack, theme }: StepTimeProps) => {
  const isDark = theme === "dark";

  const text        = isDark ? "text-white"    : "text-zinc-900";
  const cardBg      = isDark ? "bg-zinc-950"   : "bg-white";
  const borderCard  = isDark ? "border-zinc-900" : "border-zinc-200";
  const hoverSlot   = isDark ? "hover:border-zinc-700 hover:text-white" : "hover:border-zinc-400 hover:text-zinc-900";
  const unselected  = isDark ? "text-zinc-400"  : "text-zinc-500";
  const emptyBorder = isDark ? "border-zinc-900 bg-zinc-950/50" : "border-zinc-200 bg-zinc-50";
  const emptyText   = isDark ? "text-amber-900/60" : "text-zinc-400";
  const disabledBtn = isDark ? "bg-zinc-900 text-zinc-700 opacity-50" : "bg-zinc-200 text-zinc-400 opacity-50";
  const backBtn     = isDark ? "text-zinc-600 hover:text-zinc-400 border-zinc-900/50" : "text-zinc-400 hover:text-zinc-600 border-zinc-200";

  function handleSelectTime(time: string) {
    setBooking((prev: any) => ({ ...prev, time }));
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col">
        <span
          className="text-[10px] uppercase font-black tracking-[0.4em] mb-2 italic"
          style={{ color: "var(--color-primary)", opacity: 0.8 }}
        >
          Available Slots
        </span>
        <h2 className={`text-2xl font-black uppercase italic tracking-tighter ${text}`}>
          Horários <span style={{ color: "var(--color-primary)" }}>Disponíveis</span>
        </h2>
      </div>

      {times.length > 0 ? (
        <div className="grid grid-cols-3 gap-3">
          {times.map((time) => {
            const isSelected = booking.time === time;
            return (
              <button
                key={time}
                onClick={() => handleSelectTime(time)}
                className={`py-4 border font-mono text-sm font-bold transition-all duration-300 rounded-none ${
                  isSelected
                    ? `${text} scale-[1.02] z-10`
                    : `${cardBg} ${borderCard} ${unselected} ${hoverSlot}`
                }`}
                style={
                  isSelected
                    ? {
                        background: "var(--color-primary)",
                        borderColor: "var(--color-primary)",
                        color: isDark ? "#000" : "#fff",
                        boxShadow: "0 0 20px color-mix(in srgb, var(--color-primary) 20%, transparent)",
                      }
                    : {}
                }
              >
                {time}
              </button>
            );
          })}
        </div>
      ) : (
        <div className={`py-12 text-center border border-dashed ${emptyBorder}`}>
          <p className={`text-[10px] uppercase font-black tracking-[0.3em] italic px-4 ${emptyText}`}>
            Nenhum horário disponível para este profissional nesta data.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4 pt-6">
        <button
          disabled={!booking.time}
          onClick={onNext}
          className={`w-full py-5 font-black uppercase italic tracking-[0.3em] transition-all relative overflow-hidden group ${
            !booking.time ? `cursor-not-allowed ${disabledBtn}` : ""
          }`}
          style={
            booking.time
              ? {
                  background: "var(--color-primary)",
                  color: isDark ? "#000" : "#fff",
                  boxShadow: "0 8px 20px color-mix(in srgb, var(--color-primary) 15%, transparent)",
                }
              : {}
          }
        >
          <span className="relative z-10">
            {booking.time ? "Revisar Agendamento →" : "Selecione o Horário"}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        <button
          onClick={onBack}
          className={`w-full py-4 text-[10px] font-black uppercase tracking-[0.4em] transition-colors italic border-t mt-2 ${backBtn}`}
        >
          ← Voltar para Serviços
        </button>
      </div>
    </div>
  );
};

export default StepTime;