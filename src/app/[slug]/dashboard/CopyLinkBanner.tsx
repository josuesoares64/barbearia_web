"use client";

import { useState, useEffect } from "react";

export function CopyLinkBanner({ slug }: { slug: string }) {
  const [copiado, setCopiado] = useState(false);
  const [originFallback, setOriginFallback] = useState("");

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_APP_URL && typeof window !== "undefined") {
      setOriginFallback(window.location.origin);
    }
  }, []);

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || originFallback).replace(
    /\/$/,
    "",
  );
  const link = baseUrl
    ? `${baseUrl}/${slug}/agendamento`
    : `/${slug}/agendamento`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback caso o navegador restrinja clipboard fora de HTTPS
      const textarea = document.createElement("textarea");
      textarea.value = link;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Agende seu horário comigo pelo link: ${link}`,
  )}`;

  return (
    <section
      aria-label="Link público de agendamento"
      className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-amber-400 mb-1">
          Seu link de agendamento para clientes
        </p>
        <p className="text-zinc-200 text-xs sm:text-sm font-mono truncate">
          {link}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
        >
          Enviar no WhatsApp
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className={`text-xs font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
            copiado
              ? "bg-emerald-500 text-zinc-950"
              : "bg-amber-500 hover:bg-amber-400 text-zinc-950"
          }`}
        >
          {copiado ? "Link copiado ✓" : "Copiar link"}
        </button>
      </div>
    </section>
  );
}