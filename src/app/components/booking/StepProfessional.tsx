"use client";

import React from "react";

interface Professional {
  id: string | number;
  username?: string;
  name?: string;
  role?: string;
}

interface StepProfessionalProps {
  professionals: Professional[];
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  onNext: () => void;
  onBack: () => void;
  theme: "dark" | "light";
}

function obterIniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "B";
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return `${partes[0].charAt(0)}${partes[partes.length - 1].charAt(0)}`.toUpperCase();
}

export default function StepProfessional({
  professionals,
  booking,
  setBooking,
  onNext,
  onBack,
  theme,
}: StepProfessionalProps) {
  const isDark = theme === "dark";

  const text = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-500";
  const cardBg = isDark ? "bg-zinc-900/60" : "bg-zinc-50";
  const borderCard = isDark ? "border-zinc-800/90" : "border-zinc-200";
  const hoverCard = isDark ? "hover:border-zinc-700" : "hover:border-zinc-400";
  const avatarIdle = isDark
    ? "bg-zinc-800 text-zinc-200"
    : "bg-zinc-200 text-zinc-700";
  const disabledBtn = isDark
    ? "bg-zinc-800 text-zinc-500"
    : "bg-zinc-200 text-zinc-400";
  const backBtn = isDark
    ? "text-zinc-400 hover:text-zinc-100 border-zinc-800 bg-zinc-900/40"
    : "text-zinc-600 hover:text-zinc-900 border-zinc-200 bg-white";

  const listaProfissionais = Array.isArray(professionals) ? professionals : [];
  const temProfissional =
    booking.barber_id !== null &&
    booking.barber_id !== undefined &&
    booking.barber_id !== "";

  const handleSelectProfessional = (p: Professional) => {
    const displayName = p.username || p.name || "Profissional";
    const mesmoSelecionado =
      temProfissional && String(booking.barber_id) === String(p.id);

    setBooking((prev: any) => ({
      ...prev,
      barber_id: p.id,
      barber_name: displayName,
      service_id: mesmoSelecionado ? prev.service_id : null,
      service_name: mesmoSelecionado ? prev.service_name : "",
      time: mesmoSelecionado ? prev.time : "",
    }));
  };

  return (
    <div className="space-y-6">
      <p className={`text-sm ${subText}`}>
        Selecione com qual profissional você deseja cortar ou fazer a barba.
      </p>

      {listaProfissionais.length === 0 ? (
        <div
          className={`rounded-2xl border p-8 text-center ${cardBg} ${borderCard}`}
        >
          <p className={`text-sm font-medium ${text}`}>
            Nenhum profissional disponível no momento
          </p>
          <p className={`text-xs mt-1 ${subText}`}>
            Volte e tente novamente em instantes ou entre em contato com a
            barbearia.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {listaProfissionais.map((p) => {
            const isSelected =
              temProfissional && String(booking.barber_id) === String(p.id);
            const displayName = p.username || p.name || "Profissional";
            const isDono = p.role?.toLowerCase() === "dono";

            return (
              <button
                key={String(p.id)}
                type="button"
                onClick={() => handleSelectProfessional(p)}
                aria-pressed={isSelected}
                className={`w-full p-4 rounded-2xl text-left border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                  isSelected ? "" : `${cardBg} ${borderCard} ${hoverCard}`
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: "var(--color-primary, #F59E0B)",
                        backgroundColor:
                          "color-mix(in srgb, var(--color-primary, #F59E0B) 12%, transparent)",
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                      isSelected ? "" : avatarIdle
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: "var(--color-primary, #F59E0B)",
                            color: "#09090b",
                          }
                        : undefined
                    }
                  >
                    {obterIniciais(displayName)}
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`text-base font-semibold truncate ${
                        isSelected ? "" : text
                      }`}
                      style={
                        isSelected
                          ? { color: "var(--color-primary, #F59E0B)" }
                          : undefined
                      }
                    >
                      {displayName}
                    </p>
                    <p className={`text-xs mt-0.5 ${subText}`}>
                      {isDono ? "Proprietário · Barbeiro" : "Barbeiro"}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-xs font-semibold shrink-0 ${
                    isSelected ? "" : subText
                  }`}
                  style={
                    isSelected
                      ? { color: "var(--color-primary, #F59E0B)" }
                      : undefined
                  }
                >
                  {isSelected ? "Selecionado ✓" : "Escolher"}
                </span>
              </button>
            );
          })}
        </div>
      )}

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
          type="button"
          onClick={onNext}
          disabled={!temProfissional}
          className={`sm:flex-1 py-3.5 px-6 rounded-xl text-sm font-semibold transition-opacity active:scale-[0.99] ${
            !temProfissional
              ? `cursor-not-allowed ${disabledBtn}`
              : "hover:opacity-90 cursor-pointer"
          }`}
          style={
            temProfissional
              ? {
                  backgroundColor: "var(--color-primary, #F59E0B)",
                  color: "#09090b",
                }
              : undefined
          }
        >
          {temProfissional
            ? "Continuar →"
            : "Selecione um profissional para continuar"}
        </button>
      </div>
    </div>
  );
}