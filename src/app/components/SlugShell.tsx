"use client";

import { usePathname, useParams } from "next/navigation";
import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  Package,
  Scissors,
  Clock,
  Globe,
  LogOut,
  ExternalLink,
} from "lucide-react";

type Props = {
  children: React.ReactNode;
  shop: any;
  custom: any;
  hours: any[];
  user: any;
};

interface NavItem {
  href: string;
  label: string;
  mobileLabel: string;
  icon: React.ReactNode;
  mobileIcon: React.ReactNode;
  ownerOnly?: boolean;
}

export default function SlugShell({
  children,
  shop,
  custom,
  hours,
  user,
}: Props) {
  const pathname = usePathname();
  const params = useParams();
  const { user: authUser, logout } = useAuth();

  const slugParam = Array.isArray(params?.slug)
    ? params.slug[0]
    : (params?.slug ?? "");
  const slugAtual = shop?.slug || slugParam;

  const usuarioAtual = authUser || user;
  const isDashboard = pathname.includes("/dashboard");
  const isOwner = usuarioAtual?.role?.toLowerCase() === "dono";

  if (isDashboard) {
    const baseDashboard = `/${slugAtual}/dashboard`;

    const navItems: NavItem[] = [
      {
        href: baseDashboard,
        label: "Visão geral",
        mobileLabel: "Início",
        icon: <LayoutDashboard size={18} />,
        mobileIcon: <LayoutDashboard size={19} />,
      },
      {
        href: `${baseDashboard}/productForm`,
        label: "Produtos",
        mobileLabel: "Produtos",
        icon: <Package size={18} />,
        mobileIcon: <Package size={19} />,
        ownerOnly: true,
      },
      {
        href: `${baseDashboard}/gerencia-unidade`,
        label: "Gerenciar unidade",
        mobileLabel: "Unidade",
        icon: <Scissors size={18} />,
        mobileIcon: <Scissors size={19} />,
        ownerOnly: true,
      },
      {
        href: `${baseDashboard}/hoursManager`,
        label: "Horários de funcionamento",
        mobileLabel: "Horários",
        icon: <Clock size={18} />,
        mobileIcon: <Clock size={19} />,
        ownerOnly: true,
      },
      {
        href: `${baseDashboard}/pageManager`,
        label: "Página da unidade",
        mobileLabel: "Página",
        icon: <Globe size={18} />,
        mobileIcon: <Globe size={19} />,
        ownerOnly: true,
      },
    ];

    const itensVisiveis = navItems.filter((item) => !item.ownerOnly || isOwner);

    const rotaAtiva = (href: string) => {
      if (href === baseDashboard) {
        return pathname === baseDashboard || pathname === `${baseDashboard}/`;
      }
      return pathname.startsWith(href);
    };

    const nomeUnidade = shop?.name || slugAtual || "Painel";

    return (
      <div className="min-h-screen flex flex-col md:flex-row bg-zinc-950 text-zinc-100 antialiased">
        {/* Sidebar Desktop */}
        <aside className="w-64 bg-zinc-950 hidden md:flex flex-col sticky top-0 h-screen border-r border-zinc-800/80 shrink-0">
          <div className="px-5 py-5 border-b border-zinc-800/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center shrink-0">
              <Scissors size={18} className="text-zinc-950" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-100 truncate">
                {nomeUnidade}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {isOwner ? "Administração" : "Agenda do profissional"}
              </p>
            </div>
          </div>

          <nav
            aria-label="Navegação do painel"
            className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          >
            {itensVisiveis.map((item) => {
              const ativo = rotaAtiva(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    ativo
                      ? "bg-amber-500/12 text-amber-400 border border-amber-500/25"
                      : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent"
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-zinc-800/80">
            <Link
              href={`/${slugAtual}/agendamento`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors"
            >
              <span>Abrir link de agendamento</span>
              <ExternalLink size={14} className="shrink-0" />
            </Link>
          </div>
        </aside>

        {/* Área Principal */}
        <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
          {/* Topbar */}
          <header className="h-16 bg-zinc-950/90 backdrop-blur-sm border-b border-zinc-800/80 flex items-center px-4 sm:px-6 lg:px-8 justify-between gap-4 sticky top-0 z-20">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center shrink-0 md:hidden">
                <Scissors size={14} className="text-zinc-950" />
              </div>
              <span className="text-sm font-semibold text-zinc-100 truncate">
                {nomeUnidade}
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href={`/${slugAtual}/agendamento`}
                target="_blank"
                rel="noopener noreferrer"
                className="md:hidden text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg whitespace-nowrap"
              >
                Agendamento ↗
              </Link>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-rose-300 bg-zinc-900 hover:bg-rose-950/30 border border-zinc-800 hover:border-rose-900/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Sair</span>
                <LogOut size={14} />
              </button>
            </div>
          </header>

          <div className="flex-1">{children}</div>
        </div>

        {/* Navegação Inferior Mobile */}
        <nav
          aria-label="Menu rápido"
          className="md:hidden fixed bottom-0 left-0 right-0 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800/90 px-1 py-2 flex justify-around items-center z-30"
        >
          {itensVisiveis.map((item) => {
            const ativo = rotaAtiva(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-2 py-1 rounded-lg transition-colors min-w-0 ${
                  ativo
                    ? "text-amber-400"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {item.mobileIcon}
                <span className="text-[11px] font-medium whitespace-nowrap truncate max-w-[64px]">
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    );
  }

  const isPublicLight = custom?.theme === "light";

  return (
    <div
      className={`flex flex-col min-h-screen ${
        isPublicLight
          ? "bg-white text-zinc-900"
          : "bg-zinc-950 text-zinc-100"
      }`}
    >
      <Header shop={shop} custom={custom} />
      <div className="flex-grow">{children}</div>
      <Footer shop={shop} custom={custom} hours={hours} />
    </div>
  );
}