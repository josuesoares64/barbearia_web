"use client";
import React from "react";

export default function StepProfessional({
  professionals,
  booking,
  setBooking,
  onNext,
  onBack,
  theme,
}: any) {
  const isDark = theme === "dark";

  const text       = isDark ? "text-white"    : "text-zinc-900";
  const subText    = isDark ? "text-zinc-500" : "text-zinc-500";
  const cardBg     = isDark ? "bg-zinc-950"   : "bg-white";
  const borderCard = isDark ? "border-zinc-900" : "border-zinc-200";
  const hoverBorder = isDark ? "hover:border-zinc-700" : "hover:border-zinc-400";
  const disabledBtn = isDark ? "bg-zinc-900 text-zinc-700" : "bg-zinc-200 text-zinc-400";
  const backBtn    = isDark ? "text-zinc-600 hover:text-zinc-400 border-zinc-900/50" : "text-zinc-400 hover:text-zinc-600 border-zinc-200";

  const handleSelectProfessional = (p: any) => {
    setBooking((prev: any) => ({
      ...prev,
      barber_id: p.id,
      barber_name: p.username || p.name,
      service_id: null,
      service_name: "",
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col">
        <span
          className="text-[10px] uppercase font-black tracking-[0.4em] mb-2 italic"
          style={{ color: "var(--color-primary)", opacity: 0.8 }}
        >
          The Specialists
        </span>
        <h2 className={`text-2xl font-black uppercase italic tracking-tighter ${text}`}>
          Escolha o{" "}
          <span style={{ color: "var(--color-primary)" }}>Profissional</span>
        </h2>
      </div>

      <div className="grid gap-4">
        {professionals.map((p: any) => {
          const isSelected = booking.barber_id === p.id;
          const displayName = p.username || p.name;

          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectProfessional(p)}
              className={`relative p-6 text-left transition-all duration-500 group overflow-hidden border ${cardBg} ${
                isSelected ? "" : `${borderCard} ${hoverBorder}`
              }`}
              style={
                isSelected
                  ? {
                      borderColor: "var(--color-primary)",
                      background: isDark
                        ? "color-mix(in srgb, var(--color-primary) 5%, #09090b)"
                        : "color-mix(in srgb, var(--color-primary) 5%, #fff)",
                      boxShadow: "0 0 20px color-mix(in srgb, var(--color-primary) 10%, transparent)",
                    }
                  : {}
              }
            >
              {/* Indicador lateral */}
              <div
                className={`absolute left-0 top-0 h-full w-1 transition-transform duration-500 ${
                  isSelected ? "scale-y-100" : "scale-y-0"
                }`}
                style={{ background: "var(--color-primary)" }}
              />

              <div className="flex items-center justify-between relative z-10">
                <div className="flex flex-col">
                  <p
                    className={`font-black uppercase italic tracking-widest text-lg transition-colors ${
                      isSelected ? "" : text
                    }`}
                    style={isSelected ? { color: "var(--color-primary)" } : {}}
                  >
                    {displayName}
                  </p>
                  <p className={`text-[10px] uppercase font-bold tracking-[0.2em] mt-1 ${subText}`}>
                    {p.role === "dono"
                      ? "👑 Master / Owner"
                      : "✂️ Elite Professional"}
                  </p>
                </div>

                {/* Badge de status */}
                <div
                  className={`h-2 w-2 rounded-full transition-all ${
                    isSelected ? "animate-pulse" : isDark ? "bg-zinc-800" : "bg-zinc-300"
                  }`}
                  style={isSelected ? { background: "var(--color-primary)" } : {}}
                />
              </div>

              {/* Brilho no hover */}
              <div
                className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                style={{
                  background:
                    "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-primary) 5%, transparent), transparent)",
                }}
              />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 pt-8">
        <button
          onClick={onNext}
          disabled={!booking.barber_id}
          className={`w-full py-5 font-black uppercase italic tracking-[0.3em] transition-all relative overflow-hidden group ${
            !booking.barber_id ? `cursor-not-allowed ${disabledBtn}` : ""
          }`}
          style={
            booking.barber_id
              ? {
                  background: "var(--color-primary)",
                  color: isDark ? "#000" : "#fff",
                }
              : {}
          }
        >
          <span className="relative z-10">
            {booking.barber_id ? "Continuar Reserva" : "Selecione um Profissional"}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        <button
          onClick={onBack}
          className={`w-full py-4 text-[10px] font-black uppercase tracking-[0.4em] transition-colors italic border-t mt-2 ${backBtn}`}
        >
          ← Voltar para Data
        </button>
      </div>
    </div>
  );
}