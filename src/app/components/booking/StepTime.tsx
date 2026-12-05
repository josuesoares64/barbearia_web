"use client";

import React, { useMemo } from "react";

type StepTimeProps = {
  times: string[];
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  onNext: () => void;
  onBack: () => void;
  theme: "dark" | "light";
};

function formatarDataCurta(dateStr?: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return "";
  const [, month, day] = dateStr.slice(0, 10).split("-");
  return `${day}/${month}`;
}

function extrairHora(time: string): number {
  const hora = parseInt(time.slice(0, 2), 10);
  return Number.isFinite(hora) ? hora : 0;
}

const StepTime = ({
  times,
  booking,
  setBooking,
  onNext,
  onBack,
  theme,
}: StepTimeProps) => {
  const isDark = theme === "dark";

  const text = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-500";
  const cardBg = isDark ? "bg-zinc-900/60" : "bg-zinc-50";
  const borderCard = isDark ? "border-zinc-800/90" : "border-zinc-200";
  const hoverSlot = isDark
    ? "hover:border-zinc-700 hover:text-zinc-100"
    : "hover:border-zinc-400 hover:text-zinc-900";
  const unselectedText = isDark ? "text-zinc-200" : "text-zinc-800";
  const disabledBtn = isDark
    ? "bg-zinc-800 text-zinc-500"
    : "bg-zinc-200 text-zinc-400";
  const backBtn = isDark
    ? "text-zinc-400 hover:text-zinc-100 border-zinc-800 bg-zinc-900/40"
    : "text-zinc-600 hover:text-zinc-900 border-zinc-200 bg-white";

  const listaHorarios = Array.isArray(times) ? times : [];

  const turnos = useMemo(() => {
    const manha: string[] = [];
    const tarde: string[] = [];
    const noite: string[] = [];

    listaHorarios.forEach((t) => {
      const hora = extrairHora(t);
      if (hora < 12) manha.push(t);
      else if (hora < 18) tarde.push(t);
      else noite.push(t);
    });

    return [
      { id: "manha", titulo: "Manhã", itens: manha },
      { id: "tarde", titulo: "Tarde", itens: tarde },
      { id: "noite", titulo: "Noite", itens: noite },
    ].filter((g) => g.itens.length > 0);
  }, [listaHorarios]);

  function handleSelectTime(time: string) {
    setBooking((prev: any) => ({ ...prev, time }));
  }

  const resumoContexto = [
    formatarDataCurta(booking.date),
    booking.barber_name,
    booking.service_name,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className={`text-sm ${subText}`}>
          Escolha o melhor horário disponível para o seu atendimento.
        </p>
        {resumoContexto && (
          <p className={`text-xs font-medium tabular-nums ${text}`}>
            {resumoContexto}
          </p>
        )}
      </div>

      {turnos.length > 0 ? (
        <div className="space-y-5">
          {turnos.map((turno) => (
            <div key={turno.id} className="space-y-2.5">
              <p className={`text-xs font-medium ${subText}`}>{turno.titulo}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {turno.itens.map((time) => {
                  const isSelected = booking.time === time;
                  const exibicao = time.slice(0, 5);

                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => handleSelectTime(time)}
                      aria-pressed={isSelected}
                      className={`py-3 px-2 rounded-xl border font-mono text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                        isSelected
                          ? ""
                          : `${cardBg} ${borderCard} ${unselectedText} ${hoverSlot}`
                      }`}
                      style={
                        isSelected
                          ? {
                              backgroundColor: "var(--color-primary, #F59E0B)",
                              borderColor: "var(--color-primary, #F59E0B)",
                              color: "#09090b",
                            }
                          : undefined
                      }
                    >
                      {exibicao}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`py-10 px-6 text-center rounded-2xl border border-dashed ${cardBg} ${borderCard}`}
        >
          <p className={`text-sm font-medium ${text}`}>
            Nenhum horário disponível nesta data
          </p>
          <p className={`text-xs mt-1.5 max-w-sm mx-auto ${subText}`}>
            A agenda desse profissional já está cheia para o dia escolhido.
            Você pode voltar para tentar outro dia ou outro profissional.
          </p>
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
          disabled={!booking.time}
          onClick={onNext}
          className={`sm:flex-1 py-3.5 px-6 rounded-xl text-sm font-semibold transition-opacity active:scale-[0.99] ${
            !booking.time
              ? `cursor-not-allowed ${disabledBtn}`
              : "hover:opacity-90 cursor-pointer"
          }`}
          style={
            booking.time
              ? {
                  backgroundColor: "var(--color-primary, #F59E0B)",
                  color: "#09090b",
                }
              : undefined
          }
        >
          {booking.time ? "Continuar →" : "Selecione um horário para continuar"}
        </button>
      </div>
    </div>
  );
};

export default StepTime;