"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import StepDateTime from "@/app/components/booking/StepDateTime";
import StepProfessional from "@/app/components/booking/StepProfessional";
import StepService from "@/app/components/booking/StepService";
import StepTime from "@/app/components/booking/StepTime";
import StepClient from "@/app/components/booking/StepClient";
import StepSummary from "@/app/components/booking/StepSummary";

export type Booking = {
  date: string;
  service_id: number | null;
  service_name: string;
  barber_id: number | null;
  barber_name: string;
  time: string;
  first_name: string;
  last_name: string;
  phone: string;
  name: string;
};

type Props = {
  theme: "dark" | "light";
};

const ETAPAS = [
  { numero: 1, titulo: "Escolha a data" },
  { numero: 2, titulo: "Escolha o profissional" },
  { numero: 3, titulo: "Escolha o serviço" },
  { numero: 4, titulo: "Escolha o horário" },
  { numero: 5, titulo: "Seus dados" },
  { numero: 6, titulo: "Revise e confirme" },
];

export default function AgendamentoContent({ theme }: Props) {
  const params = useParams();
  const router = useRouter();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug ?? "");

  const [step, setStep] = useState(1);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [availableTimes, setAvailableTimes] = useState<any[]>([]);
  const [erroEnvio, setErroEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviandoRef = useRef(false);

  const [booking, setBooking] = useState<Booking>({
    date: "",
    service_id: null,
    service_name: "",
    barber_id: null,
    barber_name: "",
    time: "",
    first_name: "",
    last_name: "",
    name: "",
    phone: "",
  });

  const isDark = theme === "dark";
  const textMuted = isDark ? "text-zinc-400" : "text-zinc-500";
  const textStrong = isDark ? "text-zinc-100" : "text-zinc-900";
  const trackBg = isDark ? "bg-zinc-800" : "bg-zinc-200";
  const cardBorder = isDark ? "border-zinc-800/80" : "border-zinc-200";

  // Preload automático ao reagendar/editar
  useEffect(() => {
    try {
      const stored = localStorage.getItem("edit_booking");
      if (!stored) return;

      const parsed = JSON.parse(stored);
      setBooking({
        date: parsed.date || "",
        service_id: parsed.service_id ?? null,
        service_name: parsed.service_name || "",
        barber_id: parsed.barber_id ?? null,
        barber_name: parsed.barber_name || "",
        time: parsed.time || "",
        first_name: parsed.first_name || "",
        last_name: parsed.last_name || "",
        phone: parsed.phone || "",
        name:
          parsed.name ||
          `${parsed.first_name || ""} ${parsed.last_name || ""}`.trim(),
      });

      setStep(1);
      localStorage.removeItem("edit_booking");
    } catch {
      localStorage.removeItem("edit_booking");
    }
  }, []);

  // Carrega profissionais da barbearia
  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();

    async function loadProfessionals() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = await res.json();
        setProfessionals(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Erro ao carregar profissionais:", err);
      }
    }

    loadProfessionals();
    return () => controller.abort();
  }, [slug]);

  // Busca horários disponíveis com cancelamento de requisições anteriores
  const fetchAvailability = useCallback(
    async (signal?: AbortSignal) => {
      if (!slug || !booking.barber_id || !booking.date || !booking.service_id) {
        setAvailableTimes([]);
        return;
      }

      setAvailableTimes([]);

      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/availability?barber_id=${booking.barber_id}&service_id=${booking.service_id}&data=${booking.date}`;
        const res = await fetch(url, { signal });
        if (!res.ok) {
          setAvailableTimes([]);
          return;
        }
        const times = await res.json();
        setAvailableTimes(Array.isArray(times) ? times : []);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Erro ao buscar disponibilidade:", err);
        setAvailableTimes([]);
      }
    },
    [booking.barber_id, booking.date, booking.service_id, slug],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchAvailability(controller.signal);
    return () => controller.abort();
  }, [fetchAvailability]);

  const handleFinalizeBooking = async () => {
    if (enviandoRef.current || !slug) return;

    enviandoRef.current = true;
    setEnviando(true);
    setErroEnvio("");

    const payload = {
      barber_id: booking.barber_id,
      service_id: booking.service_id,
      appointment_date: booking.date,
      appointment_time: booking.time,
      client_name: `${booking.first_name} ${booking.last_name}`.trim(),
      client_phone: booking.phone.replace(/\D/g, ""),
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
          error.message ||
            error.error ||
            "Não foi possível concluir seu agendamento. Tente novamente.",
        );
      }

      router.push(`/${slug}/meus-agendamentos`);
    } catch (err: unknown) {
      setErroEnvio(
        err instanceof Error
          ? err.message
          : "Erro de conexão ao confirmar horário.",
      );
      enviandoRef.current = false;
      setEnviando(false);
    }
  };

  const etapaAtual = ETAPAS[step - 1] ?? ETAPAS[0];
  const progressoPct = Math.round((step / ETAPAS.length) * 100);

  return (
    <div className="max-w-xl mx-auto pt-24 pb-16 px-4 sm:px-6 space-y-6">
      {/* Cabeçalho e barra de progresso */}
      <header className={`pb-4 border-b ${cardBorder} space-y-3`}>
        <div className="flex items-center justify-between gap-4 text-xs">
          <span className={`font-medium tabular-nums ${textMuted}`}>
            Etapa {step} de {ETAPAS.length}
          </span>

          {slug && (
            <Link
              href={`/${slug}/meus-agendamentos`}
              className={`font-medium underline underline-offset-4 hover:opacity-80 ${textMuted}`}
            >
              Ver meus agendamentos
            </Link>
          )}
        </div>

        <h1
          className={`font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold tracking-tight ${textStrong}`}
        >
          {etapaAtual.titulo}
        </h1>

        <div
          className={`w-full h-1.5 rounded-full overflow-hidden ${trackBg}`}
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={ETAPAS.length}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressoPct}%`,
              backgroundColor: "var(--color-primary, #F59E0B)",
            }}
          />
        </div>
      </header>

      {/* Erro ao confirmar agendamento */}
      {erroEnvio && (
        <div
          role="alert"
          className="bg-rose-950/40 border border-rose-800/70 text-rose-200 text-sm rounded-xl p-4 space-y-2.5"
        >
          <p>{erroEnvio}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setErroEnvio("");
                fetchAvailability();
                setStep(4);
              }}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-4"
            >
              Escolher outro horário
            </button>
          </div>
        </div>
      )}

      {/* Etapas */}
      <div className={enviando ? "opacity-60 pointer-events-none" : ""}>
        {step === 1 && (
          <StepDateTime
            booking={booking as any}
            setBooking={setBooking}
            onNext={() => setStep(2)}
            theme={theme}
          />
        )}

        {step === 2 && (
          <StepProfessional
            professionals={professionals}
            booking={booking}
            setBooking={setBooking}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
            theme={theme}
          />
        )}

        {step === 3 && (
          <StepService
            slug={slug}
            booking={booking}
            setBooking={setBooking}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
            theme={theme}
          />
        )}

        {step === 4 && (
          <StepTime
            times={availableTimes}
            booking={booking}
            setBooking={setBooking}
            onNext={() => setStep(5)}
            onBack={() => setStep(3)}
            theme={theme}
          />
        )}

        {step === 5 && (
          <StepClient
            booking={booking}
            setBooking={setBooking}
            onBack={() => setStep(4)}
            onNext={() => setStep(6)}
            theme={theme}
          />
        )}

        {step === 6 && (
          <StepSummary
            booking={booking}
            onBack={() => setStep(5)}
            onConfirm={handleFinalizeBooking}
            theme={theme}
          />
        )}
      </div>

      {enviando && (
        <p
          role="status"
          className={`text-center text-xs font-medium ${textMuted}`}
        >
          Confirmando seu horário...
        </p>
      )}
    </div>
  );
}