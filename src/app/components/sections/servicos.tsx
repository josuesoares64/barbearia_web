"use client";
import { useEffect, useState } from "react";

interface ServicoProps {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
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

  const cardBg     = isDark ? "bg-zinc-950 border-zinc-900" : "bg-zinc-50 border-zinc-200";
  const nameText   = isDark ? "text-white"   : "text-zinc-900";
  const descText   = isDark ? "text-zinc-500" : "text-zinc-500";
  const divider    = isDark ? "border-zinc-900" : "border-zinc-200";
  const labelText  = isDark ? "text-zinc-600" : "text-zinc-400";
  const durationText = isDark ? "text-zinc-300" : "text-zinc-700";
  const priceText  = isDark ? "text-white"   : "text-zinc-900";

  const precoFormatado = Number(servico.price).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  return (
    <a
      href={`/${slug}/agendamento`}
      className={`group relative block border p-8 transition-all duration-500 ${cardBg}`}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor =
          "color-mix(in srgb, var(--color-primary) 50%, transparent)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "")}
    >
      <div className="relative z-10">
        <span
          className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 block"
          style={{ color: "var(--color-primary)" }}
        >
          Serviço Profissional
        </span>

        <h3
          className={`text-2xl font-bold uppercase italic tracking-tighter mb-2 transition-colors group-hover:opacity-80 ${nameText}`}
        >
          {servico.name}
        </h3>

        <p className={`text-sm mb-6 leading-relaxed font-light ${descText}`}>
          Qualidade e precisão garantida para o seu estilo único.
        </p>
      </div>

      <div
        className={`flex justify-between items-end pt-6 border-t mt-4 relative z-10 ${divider}`}
      >
        <div>
          <p className={`text-[10px] uppercase font-bold tracking-widest mb-1 ${labelText}`}>
            Duração
          </p>
          <div className={`flex items-center gap-2 ${durationText}`}>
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
              style={{ color: "var(--color-primary)" }}
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span className="font-semibold text-sm">{servico.duration_minutes} min</span>
          </div>
        </div>

        <div className="text-right">
          <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${labelText}`}>
            Investimento
          </p>
          <p
            className={`text-3xl font-black tracking-tighter transition-colors group-hover:opacity-80 ${priceText}`}
          >
            {precoFormatado}
          </p>
        </div>
      </div>

      {/* Hover gradient */}
      <div
        className="absolute inset-0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "linear-gradient(to bottom right, color-mix(in srgb, var(--color-primary) 5%, transparent), transparent)",
        }}
      />
    </a>
  );
};

const Servicos = ({ slug, theme = "dark" }: { slug: string; theme?: "dark" | "light" }) => {
  const [listaServicos, setListaServicos] = useState<ServicoProps[]>([]);

  const isDark = theme === "dark";
  const sectionBg = isDark ? "bg-black" : "bg-white";
  const headingText = isDark ? "text-white" : "text-zinc-900";
  const emptyText = isDark ? "text-zinc-500" : "text-zinc-400";

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services`)
      .then((res) => res.json())
      .then((data) => setListaServicos(data))
      .catch((err) => console.error("Erro ao carregar serviços", err));
  }, [slug]);

  return (
    <section id="servicos" className={`py-24 px-6 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto flex flex-col items-center">

        <div className="flex flex-col items-center mb-16">
          <h2
            className={`text-4xl md:text-5xl font-black uppercase italic tracking-tighter text-center ${headingText}`}
          >
            Nossos Serviços
          </h2>
          <div
            className="w-16 h-1 mt-4"
            style={{ backgroundColor: "var(--color-primary)" }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {listaServicos.length > 0 ? (
            listaServicos.map((servico) => (
              <CardServico key={servico.id} servico={servico} slug={slug} theme={theme} />
            ))
          ) : (
            <p className={`text-center col-span-full ${emptyText}`}>
              Carregando serviços...
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Servicos;