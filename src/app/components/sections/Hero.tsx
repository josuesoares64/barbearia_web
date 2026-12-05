"use client";

import { useState } from "react";
import Link from "next/link";

interface HeroProps {
  title?: string;
  subtitle?: string;
  slug: string;
  banner?: string;
  theme?: "dark" | "light";
}

const Hero = ({ title, subtitle, slug, banner, theme = "dark" }: HeroProps) => {
  const [bannerErro, setBannerErro] = useState(false);

  const isDark = theme === "dark";
  const temBannerVisivel = Boolean(banner) && !bannerErro;
  const fundoEscuro = temBannerVisivel || isDark;

  const sectionBg = temBannerVisivel
    ? "bg-zinc-950"
    : isDark
      ? "bg-zinc-950"
      : "bg-zinc-50";

  const overlayClass = temBannerVisivel
    ? "bg-gradient-to-r from-black/90 via-black/70 to-black/35"
    : isDark
      ? "bg-gradient-to-b from-zinc-950 via-zinc-950/95 to-zinc-900/80"
      : "bg-gradient-to-b from-zinc-50 via-white to-zinc-100/80";

  const titleColor = fundoEscuro ? "text-white" : "text-zinc-900";
  const subtitleColor = fundoEscuro ? "text-zinc-300" : "text-zinc-600";

  return (
    <section
      className={`relative ${sectionBg} mt-15 min-h-[540px] h-[calc(100svh-60px)] max-h-[860px] flex items-center overflow-hidden`}
    >
      {/* Imagem de capa */}
      {temBannerVisivel && banner && (
        <img
          src={banner}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBannerErro(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Camada de contraste para leitura */}
      <div className={`absolute inset-0 ${overlayClass}`} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 py-16">
        <div className="max-w-3xl text-center md:text-left mx-auto md:mx-0">
          <p
            className="text-xs sm:text-sm font-semibold tracking-wide mb-3"
            style={{ color: "var(--color-primary, #F59E0B)" }}
          >
            Agendamento online
          </p>

          <h1
            className={`font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-balance ${titleColor}`}
          >
            {title?.trim() || "Seu corte em dia, sem espera na cadeira"}
          </h1>

          <p
            className={`text-base sm:text-lg mt-5 max-w-xl mx-auto md:mx-0 leading-relaxed ${subtitleColor}`}
          >
            {subtitle?.trim() ||
              "Escolha o serviço, o profissional de sua preferência e garanta seu horário em menos de um minuto."}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3.5 justify-center md:justify-start">
            <Link
              href={`/${slug}/agendamento`}
              style={{ backgroundColor: "var(--color-primary, #F59E0B)" }}
              className="inline-flex items-center justify-center px-7 py-3.5 font-semibold text-sm text-zinc-950 rounded-xl transition-opacity duration-200 hover:opacity-90 active:scale-[0.98] whitespace-nowrap"
            >
              Agendar horário
            </Link>

            <Link
              href="#servicos"
              className={`inline-flex items-center justify-center px-7 py-3.5 font-semibold text-sm rounded-xl border transition-colors duration-200 whitespace-nowrap ${
                fundoEscuro
                  ? "text-zinc-100 border-white/25 bg-black/25 hover:bg-white hover:text-zinc-950 hover:border-white"
                  : "text-zinc-900 border-zinc-300 bg-white/80 hover:bg-zinc-900 hover:text-white hover:border-zinc-900"
              }`}
            >
              Ver serviços e valores
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;