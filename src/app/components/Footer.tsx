"use client";

import React from "react";
import Link from "next/link";
import { MdEmail } from "react-icons/md";
import {
  FaPhone,
  FaSquareInstagram,
  FaLocationDot,
  FaClock,
} from "react-icons/fa6";

type HourItem = {
  weekday?: number;
  day_of_week?: number;
  open_time?: string;
  close_time?: string;
};

type FooterProps = {
  shop?: {
    name?: string;
    slug?: string;
    email?: string;
    address?: string;
  } | null;
  custom?: {
    primary_color?: string | null;
    whatsapp_url?: string | null;
    email_contato?: string | null;
    instagram_url?: string | null;
  } | null;
  hours?: HourItem[];
};

const WEEK_DAYS_MAP: Record<number, string> = {
  0: "Domingo",
  1: "Segunda",
  2: "Terça",
  3: "Quarta",
  4: "Quinta",
  5: "Sexta",
  6: "Sábado",
};

const COMMERCIAL_ORDER = [1, 2, 3, 4, 5, 6, 0];

function formatWhatsappHref(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}`;
}

function formatInstagramHref(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://instagram.com/${trimmed.replace(/^@+/, "").replace(/^\/+/, "")}`;
}

export default function Footer({ shop, custom, hours = [] }: FooterProps) {
  const primaryColor = custom?.primary_color || "#F59E0B";
  const shopName = shop?.name || "Nosso Espaço";
  const slug = shop?.slug;

  const whatsapp = custom?.whatsapp_url?.trim() || "";
  const whatsappHref = formatWhatsappHref(whatsapp);
  const email = custom?.email_contato?.trim() || shop?.email?.trim() || "";
  const instagramHref = custom?.instagram_url
    ? formatInstagramHref(custom.instagram_url)
    : "";
  const address = shop?.address?.trim() || "";
  const mapsHref = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : "";

  const currentYear = new Date().getFullYear();

  const groupedHours = (hours || []).reduce<Record<number, string[]>>(
    (acc, curr) => {
      const day = curr.weekday ?? curr.day_of_week;
      if (day === undefined || day === null || !curr.open_time || !curr.close_time) {
        return acc;
      }
      if (!acc[day]) acc[day] = [];
      acc[day].push(
        `${curr.open_time.slice(0, 5)} – ${curr.close_time.slice(0, 5)}`
      );
      return acc;
    },
    {}
  );

  const orderedDays = COMMERCIAL_ORDER.filter((day) => groupedHours[day]?.length);

  return (
    <footer
      id="contato"
      className="w-full bg-zinc-950 text-zinc-100 border-t border-zinc-900"
    >
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {/* 1. Identidade */}
        <div className="flex flex-col items-start space-y-3">
          <h2 className="text-lg font-bold tracking-tight text-white">
            {shopName}
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Agendamento online com confirmação rápida e sem complicação.
          </p>
          {slug && (
            <Link
              href={`/${slug}/meus-agendamentos`}
              className="text-xs font-medium text-zinc-400 hover:text-white underline underline-offset-4 transition-colors pt-1"
            >
              Consultar meus agendamentos
            </Link>
          )}
        </div>

        {/* 2. Contato */}
        <div className="space-y-3">
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: primaryColor }}
          >
            Contato
          </h3>

          {!email && !whatsappHref && !instagramHref ? (
            <p className="text-xs text-zinc-500">Canais de contato não informados.</p>
          ) : (
            <div className="space-y-2.5">
              {email && (
                <a
                  className="flex items-center gap-2.5 text-zinc-400 hover:text-white transition-colors text-xs break-all"
                  href={`mailto:${email}`}
                >
                  <MdEmail
                    className="text-sm shrink-0"
                    style={{ color: primaryColor }}
                  />
                  <span>{email}</span>
                </a>
              )}

              {whatsappHref && (
                <a
                  className="flex items-center gap-2.5 text-zinc-400 hover:text-white transition-colors text-xs tabular-nums"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaPhone
                    className="text-xs shrink-0"
                    style={{ color: primaryColor }}
                  />
                  <span>{whatsapp}</span>
                </a>
              )}

              {instagramHref && (
                <a
                  className="flex items-center gap-2.5 text-zinc-400 hover:text-white transition-colors text-xs"
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaSquareInstagram
                    className="text-sm shrink-0"
                    style={{ color: primaryColor }}
                  />
                  <span>Instagram</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* 3. Localização */}
        <div className="space-y-3">
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: primaryColor }}
          >
            Localização
          </h3>
          {address ? (
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-zinc-400 hover:text-white transition-colors text-xs leading-relaxed"
            >
              <FaLocationDot
                className="shrink-0 text-sm mt-0.5"
                style={{ color: primaryColor }}
              />
              <span>{address}</span>
            </a>
          ) : (
            <p className="text-xs text-zinc-500">Endereço não informado.</p>
          )}
        </div>

        {/* 4. Horários */}
        <div className="space-y-3">
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2"
            style={{ color: primaryColor }}
          >
            <FaClock className="text-xs" />
            <span>Horários</span>
          </h3>
          {orderedDays.length === 0 ? (
            <p className="text-xs text-zinc-500">Horários não informados.</p>
          ) : (
            <div className="text-xs space-y-1.5 tabular-nums">
              {orderedDays.map((dayIndex) => (
                <p key={dayIndex} className="text-zinc-400 flex justify-between gap-3">
                  <span className="font-medium text-zinc-200">
                    {WEEK_DAYS_MAP[dayIndex]}
                  </span>
                  <span className="text-right">
                    {groupedHours[dayIndex].join(" / ")}
                  </span>
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-full border-t border-zinc-900">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <p>
            © {currentYear} {shopName}
          </p>
          <a
            href="https://josuesoaresdev.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-300 transition-colors"
          >
            Desenvolvido por Josué Soares
          </a>
        </div>
      </div>
    </footer>
  );
}