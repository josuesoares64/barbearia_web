"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

// ─── Tipos ───────────────────────────────────────────────────────────────────

type Plano = "trial" | "starter" | "pro" | "premium";

interface Owner {
  id: number;
  username: string;
  email: string;
}

interface Barbershop {
  id: number;
  name: string;
  slug: string;
  segment: string;
  plan: Plano;
  plan_expires_at: string | null;
  createdAt: string;
  users?: Owner[];
}

interface Estatisticas {
  total: number;
  porPlano: Record<Plano, number>;
  expirados: number;
  vencendoEmBreve: number;
}

interface ListaResponse {
  total: number;
  pagina: number;
  totalPaginas: number;
  barbershops: Barbershop[];
}

type StatusAssinatura = "ativo" | "expirado" | "vencendo" | "trial";

// ─── Configuração e Helpers ──────────────────────────────────────────────────

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

const PLANOS_ORDEM: Plano[] = ["trial", "starter", "pro", "premium"];

const PLANO_META: Record<
  Plano,
  { label: string; textClass: string; dotClass: string; barClass: string }
> = {
  trial: {
    label: "Trial",
    textClass: "text-zinc-300",
    dotClass: "bg-zinc-500",
    barClass: "bg-zinc-600",
  },
  starter: {
    label: "Starter",
    textClass: "text-amber-400",
    dotClass: "bg-amber-400",
    barClass: "bg-amber-500",
  },
  pro: {
    label: "Pro",
    textClass: "text-sky-400",
    dotClass: "bg-sky-400",
    barClass: "bg-sky-500",
  },
  premium: {
    label: "Premium",
    textClass: "text-violet-400",
    dotClass: "bg-violet-400",
    barClass: "bg-violet-500",
  },
};

const STATUS_META: Record<
  StatusAssinatura,
  { label: string; classes: string }
> = {
  ativo: {
    label: "Ativo",
    classes: "text-emerald-400",
  },
  trial: {
    label: "Em teste",
    classes: "text-zinc-400",
  },
  vencendo: {
    label: "Vence em breve",
    classes: "text-amber-400",
  },
  expirado: {
    label: "Expirado",
    classes: "text-rose-400",
  },
};

function formatarData(data: string | null): string {
  if (!data) return "—";
  const parsed = new Date(data);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("pt-BR");
}

