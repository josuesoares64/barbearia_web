"use client";

import React, { useState, useEffect, useCallback } from "react";

interface ServiceItem {
  id: string | number;
  name: string;
  price: string | number;
  duration_minutes?: number;
}

interface StepServiceProps {
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  onNext: () => void;
  onBack: () => void;
  slug: string;
  theme: "dark" | "light";
}

function formatarMoeda(valor: string | number): string {
  const num = Number(String(valor ?? 0).replace(",", "."));
  if (!Number.isFinite(num)) return "R$ 0,00";
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function StepService({
  booking,
  setBooking,
  onNext,
  onBack,
  slug,
  theme,
}: StepServiceProps) {
  const [filteredServices, setFilteredServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);

  const isDark = theme === "dark";

  const text = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-500";
  const cardBg = isDark ? "bg-zinc-900/60" : "bg-zinc-50";
  const borderCard = isDark ? "border-zinc-800/90" : "border-zinc-200";
  const hoverCard = isDark ? "hover:border-zinc-700" : "hover:border-zinc-400";
  const disabledBtn = isDark
    ? "bg-zinc-800 text-zinc-500"
    : "bg-zinc-200 text-zinc-400";
  const backBtn = isDark
    ? "text-zinc-400 hover:text-zinc-100 border-zinc-800 bg-zinc-900/40"
    : "text-zinc-600 hover:text-zinc-900 border-zinc-200 bg-white";

  const fetchProfessionalServices = useCallback(
    async (signal?: AbortSignal) => {
      if (!booking.barber_id || !slug) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setErro(false);
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barberservices/barbers/${booking.barber_id}/services`;
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error("Falha ao consultar serviços.");

        const data = await response.json();
        if (Array.isArray(data)) {
          const professionalServices = data
            .map((item: any) => item.service)
            .filter(Boolean);
          setFilteredServices(professionalServices);
        } else {
          setFilteredServices([]);
        }
      } catch (error: unknown) {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error("Erro fetch serviços:", error);
        setErro(true);
        setFilteredServices([]);
      } finally {
        setLoading(false);
      }
    },
    [booking.barber_id, slug],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProfessionalServices(controller.signal);
    return () => controller.abort();
  }, [fetchProfessionalServices]);

  const temServico =
    booking.service_id !== null &&
    booking.service_id !== undefined &&
    booking.service_id !== "";

  const handleSelectService = (s: ServiceItem) => {
    const mesmoServico =
      temServico && String(booking.service_id) === String(s.id);

    setBooking((prev: any) => ({
      ...prev,
      service_id: s.id,
      service_name: s.name,
      time: mesmoServico ? prev.time : "",
    }));
  };

  return (
    <div className="space-y-6">
      <p className={`text-sm ${subText}`}>
        {booking.barber_name
          ? `Serviços realizados por ${booking.barber_name}.`
          : "Escolha o atendimento que você deseja fazer."}
      </p>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-20 rounded-2xl border animate-pulse ${cardBg} ${borderCard}`}
            />
          ))}
        </div>
      ) : erro ? (
        <div
          className={`rounded-2xl border p-8 text-center space-y-3 ${cardBg} ${borderCard}`}
        >
          <p className={`text-sm font-medium ${text}`}>
            Não foi possível carregar os serviços agora
          </p>
          <button
            type="button"
            onClick={() => fetchProfessionalServices()}
            className="text-xs font-semibold underline underline-offset-4"
            style={{ color: "var(--color-primary, #F59E0B)" }}
          >
            Tentar novamente
          </button>
        </div>
      ) : filteredServices.length === 0 ? (
        <div
          className={`rounded-2xl border p-8 text-center space-y-2 ${cardBg} ${borderCard}`}
        >
          <p className={`text-sm font-medium ${text}`}>
            Este profissional não possui serviços disponíveis
          </p>
          <p className={`text-xs ${subText}`}>
            Volte para a etapa anterior e escolha outro profissional.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredServices.map((s) => {
            const isSelected =
              temServico && String(booking.service_id) === String(s.id);

            return (
              <button
                key={String(s.id)}
                type="button"
                onClick={() => handleSelectService(s)}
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
                    {s.name}
                  </p>
                  <p className={`text-xs mt-0.5 tabular-nums ${subText}`}>
                    Duração aproximada: {s.duration_minutes || 30} min
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`text-base font-semibold font-mono tabular-nums ${
                      isSelected ? text : text
                    }`}
                  >
                    {formatarMoeda(s.price)}
                  </p>
                  <p
                    className={`text-xs font-medium mt-0.5 ${
                      isSelected ? "" : subText
                    }`}
                    style={
                      isSelected
                        ? { color: "var(--color-primary, #F59E0B)" }
                        : undefined
                    }
                  >
                    {isSelected ? "Selecionado ✓" : "Escolher"}
                  </p>
                </div>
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
          disabled={!temServico}
          onClick={onNext}
          className={`sm:flex-1 py-3.5 px-6 rounded-xl text-sm font-semibold transition-opacity active:scale-[0.99] ${
            !temServico
              ? `cursor-not-allowed ${disabledBtn}`
              : "hover:opacity-90 cursor-pointer"
          }`}
          style={
            temServico
              ? {
                  backgroundColor: "var(--color-primary, #F59E0B)",
                  color: "#09090b",
                }
              : undefined
          }
        >
          {temServico ? "Continuar →" : "Selecione um serviço para continuar"}
        </button>
      </div>
    </div>
  );
}