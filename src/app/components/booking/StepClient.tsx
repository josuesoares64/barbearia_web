"use client";

import React from "react";

interface StepClientProps {
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  onNext: () => void;
  onBack: () => void;
  theme: "dark" | "light";
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(3, 7)}-${digits.slice(7)}`;
}

const StepClient = ({
  booking,
  setBooking,
  onNext,
  onBack,
  theme,
}: StepClientProps) => {
  const isDark = theme === "dark";

  const labelText = isDark ? "text-zinc-300" : "text-zinc-700";
  const subText = isDark ? "text-zinc-400" : "text-zinc-500";
  const footerText = isDark ? "text-zinc-500" : "text-zinc-500";
  const inputClass = isDark
    ? "bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500"
    : "bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:border-amber-500";
  const disabledBtn = isDark
    ? "bg-zinc-800 text-zinc-500"
    : "bg-zinc-200 text-zinc-400";
  const backBtn = isDark
    ? "text-zinc-400 hover:text-zinc-100 border-zinc-800 bg-zinc-900/40"
    : "text-zinc-600 hover:text-zinc-900 border-zinc-200 bg-white";

  const phoneDigits = String(booking.phone || "").replace(/\D/g, "");
  const phoneValido = phoneDigits.length === 10 || phoneDigits.length === 11;

  const canContinue = Boolean(
    booking.first_name?.trim() &&
      booking.last_name?.trim() &&
      phoneValido,
  );

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = maskPhone(e.target.value);
    setBooking((prev: any) => ({ ...prev, phone: formatted }));
  };

  const handleNameChange = (
    field: "first_name" | "last_name",
    value: string,
  ) => {
    setBooking((prev: any) => {
      const nextFirst = field === "first_name" ? value : prev.first_name || "";
      const nextLast = field === "last_name" ? value : prev.last_name || "";
      return {
        ...prev,
        [field]: value,
        name: `${nextFirst.trim()} ${nextLast.trim()}`.trim(),
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canContinue) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <p className={`text-sm ${subText}`}>
        Informe seu nome e WhatsApp para confirmarmos o horário e você poder
        consultar depois.
      </p>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Nome */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="client-first-name"
              className={`text-xs font-medium ${labelText}`}
            >
              Nome
            </label>
            <input
              id="client-first-name"
              type="text"
              autoComplete="given-name"
              autoCapitalize="words"
              placeholder="Seu primeiro nome"
              className={`w-full px-3.5 py-3 rounded-xl border text-sm focus:outline-none transition-colors ${inputClass}`}
              value={booking.first_name || ""}
              onChange={(e) => handleNameChange("first_name", e.target.value)}
              required
            />
          </div>

          {/* Sobrenome */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="client-last-name"
              className={`text-xs font-medium ${labelText}`}
            >
              Sobrenome
            </label>
            <input
              id="client-last-name"
              type="text"
              autoComplete="family-name"
              autoCapitalize="words"
              placeholder="Seu sobrenome"
              className={`w-full px-3.5 py-3 rounded-xl border text-sm focus:outline-none transition-colors ${inputClass}`}
              value={booking.last_name || ""}
              onChange={(e) => handleNameChange("last_name", e.target.value)}
              required
            />
          </div>
        </div>

        {/* Telefone / WhatsApp */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="client-phone"
            className={`text-xs font-medium ${labelText}`}
          >
            WhatsApp ou telefone
          </label>
          <input
            id="client-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(00) 9 0000-0000"
            className={`w-full px-3.5 py-3 rounded-xl border font-mono text-sm tabular-nums focus:outline-none transition-colors ${inputClass}`}
            value={booking.phone || ""}
            onChange={handlePhoneChange}
            required
          />
          {booking.phone && !phoneValido && (
            <p className={`text-xs ${subText}`}>
              Digite o DDD + número completo (10 ou 11 dígitos).
            </p>
          )}
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
        <button
          type="button"
          onClick={onBack}
          className={`sm:w-1/3 py-3.5 px-4 rounded-xl text-sm font-medium border transition-colors ${backBtn}`}
        >
          ← Voltar
        </button>

        <button
          type="submit"
          disabled={!canContinue}
          className={`sm:flex-1 py-3.5 px-6 rounded-xl text-sm font-semibold transition-opacity active:scale-[0.99] ${
            !canContinue
              ? `cursor-not-allowed ${disabledBtn}`
              : "hover:opacity-90 cursor-pointer"
          }`}
          style={
            canContinue
              ? {
                  backgroundColor: "var(--color-primary, #F59E0B)",
                  color: "#09090b",
                }
              : undefined
          }
        >
          {canContinue ? "Revisar agendamento →" : "Preencha seus dados"}
        </button>
      </div>

      <p className={`text-center text-xs leading-relaxed ${footerText}`}>
        Usaremos esses dados apenas para identificar seu horário na barbearia.
      </p>
    </form>
  );
};

export default StepClient;