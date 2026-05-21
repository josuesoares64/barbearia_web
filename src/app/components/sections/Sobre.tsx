"use client";
import Image from "next/image";

interface SobreProps {
  text?: string;
  shopName: string;
  aboutImage?: string;
  theme?: "dark" | "light";
}

const Sobre = ({ text, shopName, aboutImage, theme = "dark" }: SobreProps) => {
  const isDark = theme === "dark";

  const sectionBg  = isDark ? "bg-black text-white"       : "bg-white text-zinc-900";
  const heading    = isDark ? "text-white"                 : "text-zinc-900";
  const body       = isDark ? "text-zinc-400"              : "text-zinc-600";
  const nameSpan   = isDark ? "text-white font-bold"       : "text-zinc-900 font-bold";
  const divider    = isDark ? "border-zinc-900"            : "border-zinc-200";
  const footerText = isDark ? "text-zinc-600"              : "text-zinc-400";

  return (
    <section id="sobre" className={`px-6 py-20 overflow-hidden ${sectionBg}`}>
      <div className="max-w-6xl mx-auto">

        <div className="flex flex-col items-center mb-12 md:mb-16">
          <h2 className={`font-black text-3xl md:text-4xl uppercase tracking-[0.3em] ${heading}`}>
            Sobre
          </h2>
          <div className="w-12 h-1 mt-2" style={{ backgroundColor: "var(--color-primary)" }} />
        </div>

        <div className="flex flex-col md:flex-row items-center gap-10 lg:gap-16">

          <div className="w-full md:w-1/2 relative group">
            <div
              className="absolute -inset-2 rounded-lg translate-x-4 translate-y-4 hidden md:block group-hover:translate-x-2 group-hover:translate-y-2 transition-transform duration-500"
              style={{ border: "1px solid color-mix(in srgb, var(--color-primary) 20%, transparent)" }}
            />
            <div className="relative overflow-hidden rounded-lg">
              {aboutImage ? (
                <img
                  src={aboutImage}
                  alt={`Sobre a ${shopName}`}
                  className="w-full h-auto object-cover grayscale hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                />
              ) : (
                <Image
                  src="/ilustrativa-sobre.jpg"
                  alt={`Sobre a ${shopName}`}
                  width={800}
                  height={500}
                  className="w-full h-auto object-cover grayscale hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                />
              )}
            </div>
          </div>

          <div className="w-full md:w-1/2 space-y-6 text-left">
            <h3
              className="font-black uppercase text-xs tracking-[0.2em]"
              style={{ color: "var(--color-primary)" }}
            >
              Nossa História
            </h3>

            <div className={`text-sm md:text-base lg:text-lg leading-relaxed ${body}`}>
              {text ? (
                <p className="whitespace-pre-line italic font-light">{text}</p>
              ) : (
                <div className="space-y-4">
                  <p>
                    Na <span className={nameSpan}>{shopName}</span>, unimos tradição e
                    modernidade para oferecer uma experiência completa em cuidados pessoais.
                  </p>
                  <p>
                    Nosso compromisso é entregar mais que um atendimento: queremos que cada
                    cliente se sinta confiante, valorizado e bem recebido.
                  </p>
                  <p>
                    Trabalhamos com técnicas atualizadas, produtos de qualidade e um
                    atendimento que coloca{" "}
                    <span className="font-bold" style={{ color: "var(--color-primary)" }}>
                      você em primeiro lugar
                    </span>
                    .
                  </p>
                </div>
              )}
            </div>

            <div className={`pt-6 border-t ${divider}`}>
              <p className={`text-[10px] uppercase font-black tracking-widest ${footerText}`}>
                Compromisso com a sua melhor versão
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Sobre;