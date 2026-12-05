"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ServicoProps {
  id: string;
  name: string;
  duration_minutes: number;
  price: number | string;
}

function formatarMoeda(valor: number | string): string {
  const num = Number(String(valor ?? 0).replace(",", "."));
  if (!Number.isFinite(num)) return "R$ 0,00";
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

const CardServico = ({
  servico,
  slug,
  theme,
}: {
  servico: ServicoProps;
  slug: string;
  theme: "dark" | "light";
}) => {
  const isDark = theme === "dark";

  const cardBg = isDark
    ? "bg-zinc-900/60 border-zinc-800/90 hover:bg-zinc-900"
    : "bg-white border-zinc-200 hover:border-zinc-300";
  const nameText = isDark ? "text-zinc-100" : "text-zinc-900";
  const divider = isDark ? "border-zinc-800/80" : "border-zinc-100";
  const metaText = isDark ? "text-zinc-400" : "text-zinc-500";
  const priceText = isDark ? "text-zinc-100" : "text-zinc-900";

  return (
    <Link
      href={`/${slug}/agendamento`}
      className={`group flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-200 ${cardBg}`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3
            className={`font-[family-name:var(--font-display)] text-lg sm:text-xl font-semibold leading-snug ${nameText}`}
          >
            {servico.name}
          </h3>
        </div>

        <div className={`flex items-center gap-2 text-xs ${metaText}`}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ color: "var(--color-primary, #F59E0B)" }}
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="tabular-nums">
            Duração aproximada: {servico.duration_minutes} min
          </span>
        </div>
      </div>

      <div
        className={`flex items-baseline justify-between gap-4 pt-5 mt-6 border-t ${divider}`}
      >
        <p
          className={`text-2xl font-bold tracking-tight tabular-nums ${priceText}`}
        >
          {formatarMoeda(servico.price)}
        </p>

        <span
          className="text-xs font-semibold inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-0.5 whitespace-nowrap"
          style={{ color: "var(--color-primary, #F59E0B)" }}
        >
          Agendar
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
};

const Servicos = ({
  slug,
  theme = "dark",
}: {
  slug: string;
  theme?: "dark" | "light";
}) => {
  const [listaServicos, setListaServicos] = useState<ServicoProps[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const isDark = theme === "dark";
  const sectionBg = isDark
    ? "bg-zinc-950 border-t border-zinc-900"
    : "bg-zinc-50 border-t border-zinc-200/80";
  const headingText = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-600";
  const emptyBox = isDark
    ? "bg-zinc-900/40 border-zinc-800 text-zinc-400"
    : "bg-white border-zinc-200 text-zinc-500";
  const skeletonCard = isDark
    ? "bg-zinc-900/50 border-zinc-800/80"
    : "bg-white border-zinc-200";

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(false);

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services`)
      .then((res) => {
        if (!res.ok) throw new Error("Falha ao carregar serviços");
        return res.json();
      })
      .then((data) => {
        if (ativo) {
          setListaServicos(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        console.error("Erro ao carregar serviços:", err);
        if (ativo) {
          setErro(true);
          setListaServicos([]);
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [slug]);

  return (
    <section id="servicos" className={`py-20 lg:py-24 px-6 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p
              className="text-xs sm:text-sm font-semibold tracking-wide mb-2"
              style={{ color: "var(--color-primary, #F59E0B)" }}
            >
              Catálogo de atendimentos
            </p>
            <h2
              className={`font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight ${headingText}`}
            >
              Serviços e valores
            </h2>
          </div>

          <p className={`text-sm max-w-md ${subText}`}>
            Selecione qualquer serviço abaixo para ver os horários livres e
            escolher seu barbeiro.
          </p>
        </div>

        {carregando ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-40 rounded-2xl border animate-pulse ${skeletonCard}`}
              />
            ))}
          </div>
        ) : erro ? (
          <div
            className={`rounded-2xl border px-6 py-10 text-center text-sm ${emptyBox}`}
          >
            Não foi possível carregar os serviços agora. Tente atualizar a
            página ou acesse direto a{" "}
            <Link
              href={`/${slug}/agendamento`}
              className="font-semibold underline underline-offset-4"
              style={{ color: "var(--color-primary, #F59E0B)" }}
            >
              página de agendamento
            </Link>
            .
          </div>
        ) : listaServicos.length === 0 ? (
          <div
            className={`rounded-2xl border px-6 py-10 text-center text-sm ${emptyBox}`}
          >
            Nenhum serviço disponível no momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {listaServicos.map((servico) => (
              <CardServico
                key={servico.id}
                servico={servico}
                slug={slug}
                theme={theme}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Servicos;