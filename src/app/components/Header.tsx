"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Menu from "./menu";

function getContrastText(hex?: string | null): "#09090b" | "#ffffff" {
  if (!hex) return "#09090b";
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#09090b";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#09090b";
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#09090b" : "#ffffff";
}

const Header = ({ shop, custom }: { shop?: any; custom?: any }) => {
  const params = useParams();
  const pathname = usePathname();
  const { logout } = useAuth();
  const [logoErro, setLogoErro] = useState(false);

  const slug = Array.isArray(params?.slug)
    ? params.slug[0]
    : (params?.slug ?? shop?.slug ?? "");

  const isDashboard = pathname?.includes("/dashboard") ?? false;
  const isAgendamento = pathname?.includes("/agendamento") ?? false;

  // Dashboard permanece escuro mesmo quando o site público usa tema claro
  const isLight = !isDashboard && custom?.theme === "light";
  const primaryColor = custom?.primary_color || "#F59E0B";
  const ctaTextColor = getContrastText(primaryColor);
  const displayName = shop?.name || slug || "Unidade";

  return (
    <header
      className={`fixed top-0 left-0 w-full h-16 backdrop-blur-md flex items-center justify-between gap-4 px-4 sm:px-8 z-[100] border-b transition-colors ${
        isLight
          ? "bg-white/95 text-zinc-900 border-zinc-200"
          : "bg-zinc-950/95 text-zinc-100 border-zinc-800/80"
      }`}
    >
      {/* Marca */}
      <Link
        href={slug ? `/${slug}` : "/"}
        className="flex items-center gap-3 min-w-0 flex-1 group"
      >
        {custom?.logo_url && !logoErro && (
          <img
            src={custom.logo_url}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setLogoErro(true)}
            className={`h-9 w-9 rounded-full object-cover border shrink-0 ${
              isLight ? "border-zinc-200" : "border-zinc-800"
            }`}
          />
        )}
        <span className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold tracking-tight truncate group-hover:opacity-80 transition-opacity">
          {displayName}
        </span>
      </Link>

      {/* Ações */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {!isDashboard ? (
          slug &&
          (isAgendamento ? (
            <Link
              href={`/${slug}/meus-agendamentos`}
              className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                isLight
                  ? "border-zinc-300 text-zinc-800 hover:bg-zinc-100"
                  : "border-zinc-800 text-zinc-200 hover:bg-zinc-900"
              }`}
            >
              Meus horários
            </Link>
          ) : (
            <Link
              href={`/${slug}/agendamento`}
              className="whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: primaryColor,
                color: ctaTextColor,
              }}
            >
              Agendar
            </Link>
          ))
        ) : (
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 border border-rose-500/30 hover:bg-rose-950/30 transition-colors whitespace-nowrap"
          >
            <span>Sair</span>
            <LogOut size={14} />
          </button>
        )}

        {!isDashboard && (
          <Menu slug={slug} custom={custom} shopName={displayName} />
        )}
      </div>
    </header>
  );
};

export default Header;