function extrairDataInput(data: string | null): string {
  if (!data) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(data)) {
    return data.slice(0, 10);
  }
  const parsed = new Date(data);
  if (Number.isNaN(parsed.getTime())) return "";
  const ano = parsed.getFullYear();
  const mes = String(parsed.getMonth() + 1).padStart(2, "0");
  const dia = String(parsed.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function calcularDataFutura(dias: number): string {
  const base = new Date();
  base.setDate(base.getDate() + dias);
  const ano = base.getFullYear();
  const mes = String(base.getMonth() + 1).padStart(2, "0");
  const dia = String(base.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function calcularStatus(b: Barbershop): StatusAssinatura {
  if (b.plan === "trial") return "trial";
  if (!b.plan_expires_at) return "ativo";
  const exp = new Date(b.plan_expires_at);
  const hoje = new Date();
  const diff = (exp.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24);
  if (diff < 0) return "expirado";
  if (diff <= 7) return "vencendo";
  return "ativo";
}

// ─── Componentes Auxiliares ──────────────────────────────────────────────────

function MetricCard({
  label,
  valor,
  detalhe,
  destaque = "default",
}: {
  label: string;
  valor: number;
  detalhe: string;
  destaque?: "default" | "success" | "warning" | "danger";
}) {
  const corValor = {
    default: "text-zinc-100",
    success: "text-emerald-400",
    warning: "text-amber-400",
    danger: "text-rose-400",
  }[destaque];

  return (
    <div className="bg-zinc-900/70 border border-zinc-800/90 rounded-xl px-5 py-4 flex flex-col justify-between gap-2">
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      <div className="flex items-baseline justify-between gap-3">
        <span
          className={`text-3xl font-semibold tracking-tight tabular-nums ${corValor}`}
        >
          {valor}
        </span>
        <span className="text-xs text-zinc-500 text-right">{detalhe}</span>
      </div>
    </div>
  );
}

function DistribuicaoPlanos({
  stats,
  filtroAtivo,
  onSelecionarPlano,
}: {
  stats: Estatisticas;
  filtroAtivo: string;
  onSelecionarPlano: (plano: string) => void;
}) {
  const total = Math.max(stats.total, 1);

  return (
    <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 sm:px-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-400">
          Distribuição por plano
        </span>
        <span className="text-xs text-zinc-500">
          Clique em um plano para filtrar a lista
        </span>
      </div>

      {/* Barra proporcional */}
      <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden flex gap-0.5">
        {PLANOS_ORDEM.map((p) => {
          const qtd = stats.porPlano?.[p] ?? 0;
          if (qtd === 0) return null;
          const pct = (qtd / total) * 100;
          return (
            <div
              key={p}
              style={{ width: `${pct}%` }}
              className={`${PLANO_META[p].barClass} transition-all duration-300`}
              title={`${PLANO_META[p].label}: ${qtd}`}
            />
          );
        })}
      </div>

      {/* Contadores clicáveis */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {PLANOS_ORDEM.map((p) => {
          const qtd = stats.porPlano?.[p] ?? 0;
          const ativo = filtroAtivo === p;
          const meta = PLANO_META[p];
          return (
            <button
              key={p}
              type="button"
              onClick={() => onSelecionarPlano(ativo ? "" : p)}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors ${
                ativo
                  ? "bg-zinc-800 border-amber-500/60 text-zinc-100"
                  : "bg-zinc-950/40 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                {meta.label}
              </span>
              <span className="text-sm font-semibold tabular-nums text-zinc-200">
                {qtd}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Modal de Edição de Plano ────────────────────────────────────────────────

function ModalEditarPlano({
  barbershop,
  token,
  onFechar,
  onSalvo,
}: {
  barbershop: Barbershop;
  token: string;
  onFechar: () => void;
  onSalvo: () => void;
}) {
  const [plano, setPlano] = useState<Plano>(barbershop.plan);
  const [expires, setExpires] = useState(
    extrairDataInput(barbershop.plan_expires_at),
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const aoPressionarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !salvando) {
        onFechar();
      }
    };
    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [onFechar, salvando]);

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      const res = await fetch(
        `${API}/admin/barbershops/${barbershop.id}/plano`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            plano,
            plan_expires_at:
              plano === "trial" ? undefined : expires || undefined,
          }),
        },
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.mensagem ?? "Não foi possível atualizar o plano.");
      }
      onSalvo();
    } catch (err: unknown) {
      const mensagem =
        err instanceof Error
          ? err.message
          : "Erro inesperado ao salvar alterações.";
      setErro(mensagem);
    } finally {
      setSalvando(false);
    }
  };

  const dono = barbershop.users?.[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-editar-plano-titulo"
      onClick={() => {
        if (!salvando) onFechar();
      }}
    >
      <div
        className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="modal-editar-plano-titulo"
              className="text-lg font-semibold text-zinc-100"
            >
              Gerenciar assinatura
            </h2>
            <p className="text-sm text-zinc-400 mt-0.5">{barbershop.name}</p>
            {dono && (
              <p className="text-xs text-zinc-500 mt-1">
                Responsável: {dono.username} · {dono.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onFechar}
            disabled={salvando}
            aria-label="Fechar janela"
            className="text-zinc-500 hover:text-zinc-200 p-1 rounded-lg transition-colors"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={salvar} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="select-plano"
              className="text-xs font-medium text-zinc-400 mb-1.5 block"
            >
              Plano contratado
            </label>
            <select
              id="select-plano"
              value={plano}
              onChange={(e) => setPlano(e.target.value as Plano)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            >
              {PLANOS_ORDEM.map((p) => (
                <option key={p} value={p}>
                  {PLANO_META[p].label}
                </option>
              ))}
            </select>
          </div>

          {plano !== "trial" && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="input-validade"
                  className="text-xs font-medium text-zinc-400"
                >
                  Data de validade
                </label>
                <div className="flex items-center gap-1.5">
                  {[
                    { label: "+30d", dias: 30 },
                    { label: "+90d", dias: 90 },
                    { label: "+1 ano", dias: 365 },
                  ].map((atalho) => (
                    <button
                      key={atalho.label}
                      type="button"
                      onClick={() => setExpires(calcularDataFutura(atalho.dias))}
                      className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    >
                      {atalho.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="input-validade"
                type="date"
                value={expires}
                onChange={(e) => setExpires(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 tabular-nums"
              />
              <p className="text-xs text-zinc-500 mt-1.5">
                Se deixar em branco, a validade será renovada automaticamente
                por 30 dias a partir de hoje.
              </p>
            </div>
          )}

          {erro && (
            <p
              role="alert"
              className="text-sm text-rose-300 bg-rose-950/50 border border-rose-900/80 rounded-xl px-3.5 py-2.5"
            >
              {erro}
            </p>
          )}

          <div className="flex gap-3 mt-2 justify-end pt-3 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onFechar}
              disabled={salvando}
              className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-5 py-2 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-xl transition-colors disabled:opacity-50"
            >
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Skeleton de Carregamento Inicial ────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="border-b border-zinc-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="h-8 w-36 bg-zinc-900 rounded-lg animate-pulse" />
          <div className="h-8 w-24 bg-zinc-900 rounded-lg animate-pulse" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 bg-zinc-900/60 border border-zinc-800/80 rounded-xl animate-pulse"
            />
          ))}
        </div>
        <div className="h-24 bg-zinc-900/60 border border-zinc-800/80 rounded-xl animate-pulse" />
        <div className="h-96 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
      </div>
    </div>
  );
}

// ─── Página Principal ────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const router = useRouter();

  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<Estatisticas | null>(null);
  const [lista, setLista] = useState<ListaResponse | null>(null);

  const [carregandoInicial, setCarregandoInicial] = useState(true);
  const [atualizandoLista, setAtualizandoLista] = useState(false);
  const [erroConexao, setErroConexao] = useState("");

  const [buscaDigitada, setBuscaDigitada] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");
  const [filtroPlano, setFiltroPlano] = useState<string>("");
  const [pagina, setPagina] = useState(1);

  const [editando, setEditando] = useState<Barbershop | null>(null);
  const [emailCopiadoId, setEmailCopiadoId] = useState<number | null>(null);

  // Lê token no cliente após montagem
  useEffect(() => {
    const t = localStorage.getItem("adminToken");
    if (!t) {
      router.push("/admin/login");
      return;
    }
    setToken(t);
  }, [router]);

  // Debounce da busca para não disparar requisições a cada tecla nem perder foco
  useEffect(() => {
    const timer = setTimeout(() => {
      setBuscaAplicada(buscaDigitada.trim());
      setPagina(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [buscaDigitada]);

  const tratarNaoAutorizado = useCallback(
    (status: number) => {
      if (status === 401 || status === 403) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return true;
      }
      return false;
    },
    [router],
  );

  const carregarEstatisticas = useCallback(
    async (tk: string) => {
      const res = await fetch(`${API}/admin/barbershops/estatisticas`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tk}`,
        },
      });
      if (tratarNaoAutorizado(res.status)) return;
      if (!res.ok) throw new Error("Falha ao carregar resumo.");
      const data: Estatisticas = await res.json();
      setStats(data);
    },
    [tratarNaoAutorizado],
  );

  const carregarLista = useCallback(
    async (tk: string) => {
      const params = new URLSearchParams();
      if (buscaAplicada) params.set("busca", buscaAplicada);
      if (filtroPlano) params.set("plano", filtroPlano);
      params.set("pagina", String(pagina));

      const res = await fetch(`${API}/admin/barbershops?${params}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tk}`,
        },
      });
      if (tratarNaoAutorizado(res.status)) return;
      if (!res.ok) throw new Error("Falha ao carregar lista de barbearias.");
      const data: ListaResponse = await res.json();
      setLista(data);
    },
    [buscaAplicada, filtroPlano, pagina, tratarNaoAutorizado],
  );

  // Carregamento inicial (stats + lista juntos apenas 1 vez quando o token entra)
  useEffect(() => {
    if (!token) return;
    let ativo = true;

    setCarregandoInicial(true);
    setErroConexao("");

    Promise.all([carregarEstatisticas(token), carregarLista(token)])
      .catch(() => {
        if (ativo) {
          setErroConexao(
            "Não foi possível carregar os dados agora. Verifique a conexão com o servidor.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregandoInicial(false);
      });

    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Atualizações de busca, filtro e paginação só recarregam a lista
  useEffect(() => {
    if (!token || carregandoInicial) return;
    let ativo = true;

    setAtualizandoLista(true);
    setErroConexao("");

    carregarLista(token)
      .catch(() => {
        if (ativo) {
          setErroConexao("Erro ao atualizar a lista de unidades.");
        }
      })
      .finally(() => {
        if (ativo) setAtualizandoLista(false);
      });

    return () => {
      ativo = false;
    };
  }, [token, carregandoInicial, carregarLista]);

  const recarregarTudo = async () => {
    if (!token) return;
    setAtualizandoLista(true);
    setErroConexao("");
    try {
      await Promise.all([carregarEstatisticas(token), carregarLista(token)]);
    } catch {
      setErroConexao("Não foi possível atualizar os dados.");
    } finally {
      setAtualizandoLista(false);
    }
  };

  const aoSalvarPlano = () => {
    setEditando(null);
    recarregarTudo();
  };

  const copiarEmail = async (id: number, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopiadoId(id);
      setTimeout(() => {
        setEmailCopiadoId((atual) => (atual === id ? null : atual));
      }, 1800);
    } catch {
      // Fallback silencioso caso o navegador bloqueie área de transferência
    }
  };

  const limparFiltros = () => {
    setBuscaDigitada("");
    setBuscaAplicada("");
    setFiltroPlano("");
    setPagina(1);
  };

  const sair = () => {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  };

  if (carregandoInicial || !token) {
    return <DashboardSkeleton />;
  }

  const assinantesPagos = stats
    ? (stats.porPlano?.starter ?? 0) +
      (stats.porPlano?.pro ?? 0) +
      (stats.porPlano?.premium ?? 0)
    : 0;

  const temFiltroAtivo = Boolean(buscaAplicada || filtroPlano);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Cabeçalho */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center shrink-0">
              <span className="text-zinc-950 font-bold text-sm">V</span>
            </div>
            <div className="flex items-baseline gap-2.5 truncate">
              <span className="font-semibold text-zinc-100 tracking-tight">
                Vynce
              </span>
              <span className="text-zinc-600 hidden sm:inline">/</span>
              <span className="text-sm text-zinc-400 hidden sm:inline truncate">
                Gestão de assinaturas
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={recarregarTudo}
              disabled={atualizandoLista}
              className="text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {atualizandoLista ? "Atualizando..." : "Atualizar"}
            </button>
            <button
              type="button"
              onClick={sair}
              className="text-xs font-medium text-zinc-400 hover:text-zinc-100 px-3.5 py-2 border border-zinc-800/80 hover:border-zinc-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Aviso de erro de rede */}
        {erroConexao && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 bg-rose-950/40 border border-rose-900/70 rounded-xl px-4 py-3 text-sm text-rose-200"
          >
            <span>{erroConexao}</span>
            <button
              type="button"
              onClick={recarregarTudo}
              className="text-xs font-semibold text-rose-100 underline underline-offset-4 hover:text-white"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Resumo Executivo */}
        {stats && (
          <section aria-label="Resumo da plataforma" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">
                  Unidades e assinaturas
                </h1>
                <p className="text-sm text-zinc-400 mt-0.5">
                  Acompanhe renovações, períodos de teste e planos ativos em
                  toda a base.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="Total de unidades"
                valor={stats.total}
                detalhe="cadastradas"
              />
              <MetricCard
                label="Planos pagos"
                valor={assinantesPagos}
                detalhe="Starter, Pro e Premium"
                destaque="success"
              />
              <MetricCard
                label="Vencem em 7 dias"
                valor={stats.vencendoEmBreve}
                detalhe="atenção comercial"
                destaque={stats.vencendoEmBreve > 0 ? "warning" : "default"}
              />
              <MetricCard
                label="Planos expirados"
                valor={stats.expirados}
                detalhe="aguardando renovação"
                destaque={stats.expirados > 0 ? "danger" : "default"}
              />
            </div>

            <DistribuicaoPlanos
              stats={stats}
              filtroAtivo={filtroPlano}
              onSelecionarPlano={(p) => {
                setFiltroPlano(p);
                setPagina(1);
              }}
            />
          </section>
        )}

        {/* Barra de Busca e Filtros */}
        <section
          aria-label="Filtros de busca"
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="relative flex-1">
            <svg
              className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              placeholder="Buscar por nome da barbearia..."
              value={buscaDigitada}
              onChange={(e) => setBuscaDigitada(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
          </div>

          <select
            aria-label="Filtrar por plano"
            value={filtroPlano}
            onChange={(e) => {
              setFiltroPlano(e.target.value);
              setPagina(1);
            }}
            className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
          >
            <option value="">Todos os planos</option>
            {PLANOS_ORDEM.map((p) => (
              <option key={p} value={p}>
                {PLANO_META[p].label}
              </option>
            ))}
          </select>

          {temFiltroAtivo && (
            <button
              type="button"
              onClick={limparFiltros}
              className="text-xs font-medium text-zinc-400 hover:text-zinc-100 px-3.5 py-2.5 border border-zinc-800 rounded-xl transition-colors whitespace-nowrap"
            >
              Limpar filtros
            </button>
          )}
        </section>

        {/* Tabela de Unidades */}
        <section aria-label="Lista de barbearias">
          <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[760px]">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/90">
                    <th className="text-left text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Unidade
                    </th>
                    <th className="text-left text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Responsável
                    </th>
                    <th className="text-left text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Segmento
                    </th>
                    <th className="text-left text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Plano
                    </th>
                    <th className="text-left text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Validade
                    </th>
                    <th className="text-left text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Situação
                    </th>
                    <th className="text-right text-xs text-zinc-400 px-5 py-3.5 font-medium">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y divide-zinc-800/60 transition-opacity duration-150 ${
                    atualizandoLista ? "opacity-55" : "opacity-100"
                  }`}
                >
                  {lista?.barbershops.map((b) => {
                    const status = calcularStatus(b);
                    const statusInfo = STATUS_META[status];
                    const planoInfo = PLANO_META[b.plan];
                    const dono = b.users?.[0];

                    return (
                      <tr
                        key={b.id}
                        className="hover:bg-zinc-800/35 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-zinc-100">
                            {b.name}
                          </div>
                          <a
                            href={`/${b.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-zinc-500 hover:text-amber-400 transition-colors inline-flex items-center gap-1 mt-0.5"
                          >
                            <span>/{b.slug}</span>
                          </a>
                        </td>

                        <td className="px-5 py-3.5">
                          {dono ? (
                            <div>
                              <div className="text-zinc-200">
                                {dono.username}
                              </div>
                              <button
                                type="button"
                                onClick={() => copiarEmail(b.id, dono.email)}
                                title="Clique para copiar o e-mail"
                                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors text-left"
                              >
                                {emailCopiadoId === b.id
                                  ? "E-mail copiado"
                                  : dono.email}
                              </button>
                            </div>
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-zinc-400 capitalize">
                          {b.segment || "—"}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-2 text-xs font-medium ${planoInfo.textClass}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${planoInfo.dotClass}`}
                            />
                            {planoInfo.label}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-zinc-300 tabular-nums">
                          {formatarData(b.plan_expires_at)}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`text-xs font-medium ${statusInfo.classes}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setEditando(b)}
                            className="text-xs font-medium text-amber-400 hover:text-zinc-950 hover:bg-amber-500 border border-amber-500/40 hover:border-amber-500 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                          >
                            Gerenciar plano
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {lista && lista.barbershops.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-14 px-6">
                        <p className="text-sm font-medium text-zinc-300">
                          Nenhuma barbearia encontrada
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          {temFiltroAtivo
                            ? "Tente buscar por outro nome ou limpar os filtros aplicados."
                            : "Assim que novas unidades se cadastrarem, elas aparecerão aqui."}
                        </p>
                        {temFiltroAtivo && (
                          <button
                            type="button"
                            onClick={limparFiltros}
                            className="mt-4 text-xs font-medium text-amber-400 hover:text-amber-300 underline underline-offset-4"
                          >
                            Mostrar todas as unidades
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paginação */}
          {lista && lista.totalPaginas > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 mt-4 text-xs text-zinc-400">
              <span className="tabular-nums">
                {lista.total} {lista.total === 1 ? "unidade" : "unidades"}{" "}
                encontradas
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPagina((p) => Math.max(1, p - 1))}
                  disabled={pagina === 1 || atualizandoLista}
                  className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 text-zinc-200 disabled:opacity-35 transition-colors"
                >
                  Anterior
                </button>
                <span className="px-3 py-1.5 text-zinc-300 tabular-nums">
                  Página {pagina} de {lista.totalPaginas}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPagina((p) => Math.min(lista.totalPaginas, p + 1))
                  }
                  disabled={pagina === lista.totalPaginas || atualizandoLista}
                  className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 text-zinc-200 disabled:opacity-35 transition-colors"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Modal */}
      {editando && token && (
        <ModalEditarPlano
          barbershop={editando}
          token={token}
          onFechar={() => setEditando(null)}
          onSalvo={aoSalvarPlano}
        />
      )}
    </div>
  );
}