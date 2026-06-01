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

// ─── Helpers ─────────────────────────────────────────────────────────────────

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

const planoBadge: Record<Plano, { label: string; classes: string }> = {
  trial: {
    label: "Trial",
    classes: "bg-zinc-800 text-zinc-300 border border-zinc-700",
  },
  starter: {
    label: "Starter",
    classes: "bg-amber-950 text-amber-400 border border-amber-800",
  },
  pro: {
    label: "Pro",
    classes: "bg-blue-950 text-blue-400 border border-blue-800",
  },
  premium: {
    label: "Premium",
    classes: "bg-violet-950 text-violet-400 border border-violet-700",
  },
};

const planoCores: Record<Plano, string> = {
  trial: "#71717a",
  starter: "#f59e0b",
  pro: "#60a5fa",
  premium: "#a78bfa",
};

function formatarData(data: string | null) {
  if (!data) return "—";
  return new Date(data).toLocaleDateString("pt-BR");
}

function calcularStatus(
  b: Barbershop,
): "ativo" | "expirado" | "vencendo" | "trial" {
  if (b.plan === "trial") return "trial";
  if (!b.plan_expires_at) return "ativo";
  const exp = new Date(b.plan_expires_at);
  const hoje = new Date();
  const diff = (exp.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24);
  if (diff < 0) return "expirado";
  if (diff <= 7) return "vencendo";
  return "ativo";
}

// ─── Componentes auxiliares ───────────────────────────────────────────────────

function StatCard({
  label,
  valor,
  cor,
  sub,
}: {
  label: string;
  valor: number;
  cor: string;
  sub?: string;
}) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-1">
      <span className="text-xs text-zinc-500 uppercase tracking-widest">
        {label}
      </span>
      <span className="text-3xl font-bold" style={{ color: cor }}>
        {valor}
      </span>
      {sub && <span className="text-xs text-zinc-600">{sub}</span>}
    </div>
  );
}

function PlanoSelect({
  valor,
  onChange,
}: {
  valor: Plano;
  onChange: (p: Plano) => void;
}) {
  return (
    <select
      value={valor}
      onChange={(e) => onChange(e.target.value as Plano)}
      className="bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
    >
      <option value="trial">Trial</option>
      <option value="starter">Starter</option>
      <option value="pro">Pro</option>
      <option value="premium">Premium</option>
    </select>
  );
}

