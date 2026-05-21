"use client";
import React, { useState, useEffect } from "react";

interface StepServiceProps {
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  onNext: () => void;
  onBack: () => void;
  slug: string;
  theme: "dark" | "light";
}

export default function StepService({ booking, setBooking, onNext, onBack, slug, theme }: StepServiceProps) {
  const [filteredServices, setFilteredServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const isDark = theme === "dark";

  const text        = isDark ? "text-white"     : "text-zinc-900";
  const subText     = isDark ? "text-zinc-600"  : "text-zinc-500";
  const cardBg      = isDark ? "bg-zinc-950"    : "bg-white";
  const borderCard  = isDark ? "border-zinc-900": "border-zinc-200";
  const hoverBorder = isDark ? "hover:border-zinc-700" : "hover:border-zinc-400";
  const disabledBtn = isDark ? "bg-zinc-900 text-zinc-700" : "bg-zinc-200 text-zinc-400";
  const backBtn     = isDark ? "text-zinc-600 hover:text-zinc-400 border-zinc-900/50" : "text-zinc-400 hover:text-zinc-600 border-zinc-200";
  const priceText   = isDark ? "text-zinc-400"  : "text-zinc-500";

  useEffect(() => {
    if (!booking.barber_id || !slug) return;

    const fetchProfessionalServices = async () => {
      setLoading(true);
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barberservices/barbers/${booking.barber_id}/services`;
        const response = await fetch(url);
        const data = await response.json();

        if (response.ok && Array.isArray(data)) {
          const professionalServices = data.map((item: any) => item.service).filter(Boolean);
          setFilteredServices(professionalServices);
        }
      } catch (error) {
        console.error("Erro fetch serviços:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfessionalServices();
  }, [booking.barber_id, slug]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col">
        <span
          className="text-[10px] uppercase font-black tracking-[0.4em] mb-2 italic"
          style={{ color: "var(--color-primary)", opacity: 0.8 }}
        >
          Service Menu
        </span>
        <h2 className={`text-2xl font-black uppercase italic tracking-tighter ${text}`}>
          O que vamos <span style={{ color: "var(--color-primary)" }}>Fazer?</span>
        </h2>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-4">
          <div className="w-8 h-[1px] bg-zinc-800 relative overflow-hidden">
            <div
              className="absolute inset-0 translate-x-[-100%] animate-[shimmer_2s_infinite]"
              style={{ background: "var(--color-primary)" }}
            />
          </div>
          <p className={`text-[9px] uppercase tracking-[0.5em] font-bold italic ${subText}`}>
            Consultando Serviços
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredServices.map((s) => {
            const isSelected = booking.service_id === s.id;
            return (
              <button
                key={s.id}
                onClick={() =>
                  setBooking((prev: any) => ({ ...prev, service_id: s.id, service_name: s.name }))
                }
                className={`group relative p-6 text-left transition-all duration-500 border overflow-hidden ${cardBg} ${
                  isSelected ? "" : `${borderCard} ${hoverBorder}`
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: "var(--color-primary)",
                        background: isDark
                          ? "color-mix(in srgb, var(--color-primary) 5%, #09090b)"
                          : "color-mix(in srgb, var(--color-primary) 5%, #fff)",
                        boxShadow: "0 0 25px color-mix(in srgb, var(--color-primary) 8%, transparent)",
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

                <div className="flex justify-between items-center relative z-10">
                  <div className="flex flex-col">
                    <span
                      className={`text-lg font-black uppercase italic tracking-widest transition-colors ${
                        isSelected ? "" : text
                      }`}
                      style={isSelected ? { color: "var(--color-primary)" } : {}}
                    >
                      {s.name}
                    </span>
                    <span className={`text-[10px] uppercase font-bold tracking-[0.2em] mt-1 ${subText}`}>
                      Tempo estimado: {s.duration_minutes || "30"} min
                    </span>
                  </div>

                  <div className="flex flex-col items-end">
                    <span
                      className={`text-sm font-mono font-bold ${
                        isSelected ? text : priceText
                      }`}
                    >
                      R$ {s.price}
                    </span>
                  </div>
                </div>

                {/* Brilho no hover */}
                <div
                  className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                  style={{
                    background:
                      "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-primary) 4%, transparent), transparent)",
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-col gap-4 pt-10">
        <button
          disabled={!booking.service_id}
          onClick={onNext}
          className={`w-full py-5 font-black uppercase italic tracking-[0.3em] transition-all relative overflow-hidden group ${
            !booking.service_id ? `cursor-not-allowed ${disabledBtn}` : ""
          }`}
          style={
            booking.service_id
              ? {
                  background: "var(--color-primary)",
                  color: isDark ? "#000" : "#fff",
                }
              : {}
          }
        >
          <span className="relative z-10">
            {booking.service_id ? "Confirmar Serviço" : "Selecione uma opção"}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        <button
          onClick={onBack}
          className={`w-full py-4 text-[10px] font-black uppercase tracking-[0.4em] transition-colors italic border-t mt-2 ${backBtn}`}
        >
          ← Alterar Profissional
        </button>
      </div>
    </div>
  );
}