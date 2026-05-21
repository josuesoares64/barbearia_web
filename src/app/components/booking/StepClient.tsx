"use client";
import React from "react";

const StepClient = ({ booking, setBooking, onNext, onBack, theme }: any) => {
  const isDark = theme === "dark";

  const text       = isDark ? "text-white"    : "text-zinc-900";
  const subText    = isDark ? "text-zinc-500" : "text-zinc-500";
  const footerText = isDark ? "text-zinc-700" : "text-zinc-400";
  const inputBg    = isDark ? "bg-zinc-950 border-zinc-900 text-white placeholder:text-zinc-800" : "bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400";
  const disabledBtn = isDark ? "bg-zinc-900 text-zinc-700 opacity-50" : "bg-zinc-200 text-zinc-400 opacity-50";
  const backBtn    = isDark ? "text-zinc-600 hover:text-zinc-400 border-zinc-900/50" : "text-zinc-400 hover:text-zinc-600 border-zinc-200";

  const formatName = (str: string) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const maskPhone = (value: string) => {
    if (!value) return "";
    value = value.replace(/\D/g, "");
    value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
    value = value.replace(/(\d{1})(\d{4})(\d)/, "$1 $2-$3");
    return value.substring(0, 16);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBooking({ ...booking, phone: maskPhone(e.target.value) });
  };

  const handleNameChange = (field: string, value: string) => {
    setBooking({ ...booking, [field]: formatName(value) });
  };

  const canContinue =
    booking.first_name?.trim() &&
    booking.last_name?.trim() &&
    booking.phone?.length >= 14;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col">
        <span
          className="text-[10px] uppercase font-black tracking-[0.4em] mb-2 italic"
          style={{ color: "var(--color-primary)", opacity: 0.8 }}
        >
          Identificação
        </span>
        <h2 className={`text-2xl font-black uppercase italic tracking-tighter ${text}`}>
          Seus <span style={{ color: "var(--color-primary)" }}>Dados</span>
        </h2>
      </div>

      <div className="space-y-5">
        {/* NOME */}
        <div className="space-y-1.5">
          <label className={`text-[9px] uppercase font-black tracking-widest ml-1 italic ${subText}`}>
            Nome
          </label>
          <input
            placeholder="Nome"
            className={`w-full p-4 rounded-none border font-bold italic tracking-widest focus:outline-none transition-all ${inputBg}`}
            style={{ "--tw-ring-color": "var(--color-primary)" } as React.CSSProperties}
            onFocus={(e) => (e.target.style.borderColor = "var(--color-primary)")}
            onBlur={(e) => (e.target.style.borderColor = isDark ? "#18181b" : "#d1d5db")}
            value={booking.first_name || ""}
            onChange={(e) => handleNameChange("first_name", e.target.value)}
          />
        </div>

        {/* SOBRENOME */}
        <div className="space-y-1.5">
          <label className={`text-[9px] uppercase font-black tracking-widest ml-1 italic ${subText}`}>
            Sobrenome
          </label>
          <input
            placeholder="Sobrenome"
            className={`w-full p-4 rounded-none border font-bold italic tracking-widest focus:outline-none transition-all ${inputBg}`}
            onFocus={(e) => (e.target.style.borderColor = "var(--color-primary)")}
            onBlur={(e) => (e.target.style.borderColor = isDark ? "#18181b" : "#d1d5db")}
            value={booking.last_name || ""}
            onChange={(e) => handleNameChange("last_name", e.target.value)}
          />
        </div>

        {/* TELEFONE */}
        <div className="space-y-1.5">
          <label className={`text-[9px] uppercase font-black tracking-widest ml-1 italic ${subText}`}>
            Telefone
          </label>
          <input
            type="tel"
            placeholder="(00) 0 0000-0000"
            className={`w-full p-4 rounded-none border font-mono font-bold tracking-[0.1em] focus:outline-none transition-all ${inputBg}`}
            style={{ color: "var(--color-primary)" }}
            onFocus={(e) => (e.target.style.borderColor = "var(--color-primary)")}
            onBlur={(e) => (e.target.style.borderColor = isDark ? "#18181b" : "#d1d5db")}
            value={booking.phone || ""}
            onChange={handlePhoneChange}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 pt-6">
        <button
          disabled={!canContinue}
          onClick={onNext}
          className={`w-full py-5 font-black uppercase italic tracking-[0.3em] transition-all relative overflow-hidden group ${
            !canContinue ? `cursor-not-allowed ${disabledBtn}` : ""
          }`}
          style={
            canContinue
              ? {
                  background: "var(--color-primary)",
                  color: isDark ? "#000" : "#fff",
                  boxShadow: "0 8px 20px color-mix(in srgb, var(--color-primary) 15%, transparent)",
                }
              : {}
          }
        >
          <span className="relative z-10">
            {canContinue ? "Revisar Reserva →" : "Preencha os dados"}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        <button
          onClick={onBack}
          className={`w-full py-4 text-[10px] font-black uppercase tracking-[0.4em] transition-colors italic border-t mt-2 ${backBtn}`}
        >
          ← Voltar para Horário
        </button>
      </div>

      <p className={`text-center text-[8px] uppercase font-bold tracking-[0.2em] ${footerText}`}>
        Dados protegidos pela política de privacidade do estabelecimento.
      </p>
    </div>
  );
};

export default StepClient;