// ─── Modal de edição de plano ─────────────────────────────────────────────────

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
    barbershop.plan_expires_at
      ? new Date(barbershop.plan_expires_at).toISOString().split("T")[0]
      : "",
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const salvar = async () => {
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
            plan_expires_at: expires || undefined,
          }),
        },
      );
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.mensagem ?? "Erro ao salvar");
      }
      onSalvo();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-zinc-100 mb-1">
          Editar plano
        </h2>
        <p className="text-sm text-zinc-500 mb-6">{barbershop.name}</p>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-zinc-400 mb-1.5 block uppercase tracking-wider">
              Plano
            </label>
            <PlanoSelect valor={plano} onChange={setPlano} />
          </div>

          {plano !== "trial" && (
            <div>
              <label className="text-xs text-zinc-400 mb-1.5 block uppercase tracking-wider">
                Validade
              </label>
              <input
                type="date"
                value={expires}
                onChange={(e) => setExpires(e.target.value)}
                className="bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 w-full"
              />
              <p className="text-xs text-zinc-600 mt-1">
                Deixe vazio para +30 dias a partir de hoje
              </p>
            </div>
          )}

          {erro && (
            <p className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-lg px-3 py-2">
              {erro}
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-6 justify-end">
          <button
            onClick={onFechar}
            className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={salvar}
            disabled={salvando}
            className="px-5 py-2 text-sm font-medium bg-amber-500 hover:bg-amber-400 text-black rounded-lg transition-colors disabled:opacity-50"
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const router = useRouter();

  // ✅ token lido no cliente via useEffect para evitar erro de hidratação
  const [token, setToken] = useState<string | null>(null);

  const [stats, setStats] = useState<Estatisticas | null>(null);
  const [lista, setLista] = useState<ListaResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroPlano, setFiltroPlano] = useState<string>("");
  const [pagina, setPagina] = useState(1);
  const [editando, setEditando] = useState<Barbershop | null>(null);

  // ✅ lê o token do localStorage apenas no cliente
  useEffect(() => {
    const t = localStorage.getItem("adminToken");
    if (!t) {
      router.push("/admin/login");
      return;
    }
    setToken(t);
  }, [router]);

  const carregarEstatisticas = useCallback(
    async (tk: string) => {
      const res = await fetch(`${API}/admin/barbershops/estatisticas`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tk}`,
        },
      });
      if (res.status === 401 || res.status === 403) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      setStats(data);
    },
    [router],
  );

  const carregarLista = useCallback(
    async (tk: string) => {
      const params = new URLSearchParams();
      if (busca) params.set("busca", busca);
      if (filtroPlano) params.set("plano", filtroPlano);
      params.set("pagina", String(pagina));

      const res = await fetch(`${API}/admin/barbershops?${params}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tk}`,
        },
      });
      const data = await res.json();
      setLista(data);
    },
    [busca, filtroPlano, pagina],
  );

  // ✅ só dispara quando o token estiver disponível
  useEffect(() => {
    if (!token) return;
    setCarregando(true);
    Promise.all([carregarEstatisticas(token), carregarLista(token)]).finally(
      () => setCarregando(false),
    );
  }, [token, carregarEstatisticas, carregarLista]);

  const aoSalvarPlano = () => {
    setEditando(null);
    if (token) {
      carregarEstatisticas(token);
      carregarLista(token);
    }
  };

  const sair = () => {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  };

  // ✅ aguarda token carregar antes de renderizar
  if (carregando || !token) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const planos: Plano[] = ["trial", "starter", "pro", "premium"];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
            <span className="text-black font-bold text-sm">V</span>
          </div>
          <div>
            <h1 className="font-semibold text-zinc-100 leading-none">Vynce</h1>
            <span className="text-xs text-zinc-500">Painel Superadmin</span>
          </div>
        </div>
        <button
          onClick={sair}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors px-3 py-1.5 border border-zinc-800 rounded-lg"
        >
          Sair
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats */}
        {stats && (
          <section>
            <h2 className="text-xs text-zinc-500 uppercase tracking-widest mb-4">
              Visão geral
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                label="Total"
                valor={stats.total}
                cor="#e4e4e7"
                sub="barbearias"
              />
              {planos.map((p) => (
                <StatCard
                  key={p}
                  label={planoBadge[p].label}
                  valor={stats?.porPlano?.[p] ?? 0}
                  cor={planoCores[p]}
                />
              ))}
              <StatCard
                label="Expirados"
                valor={stats.expirados}
                cor="#f87171"
                sub="planos vencidos"
              />
              <StatCard
                label="Vencendo"
                valor={stats.vencendoEmBreve}
                cor="#fb923c"
                sub="próx. 7 dias"
              />
            </div>
          </section>
        )}

        {/* Filtros */}
        <section className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setPagina(1);
            }}
            className="flex-1 bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <select
            value={filtroPlano}
            onChange={(e) => {
              setFiltroPlano(e.target.value);
              setPagina(1);
            }}
            className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="">Todos os planos</option>
            {planos.map((p) => (
              <option key={p} value={p}>
                {planoBadge[p].label}
              </option>
            ))}
          </select>
        </section>

        {/* Tabela */}
        <section>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  {[
                    "Barbearia",
                    "Dono",
                    "Segmento",
                    "Plano",
                    "Validade",
                    "Status",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left text-xs text-zinc-500 uppercase tracking-wider px-5 py-3 font-medium"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lista?.barbershops.map((b, i) => {
                  const status = calcularStatus(b);
                  const statusBadge = {
                    ativo: "text-emerald-400",
                    trial: "text-zinc-400",
                    vencendo: "text-orange-400",
                    expirado: "text-red-400",
                  }[status];
                  const statusLabel = {
                    ativo: "Ativo",
                    trial: "Trial",
                    vencendo: "Vencendo",
                    expirado: "Expirado",
                  }[status];

                  return (
                    <tr
                      key={b.id}
                      className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${
                        i % 2 === 0 ? "" : "bg-zinc-900/50"
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-zinc-200">
                          {b.name}
                        </div>
                        <div className="text-xs text-zinc-600">{b.slug}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        {b.users?.[0] ? (
                          <>
                            <div className="text-zinc-300">
                              {b.users[0].username}
                            </div>
                            <div className="text-xs text-zinc-600">
                              {b.users[0].email}
                            </div>
                          </>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-zinc-400 capitalize">
                          {b.segment ?? "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full ${planoBadge[b.plan].classes}`}
                        >
                          {planoBadge[b.plan].label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-400">
                        {formatarData(b.plan_expires_at)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs font-medium ${statusBadge}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setEditando(b)}
                          className="text-xs text-amber-500 hover:text-amber-400 transition-colors px-3 py-1 border border-amber-900 hover:border-amber-700 rounded-lg"
                        >
                          Editar plano
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {lista?.barbershops.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-zinc-600 py-12">
                      Nenhuma barbearia encontrada
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Paginação */}
          {lista && lista.totalPaginas > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm text-zinc-500">
              <span>
                {lista.total} resultado{lista.total !== 1 ? "s" : ""}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPagina((p) => Math.max(1, p - 1))}
                  disabled={pagina === 1}
                  className="px-3 py-1.5 border border-zinc-800 rounded-lg hover:border-zinc-700 disabled:opacity-30 transition-colors"
                >
                  ←
                </button>
                <span className="px-3 py-1.5 text-zinc-400">
                  {pagina} / {lista.totalPaginas}
                </span>
                <button
                  onClick={() =>
                    setPagina((p) => Math.min(lista.totalPaginas, p + 1))
                  }
                  disabled={pagina === lista.totalPaginas}
                  className="px-3 py-1.5 border border-zinc-800 rounded-lg hover:border-zinc-700 disabled:opacity-30 transition-colors"
                >
                  →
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
