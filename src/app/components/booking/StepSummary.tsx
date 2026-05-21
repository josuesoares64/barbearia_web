"use client";
import React from "react";

const StepSummary = ({ booking, onBack, onConfirm, theme }: any) => {
  const isDark = theme === "dark";

  const text       = isDark ? "text-zinc-100"  : "text-zinc-900";
  const subText    = isDark ? "text-zinc-500"  : "text-zinc-500";
  const cardBg     = isDark ? "bg-zinc-950 border-zinc-900" : "bg-white border-zinc-200";
  const divider    = isDark ? "border-zinc-900" : "border-zinc-200";
  const footerText = isDark ? "text-zinc-800"  : "text-zinc-400";
  const backBtn    = isDark ? "text-zinc-600 hover:text-zinc-400 border-zinc-900/50" : "text-zinc-400 hover:text-zinc-600 border-zinc-200";
  const phoneText  = isDark ? "text-zinc-500"  : "text-zinc-400";

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col text-center">
        <span
          className="text-[10px] uppercase font-black tracking-[0.4em] mb-2 italic"
          style={{ color: "var(--color-primary)", opacity: 0.8 }}
        >
          Final Review
        </span>
        <h2 className={`text-2xl font-black uppercase italic tracking-tighter ${text}`}>
          Resumo do{" "}
          <span style={{ color: "var(--color-primary)" }}>Agendamento</span>
        </h2>
      </div>

      {/* Card de resumo */}
      <div className={`border relative overflow-hidden ${cardBg}`}>
        {/* Detalhe lateral */}
        <div
          className="absolute left-0 top-0 h-full w-1"
          style={{ background: "var(--color-primary)" }}
        />

        <div className="p-6 space-y-5">
          {/* Profissional + Serviço */}
          <div className={`grid grid-cols-2 gap-4 border-b pb-5 ${divider}`}>
            <div>
              <p className={`text-[9px] uppercase font-black tracking-widest mb-1 italic ${subText}`}>
                Profissional
              </p>
              <p className={`text-sm font-bold uppercase italic tracking-wider ${text}`}>
                {booking.barber_name || "Não selecionado"}
              </p>
            </div>
            <div className="text-right">
              <p className={`text-[9px] uppercase font-black tracking-widest mb-1 italic ${subText}`}>
                Serviço
              </p>
              <p
                className="text-sm font-bold uppercase italic tracking-wider"
                style={{ color: "var(--color-primary)" }}
              >
                {booking.service_name || "Não selecionado"}
              </p>
            </div>
          </div>

          {/* Data + Horário */}
          <div className={`grid grid-cols-2 gap-4 border-b pb-5 ${divider}`}>
            <div>
              <p className={`text-[9px] uppercase font-black tracking-widest mb-1 italic ${subText}`}>
                Data
              </p>
              <p className={`text-sm font-bold uppercase tracking-widest ${text}`}>
                {formatDate(booking.date)}
              </p>
            </div>
            <div className="text-right">
              <p className={`text-[9px] uppercase font-black tracking-widest mb-1 italic ${subText}`}>
                Horário
              </p>
              <p
                className="text-sm font-mono font-bold"
                style={{ color: "var(--color-primary)" }}
              >
                {booking.time}
              </p>
            </div>
          </div>

          {/* Cliente */}
          <div className="pt-2">
            <p className={`text-[9px] uppercase font-black tracking-widest mb-1 italic ${subText}`}>
              Cliente &amp; Contato
            </p>
            <p className={`text-sm font-bold uppercase tracking-widest ${text}`}>
              {`${booking.first_name || ""} ${booking.last_name || ""}`.trim() || "Não informado"}
            </p>
            <p className={`text-[11px] font-mono mt-1 ${phoneText}`}>
              {booking.phone}
            </p>
          </div>
        </div>

        {/* Marca d'água decorativa */}
        <div className="absolute -right-4 -bottom-4 opacity-[0.03] pointer-events-none transform rotate-12">
          <span className="text-6xl font-black italic uppercase">Scheduly</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 pt-4">
        <button
          onClick={onConfirm}
          className="w-full py-5 font-black uppercase italic tracking-[0.3em] transition-all relative overflow-hidden group active:scale-[0.98]"
          style={{
            background: "var(--color-primary)",
            color: isDark ? "#000" : "#fff",
            boxShadow: "0 8px 20px color-mix(in srgb, var(--color-primary) 15%, transparent)",
          }}
        >
          <span className="relative z-10">Confirmar Agendamento</span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        <button
          onClick={onBack}
          className={`w-full py-4 text-[10px] font-black uppercase tracking-[0.4em] transition-colors italic border-t mt-2 ${backBtn}`}
        >
          ← Alterar Meus Dados
        </button>
      </div>

      <p className={`text-center text-[8px] uppercase font-bold tracking-[0.3em] ${footerText}`}>
        Confirme os detalhes acima antes de finalizar sua reserva.
      </p>
    </div>
  );
};

export default StepSummary;