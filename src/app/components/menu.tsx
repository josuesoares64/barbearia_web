"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

type MenuProps = {
  slug?: string;
  custom?: {
    primary_color?: string | null;
  } | null;
  shopName?: string;
};

export default function Menu({ slug, custom, shopName }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const primaryColor = custom?.primary_color || "#F59E0B";
  const getLink = (anchor: string) => (slug ? `/${slug}${anchor}` : anchor);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Bloqueia o scroll do body enquanto o drawer mobile estiver aberto
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const navLinks = [
    { name: "Sobre", href: "#sobre" },
    { name: "Serviços", href: "#servicos" },
    { name: "Localização", href: "#localizacao" },
    // Reative quando <PerguntasFrequentes /> voltar ao [slug]/page.tsx
    // { name: "Dúvidas", href: "#faq" },
  ];

  const displayLabel = shopName || slug?.replaceAll("-", " ") || "";

  const mobileDrawer = mounted
    ? createPortal(
        <div
          id="mobile-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className={`fixed inset-0 z-[110] md:hidden bg-zinc-950/95 backdrop-blur-xl flex flex-col items-center justify-center px-6 transition-all duration-300 ${
            open
              ? "opacity-100 visible pointer-events-auto"
              : "opacity-0 invisible pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <ul className="flex flex-col items-center gap-6 text-center">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={getLink(link.href)}
                  onClick={() => setOpen(false)}
                  className="block py-1 px-4 text-2xl font-semibold tracking-tight text-zinc-100 hover:opacity-80 transition-opacity"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          {slug && (
            <div className="mt-10 w-full max-w-xs flex flex-col gap-3">
              <Link
                href={`/${slug}/agendamento`}
                onClick={() => setOpen(false)}
                style={{ backgroundColor: primaryColor }}
                className="w-full py-3.5 px-5 rounded-xl text-center text-sm font-semibold text-zinc-950 hover:opacity-90 transition-opacity"
              >
                Agendar horário
              </Link>
              <Link
                href={`/${slug}/meus-agendamentos`}
                onClick={() => setOpen(false)}
                className="w-full py-3 px-5 rounded-xl text-center text-sm font-medium text-zinc-300 border border-zinc-800 hover:bg-zinc-900 hover:text-white transition-colors"
              >
                Meus agendamentos
              </Link>
            </div>
          )}

          {displayLabel && (
            <p className="absolute bottom-8 text-xs font-medium text-zinc-500 capitalize">
              {displayLabel}
            </p>
          )}
        </div>,
        document.body
      )
    : null;

  return (
    <nav aria-label="Navegação principal" className="flex items-center">
      {/* Botão hambúrguer mobile */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-menu-drawer"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        className="md:hidden flex flex-col justify-center items-end gap-1.5 w-9 h-9 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <span
          className={`h-[2px] bg-white rounded-full transition-all duration-300 ${
            open ? "w-6 rotate-45 translate-y-[7px]" : "w-6"
          }`}
        />
        <span
          style={{ backgroundColor: primaryColor }}
          className={`h-[2px] rounded-full transition-all duration-300 ${
            open ? "opacity-0 w-0" : "w-4"
          }`}
        />
        <span
          className={`h-[2px] bg-white rounded-full transition-all duration-300 ${
            open ? "w-6 -rotate-45 -translate-y-[7px]" : "w-5"
          }`}
        />
      </button>

      {/* Menu desktop */}
      <ul className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400">
        {navLinks.map((link) => (
          <li key={link.href}>
            <Link
              href={getLink(link.href)}
              className="hover:text-white transition-colors"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>

      {mobileDrawer}
    </nav>
  );
}