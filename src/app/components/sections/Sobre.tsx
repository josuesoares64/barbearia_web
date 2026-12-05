"use client";

import { useState } from "react";
import Image from "next/image";

interface SobreProps {
  text?: string;
  shopName: string;
  aboutImage?: string;
  theme?: "dark" | "light";
}

const Sobre = ({ text, shopName, aboutImage, theme = "dark" }: SobreProps) => {
  const [erroImagemExterna, setErroImagemExterna] = useState(false);
  const [erroFallback, setErroFallback] = useState(false);

  const isDark = theme === "dark";

  const sectionBg = isDark
    ? "bg-zinc-950 text-zinc-100 border-t border-zinc-900"
    : "bg-white text-zinc-900 border-t border-zinc-100";
  const heading = isDark ? "text-zinc-100" : "text-zinc-900";
  const body = isDark ? "text-zinc-300" : "text-zinc-600";
  const nameSpan = isDark
    ? "text-zinc-100 font-semibold"
    : "text-zinc-900 font-semibold";
  const divider = isDark ? "border-zinc-800/80" : "border-zinc-200";
  const metaText = isDark ? "text-zinc-400" : "text-zinc-500";
  const frameBorder = isDark ? "border-zinc-800" : "border-zinc-200";

  const mostrarImagemExterna = Boolean(aboutImage) && !erroImagemExterna;

  return (
    <section id="sobre" className={`px-6 py-20 lg:py-24 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Foto da barbearia */}
        <div className="md:col-span-6">
          <div
            className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl border ${frameBorder} ${
              isDark ? "bg-zinc-900" : "bg-zinc-100"
            }`}
          >
            {mostrarImagemExterna && aboutImage ? (
              <img
                src={aboutImage}
                alt={`Espaço interno da ${shopName}`}
                referrerPolicy="no-referrer"
                onError={() => setErroImagemExterna(true)}
                className="w-full h-full object-cover"
              />
            ) : !erroFallback ? (
              <Image
                src="/ilustrativa-sobre.jpg"
                alt={`Espaço interno da ${shopName}`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                onError={() => setErroFallback(true)}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <span
                  className="text-sm font-semibold"
                  style={{ color: "var(--color-primary, #F59E0B)" }}
                >
                  {shopName}
                </span>
                <span className={`text-xs mt-1 ${metaText}`}>
                  Atendimento com hora marcada
                </span>
              </div>
            )}
          </div>
        </div>

        {/* História e proposta */}
        <div className="md:col-span-6 space-y-5 text-left">
          <div>
            <p
              className="text-xs sm:text-sm font-semibold tracking-wide mb-2"
              style={{ color: "var(--color-primary, #F59E0B)" }}
            >
              Nossa casa
            </p>
            <h2
              className={`font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-balance ${heading}`}
            >
              Conheça a {shopName}
            </h2>
          </div>

          <div className={`text-base leading-relaxed ${body}`}>
            {text?.trim() ? (
              <p className="whitespace-pre-line">{text.trim()}</p>
            ) : (
              <div className="space-y-4">
                <p>
                  Na <span className={nameSpan}>{shopName}</span>, cada horário
                  é pensado para você sentar na cadeira sem pressa, conversar
                  com o barbeiro e sair com o corte exatamente como pediu.
                </p>
                <p>
                  Trabalhamos com agendamento online para evitar filas longas e
                  respeitar o seu tempo — seja para um corte no dia a dia,
                  barba alinhada ou acabamento antes de um compromisso
                  importante.
                </p>
              </div>
            )}
          </div>

          <div
            className={`pt-5 border-t ${divider} flex flex-wrap items-center gap-x-4 gap-y-2 text-xs ${metaText}`}
          >
            <span>Atendimento com hora marcada</span>
            <span aria-hidden="true">·</span>
            <span>Escolha o profissional de sua preferência</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Sobre;