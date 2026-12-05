"use client";

import React from "react";

interface StepSummaryProps {
  booking: any;
  onBack: () => void;
  onConfirm: () => void;
  theme: "dark" | "light";
}

const DIAS_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

function formatDateComDia(dateStr?: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return "—";
  const [year, month, day] = dateStr.slice(0, 10).split("-").map(Number);
  const weekday = new Date(year, month - 1, day, 12, 0, 0).getDay();
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year} (${DIAS_SEMANA[weekday]})`;
}

const StepSummary = ({
  booking,
  onBack,
  onConfirm,
  theme,
}: StepSummaryProps) => {
  const isDark = theme === "dark";

  const text = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-500";
  const cardBg = isDark
    ? "bg-zinc-900/60 border-zinc-800/90"
    : "bg-zinc-50 border-zinc-200";
  const divider = isDark ? "border-zinc-800/80" : "border-zinc-200";
  const backBtn = isDark
    ? "text-zinc-400 hover:text-zinc-100 border-zinc-800 bg-zinc-900/40"
    : "text-zinc-600 hover:text-zinc-900 border-zinc-200 bg-white";

  const nomeCompleto =
    `${booking.first_name || ""} ${booking.last_name || ""}`.trim() ||
    booking.name ||
    "Não informado";

  return (
    <div className="space-y-6">
      <p className={`text-sm ${subText}`}>
        Confira se está tudo certo com o seu horário antes de confirmar.
      </p>

      {/* Card de resumo */}
      <div className={`border rounded-2xl overflow-hidden ${cardBg}`}>
        <div className={`divide-y ${divider}`}>
          {/* Profissional + Serviço */}
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className={`text-xs font-medium mb-1 ${subText}`}>
                Profissional
              </p>
              <p className={`text-base font-semibold ${text}`}>
                {booking.barber_name || "Não selecionado"}
              </p>
            </div>

            <div className="sm:text-right">
              <p className={`text-xs font-medium mb-1 ${subText}`}>Serviço</p>
              <p
                className="text-base font-semibold"
                style={{ color: "var(--color-primary, #F59E0B)" }}
              >
                {booking.service_name || "Não selecionado"}
              </p>
            </div>
          </div>

          {/* Data + Horário */}
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className={`text-xs font-medium mb-1 ${subText}`}>Data</p>
              <p className={`text-sm sm:text-base font-semibold tabular-nums ${text}`}>
                {formatDateComDia(booking.date)}
              </p>
            </div>

            <div className="sm:text-right">
              <p className={`text-xs font-medium mb-1 ${subText}`}>Horário</p>
              <p
                className="text-lg font-mono font-semibold tabular-nums"
                style={{ color: "var(--color-primary, #F59E0B)" }}
              >
                {booking.time ? booking.time.slice(0, 5) : "—"}
              </p>
            </div>
          </div>

          {/* Cliente */}
          <div className="p-5">
            <p className={`text-xs font-medium mb-1 ${subText}`}>
              Seus dados para contato
            </p>
            <p className={`text-base font-semibold ${text}`}>{nomeCompleto}</p>
            {booking.phone && (
              <p className={`text-sm font-mono tabular-nums mt-0.5 ${subText}`}>
                {booking.phone}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className={`sm:w-1/3 py-3.5 px-4 rounded-xl text-sm font-medium border transition-colors ${backBtn}`}
        >
          ← Voltar
        </button>

        <button
          type="button"
          onClick={onConfirm}
          className="sm:flex-1 py-3.5 px-6 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 active:scale-[0.99] cursor-pointer"
          style={{
            backgroundColor: "var(--color-primary, #F59E0B)",
            color: "#09090b",
          }}
        >
          Confirmar agendamento
        </button>
      </div>
    </div>
  );
};

export default StepSummary;