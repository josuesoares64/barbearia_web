"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { PlanGate } from "@/app/components/PlanGate";
import { useAuth } from "@/contexts/AuthContext";

interface Service {
  id: string;
  name: string;
  price: string;
  duration_minutes: number;
}

interface Barber {
  id: string;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
}

interface BarberService {
  id: string;
  barber_id: string;
  service_id: string;
}

interface BlockedTime {
  id: string;
  barber_id: string;
  date: string;
  start_time: string;
  end_time: string;
  isPast?: boolean;
}

interface ConfirmDialogState {
  titulo: string;
  descricao: string;
  labelBotao: string;
  tom?: "danger" | "warning";
  aoConfirmar: () => Promise<void>;
}

type TabType = "services" | "assignments" | "offtimes";

function parsearPrecoParaNumero(valor: string): number {
  const limpo = valor.trim().replace(/[R$\s]/g, "");
  if (!limpo) return NaN;
  if (limpo.includes(",")) {
    return Number(limpo.replace(/\./g, "").replace(",", "."));
  }
  return Number(limpo);
}

function formatarPrecoParaInput(valor: string | number): string {
  const numero = Number(String(valor ?? "").replace(",", "."));
  if (!Number.isFinite(numero)) return "";
  return numero.toFixed(2).replace(".", ",");
}

function formatarMoedaBr(valor: string | number): string {
  const numero = Number(String(valor ?? "0").replace(",", "."));
  if (!Number.isFinite(numero)) return "R$ 0,00";
  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarDataBr(data: string): string {
  if (!data) return "—";
  if (/^\d{4}-\d{2}-\d{2}/.test(data)) {
    const [ano, mes, dia] = data.slice(0, 10).split("-");
    return `${dia}/${mes}/${ano}`;
  }
  return data;
}

export function ServiceManager({ slug }: { slug: string }) {
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>("services");
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [confirmacao, setConfirmacao] = useState<ConfirmDialogState | null>(
    null,
  );
  const [executandoConfirmacao, setExecutandoConfirmacao] = useState(false);

  // Serviços
  const [services, setServices] = useState<Service[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    duration_minutes: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const isEditing = editingId !== null;

  // Equipe e vínculos
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [barberServices, setBarberServices] = useState<BarberService[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string>("");
  const [assigningService, setAssigningService] = useState<string | null>(null);
  const [unassigningId, setUnassigningId] = useState<string | null>(null);
  const [isCreatingBarber, setIsCreatingBarber] = useState(false);
  const [barberFormData, setBarberFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "Barbeiro",
  });
  const [togglingBarberId, setTogglingBarberId] = useState<string | null>(null);

  // Folgas / Bloqueios
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [blockFormData, setBlockFormData] = useState({
    barber_id: "",
    date: "",
    start_time: "08:00",
    end_time: "19:00",
    is_full_day: true,
  });

  const isOwner = user?.role?.toLowerCase() === "dono";
  const planoAtual = (user?.plan || "trial") as
    | "trial"
    | "starter"
    | "pro"
    | "premium";
  const isStarter = ["starter", "pro", "premium"].includes(planoAtual);

  const mostrarSucesso = (mensagem: string) => {
    setErro("");
    setSucesso(mensagem);
    setTimeout(() => {
      setSucesso((atual) => (atual === mensagem ? "" : atual));
    }, 3000);
  };

  const fetchServices = useCallback(async () => {
    const response = await fetchWithAuth(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services`,
    );
    if (response.ok) {
      const data = await response.json();
      setServices(Array.isArray(data) ? data : []);
    }
  }, [slug]);

  const fetchBarbersAndOwners = useCallback(async () => {
    const response = await fetchWithAuth(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers?include_inactive=true`,
    );
    if (response.ok) {
      const data = await response.json();
      const lista = Array.isArray(data) ? data : [];
      setBarbers(
        lista.filter((u: Barber) => {
          const r = u.role?.toLowerCase();
          return r === "barbeiro" || r === "dono";
        }),
      );
    }
  }, [slug]);

  const fetchBlockedTimes = useCallback(async () => {
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/blocked-times`,
      );
      if (res.ok) {
        const data = await res.json();
        setBlockedTimes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Erro ao carregar bloqueios:", error);
    }
  }, [slug]);

  useEffect(() => {
    if (!slug || !isOwner) {
      setCarregandoDados(false);
      return;
    }

    setCarregandoDados(true);
    Promise.all([
      fetchServices(),
      fetchBarbersAndOwners(),
      fetchBlockedTimes(),
    ]).finally(() => setCarregandoDados(false));
  }, [slug, isOwner, fetchServices, fetchBarbersAndOwners, fetchBlockedTimes]);

  const fetchBarberServices = useCallback(
    async (id: string) => {
      const response = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barberservices/barbers/${id}/services`,
      );
      if (response.ok) {
        const data = await response.json();
        setBarberServices(Array.isArray(data) ? data : []);
      }
    },
    [slug],
  );

  useEffect(() => {
    if (selectedBarber && activeTab === "assignments") {
      fetchBarberServices(selectedBarber);
    }
  }, [selectedBarber, activeTab, fetchBarberServices]);

  // ── Handlers de Serviços ──────────────────────────────────────────────────

  const resetForm = () => {
    setFormData({ name: "", price: "", duration_minutes: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    const nomeLimpo = formData.name.trim();
    const precoNum = parsearPrecoParaNumero(formData.price);
    const duracaoNum = Number.parseInt(formData.duration_minutes, 10);

    if (!nomeLimpo) {
      setErro("Informe o nome do serviço.");
      return;
    }
    if (!Number.isFinite(precoNum) || precoNum <= 0) {
      setErro("Informe um valor válido maior que zero (ex: 35,00).");
      return;
    }
    if (!Number.isFinite(duracaoNum) || duracaoNum <= 0) {
      setErro("Informe a duração do serviço em minutos.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: nomeLimpo,
        price: precoNum.toFixed(2),
        duration_minutes: duracaoNum,
      };
      const url =
        isEditing && editingId
          ? `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services/${editingId}`
          : `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services`;

      const response = await fetchWithAuth(url, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.message || errData.error || "Erro ao salvar serviço.",
        );
      }

      const eraEdicao = isEditing;
      resetForm();
      await fetchServices();
      mostrarSucesso(
        eraEdicao ? "Serviço atualizado." : "Serviço adicionado ao catálogo.",
      );
    } catch (err: unknown) {
      setErro(
        err instanceof Error ? err.message : "Não foi possível salvar o serviço.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service: Service) => {
    setErro("");
    setFormData({
      name: service.name,
      price: formatarPrecoParaInput(service.price),
      duration_minutes: String(service.duration_minutes),
    });
    setEditingId(service.id);
  };

  const solicitarExclusaoServico = (service: Service) => {
    setConfirmacao({
      titulo: "Excluir serviço?",
      descricao: `O serviço "${service.name}" deixará de aparecer para novos agendamentos.`,
      labelBotao: "Excluir serviço",
      tom: "danger",
      aoConfirmar: async () => {
        setDeletingId(service.id);
        try {
          const res = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services/${service.id}`,
            { method: "DELETE" },
          );
          if (!res.ok) throw new Error();
          if (editingId === service.id) resetForm();
          await fetchServices();
          mostrarSucesso("Serviço removido.");
        } catch {
          setErro("Não foi possível excluir este serviço.");
        } finally {
          setDeletingId(null);
        }
      },
    });
  };

  // ── Handlers de Equipe ────────────────────────────────────────────────────

  const handleCreateBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    if (
      !barberFormData.username.trim() ||
      !barberFormData.email.trim() ||
      !barberFormData.password
    ) {
      setErro("Preencha nome, e-mail e senha para cadastrar o profissional.");
      return;
    }

    setIsCreatingBarber(true);
    try {
      const response = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers`,
        {
          method: "POST",
          body: JSON.stringify({
            ...barberFormData,
            username: barberFormData.username.trim(),
            email: barberFormData.email.trim(),
          }),
        },
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.message ||
            errData.error ||
            "Não foi possível cadastrar o profissional.",
        );
      }

      setBarberFormData({
        username: "",
        email: "",
        password: "",
        role: "Barbeiro",
      });
      await fetchBarbersAndOwners();
      mostrarSucesso("Profissional cadastrado na equipe.");
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : "Erro ao cadastrar profissional.",
      );
    } finally {
      setIsCreatingBarber(false);
    }
  };

  const solicitarToggleStatusBarbeiro = (barber: Barber) => {
    const vaiDesativar = barber.is_active;
    setConfirmacao({
      titulo: vaiDesativar
        ? "Desativar profissional?"
        : "Reativar profissional?",
      descricao: vaiDesativar
        ? `${barber.username} não aparecerá mais para novos agendamentos de clientes.`
        : `${barber.username} voltará a aparecer na agenda pública da barbearia.`,
      labelBotao: vaiDesativar ? "Desativar" : "Reativar",
      tom: vaiDesativar ? "danger" : "warning",
      aoConfirmar: async () => {
        setTogglingBarberId(barber.id);
        try {
          const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers/${barber.id}`,
            {
              method: "PATCH",
              body: JSON.stringify({ is_active: !barber.is_active }),
            },
          );
          if (!response.ok) throw new Error();
          setBarbers((prev) =>
            prev.map((b) =>
              b.id === barber.id ? { ...b, is_active: !barber.is_active } : b,
            ),
          );
          mostrarSucesso(
            vaiDesativar ? "Profissional desativado." : "Profissional reativado.",
          );
        } catch {
          setErro("Não foi possível alterar o status do profissional.");
        } finally {
          setTogglingBarberId(null);
        }
      },
    });
  };

  const assignService = async (serviceId: string) => {
    setAssigningService(serviceId);
    setErro("");
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barberservices/`,
        {
          method: "POST",
          body: JSON.stringify({
            barber_id: selectedBarber,
            service_id: serviceId,
          }),
        },
      );
      if (!res.ok) throw new Error();
      await fetchBarberServices(selectedBarber);
    } catch {
      setErro("Não foi possível vincular este serviço.");
    } finally {
      setAssigningService(null);
    }
  };

  const removeService = async (bsId: string) => {
    setUnassigningId(bsId);
    setErro("");
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barberservices/${bsId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error();
      await fetchBarberServices(selectedBarber);
    } catch {
      setErro("Não foi possível desvincular este serviço.");
    } finally {
      setUnassigningId(null);
    }
  };

  // ── Handlers de Folgas ────────────────────────────────────────────────────

  const resetBlockForm = () => {
    setEditingBlockId(null);
    setBlockFormData({
      barber_id: "",
      date: "",
      start_time: "08:00",
      end_time: "19:00",
      is_full_day: true,
    });
  };

  const handleBlockTime = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    if (!blockFormData.date || !blockFormData.barber_id) {
      setErro("Escolha o profissional (ou toda a equipe) e a data da folga.");
      return;
    }

    if (
      !blockFormData.is_full_day &&
      blockFormData.start_time >= blockFormData.end_time
    ) {
      setErro("O horário final precisa ser depois do horário inicial.");
      return;
    }

    setLoading(true);
    const payload = {
      date: blockFormData.date,
      start_time: blockFormData.is_full_day
        ? "00:00"
        : blockFormData.start_time,
      end_time: blockFormData.is_full_day ? "23:59" : blockFormData.end_time,
      is_full_day: blockFormData.is_full_day,
    };

    try {
      if (editingBlockId) {
        const res = await fetchWithAuth(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/blocked-times/${editingBlockId}`,
          { method: "PUT", body: JSON.stringify(payload) },
        );
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error || "Erro ao atualizar bloqueio.");
        }
        mostrarSucesso("Folga atualizada.");
      } else if (blockFormData.barber_id === "ALL") {
        const ativos = barbers.filter((b) => b.is_active);
        const alvo = ativos.length > 0 ? ativos : barbers;
        await Promise.all(
          alvo.map((b) =>
            fetchWithAuth(
              `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers/${b.id}/blocked-times`,
              { method: "POST", body: JSON.stringify(payload) },
            ),
          ),
        );
        mostrarSucesso("Folga registrada para toda a equipe.");
      } else {
        const response = await fetchWithAuth(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers/${blockFormData.barber_id}/blocked-times`,
          { method: "POST", body: JSON.stringify(payload) },
        );
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || "Erro ao criar bloqueio.");
        }
        mostrarSucesso("Agenda bloqueada com sucesso.");
      }

      resetBlockForm();
      await fetchBlockedTimes();
    } catch (err: unknown) {
      setErro(
        err instanceof Error ? err.message : "Erro ao registrar bloqueio.",
      );
    } finally {
      setLoading(false);
    }
  };

  const solicitarRemocaoBloqueio = (block: BlockedTime) => {
    setConfirmacao({
      titulo: "Remover bloqueio?",
      descricao: `Os horários de ${formatarDataBr(block.date)} voltarão a ficar disponíveis para agendamento.`,
      labelBotao: "Remover bloqueio",
      tom: "danger",
      aoConfirmar: async () => {
        const res = await fetchWithAuth(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/blocked-times/${block.id}`,
          { method: "DELETE" },
        );
        if (!res.ok) {
          setErro("Não foi possível remover o bloqueio.");
          return;
        }
        if (editingBlockId === block.id) resetBlockForm();
        await fetchBlockedTimes();
        mostrarSucesso("Bloqueio removido.");
      },
    });
  };

  // ── Estados de autenticação e carregamento ────────────────────────────────

  if (authLoading || (isOwner && carregandoDados)) {
    return (
      <div className="space-y-6">
        <div className="h-12 bg-zinc-900/60 border border-zinc-800/80 rounded-xl animate-pulse" />
        <div className="h-44 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
        <div className="h-64 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-8 text-center space-y-4">
        <p className="text-base font-semibold text-zinc-100">
          Área restrita ao proprietário
        </p>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          Apenas o responsável pela barbearia pode alterar serviços, equipe e
          folgas da unidade.
        </p>
        <Link
          href={`/${slug}/dashboard`}
          className="inline-block text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 px-4 py-2 rounded-xl transition-colors"
        >
          Voltar para a agenda
        </Link>
      </div>
    );
  }

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: "services", label: "Serviços", count: services.length },
    { id: "assignments", label: "Equipe", count: barbers.length },
    { id: "offtimes", label: "Folgas e feriados", count: blockedTimes.length },
  ];

  return (
    <div className="space-y-6">
      {/* Navegação por abas */}
      <nav
        aria-label="Seções da unidade"
        className="flex flex-wrap gap-1.5 p-1.5 bg-zinc-900/70 border border-zinc-800/90 rounded-2xl"
      >
        {tabs.map((tab) => {
          const ativo = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setErro("");
              }}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                ativo
                  ? "bg-zinc-800 text-amber-400 border border-zinc-700/80"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-xs tabular-nums ${
                  ativo ? "text-amber-300/80" : "text-zinc-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Feedback global */}
      {erro && (
        <div
          role="alert"
          className="bg-rose-950/40 border border-rose-900/70 text-rose-200 text-sm rounded-xl px-4 py-3 flex items-center justify-between gap-4"
        >
          <span>{erro}</span>
          <button
            type="button"
            onClick={() => setErro("")}
            className="text-xs underline underline-offset-4 hover:text-white"
          >
            Fechar
          </button>
        </div>
      )}

      {sucesso && (
        <div
          role="status"
          className="bg-emerald-950/40 border border-emerald-900/70 text-emerald-200 text-sm rounded-xl px-4 py-3"
        >
          {sucesso}
        </div>
      )}

      {/* ── ABA 1: SERVIÇOS ── */}
      {activeTab === "services" && (
        <div className="space-y-8">
          <form
            onSubmit={handleSubmit}
            className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  {isEditing ? "Editar serviço" : "Novo serviço"}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Defina o nome, valor e tempo médio de atendimento na cadeira.
                </p>
              </div>
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-zinc-400 hover:text-zinc-100 px-3 py-1.5 border border-zinc-800 rounded-lg transition-colors"
                >
                  Cancelar edição
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6 flex flex-col gap-1.5">
                <label
                  htmlFor="servico-nome"
                  className="text-xs font-medium text-zinc-400"
                >
                  Nome do serviço
                </label>
                <input
                  id="servico-nome"
                  type="text"
                  placeholder="Ex: Corte degradê + barba"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="md:col-span-3 flex flex-col gap-1.5">
                <label
                  htmlFor="servico-preco"
                  className="text-xs font-medium text-zinc-400"
                >
                  Valor (R$)
                </label>
                <input
                  id="servico-preco"
                  type="text"
                  inputMode="decimal"
                  placeholder="45,00"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 tabular-nums"
                  required
                />
              </div>

              <div className="md:col-span-3 flex flex-col gap-1.5">
                <label
                  htmlFor="servico-duracao"
                  className="text-xs font-medium text-zinc-400"
                >
                  Duração (minutos)
                </label>
                <input
                  id="servico-duracao"
                  type="number"
                  min={5}
                  step={5}
                  placeholder="40"
                  value={formData.duration_minutes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      duration_minutes: e.target.value,
                    })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 tabular-nums"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                {loading
                  ? "Salvando..."
                  : isEditing
                    ? "Salvar alterações"
                    : "Adicionar serviço"}
              </button>
            </div>
          </form>

          {services.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl px-6 py-12 text-center">
              <p className="text-sm font-medium text-zinc-300">
                Nenhum serviço cadastrado ainda
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Adicione corte, barba, sobrancelha ou combos para liberar sua
                agenda aos clientes.
              </p>
            </div>
          ) : (
            <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
              {services.map((s) => (
                <div
                  key={s.id}
                  className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    editingId === s.id
                      ? "bg-amber-500/5"
                      : "hover:bg-zinc-800/30"
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-100">
                      {s.name}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                      <span className="text-amber-400 font-semibold">
                        {formatarMoedaBr(s.price)}
                      </span>
                      <span className="text-zinc-600 mx-2">·</span>
                      <span>{s.duration_minutes} min</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(s)}
                      className="text-xs font-medium text-zinc-200 hover:text-amber-400 bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => solicitarExclusaoServico(s)}
                      disabled={deletingId === s.id}
                      className="text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 border border-rose-900/40 hover:border-rose-800 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {deletingId === s.id ? "Excluindo..." : "Excluir"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── ABA 2: EQUIPE ── */}
      {activeTab === "assignments" && (
        <div className="space-y-8">
          <PlanGate
            planoAtual={planoAtual}
            planoNecessario="starter"
            titulo="Cadastro de barbeiros disponível no plano Starter"
            descricao="Adicione sua equipe, crie o acesso de cada profissional e escolha quais serviços cada um realiza."
          >
            <form
              onSubmit={handleCreateBarber}
              className="bg-zinc-900/60 p-5 sm:p-6 rounded-2xl border border-zinc-800/90 space-y-4"
            >
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  Adicionar profissional
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  O barbeiro poderá entrar com este e-mail e senha para
                  acompanhar apenas a própria agenda.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="barber-nome"
                    className="text-xs font-medium text-zinc-400"
                  >
                    Nome
                  </label>
                  <input
                    id="barber-nome"
                    type="text"
                    placeholder="Ex: Lucas Silva"
                    value={barberFormData.username}
                    onChange={(e) =>
                      setBarberFormData({
                        ...barberFormData,
                        username: e.target.value,
                      })
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="barber-email"
                    className="text-xs font-medium text-zinc-400"
                  >
                    E-mail de acesso
                  </label>
                  <input
                    id="barber-email"
                    type="email"
                    placeholder="lucas@barbearia.com"
                    value={barberFormData.email}
                    onChange={(e) =>
                      setBarberFormData({
                        ...barberFormData,
                        email: e.target.value,
                      })
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="barber-senha"
                    className="text-xs font-medium text-zinc-400"
                  >
                    Senha inicial
                  </label>
                  <input
                    id="barber-senha"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={barberFormData.password}
                    onChange={(e) =>
                      setBarberFormData({
                        ...barberFormData,
                        password: e.target.value,
                      })
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isCreatingBarber}
                  className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
                >
                  {isCreatingBarber ? "Cadastrando..." : "Cadastrar barbeiro"}
                </button>
              </div>
            </form>
          </PlanGate>

          {/* Lista de profissionais */}
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-zinc-100">
                Profissionais e serviços atendidos
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Selecione um profissional para definir quais serviços ele faz.
              </p>
            </div>

            {barbers.map((b) => {
              const aberto = String(selectedBarber) === String(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-colors ${
                    aberto
                      ? "border-amber-500/60 bg-zinc-900/80"
                      : "border-zinc-800/90 bg-zinc-900/50"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold text-zinc-100">
                          {b.username}
                        </span>
                        <span
                          className={`text-xs ${
                            b.is_active ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {b.is_active ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                      {b.email && (
                        <p className="text-xs text-zinc-500 mt-0.5">{b.email}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isStarter && (
                        <button
                          type="button"
                          onClick={() => solicitarToggleStatusBarbeiro(b)}
                          disabled={togglingBarberId === b.id}
                          className="text-xs font-medium text-zinc-400 hover:text-rose-400 bg-zinc-950/70 border border-zinc-800 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {togglingBarberId === b.id
                            ? "Salvando..."
                            : b.is_active
                              ? "Desativar"
                              : "Reativar"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedBarber(aberto ? "" : String(b.id))
                        }
                        className={`text-xs font-medium px-3.5 py-1.5 rounded-lg border transition-colors ${
                          aberto
                            ? "bg-amber-500 text-zinc-950 border-amber-500 font-semibold"
                            : "text-amber-400 border-amber-500/40 hover:border-amber-400"
                        }`}
                      >
                        {aberto ? "Fechar serviços" : "Gerenciar serviços"}
                      </button>
                    </div>
                  </div>

                  {aberto && (
                    <div className="mt-5 pt-5 border-t border-zinc-800 grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-zinc-300">
                          Serviços vinculados
                        </h4>
                        {barberServices.length === 0 ? (
                          <p className="text-xs text-zinc-500 py-2">
                            Nenhum serviço vinculado ainda.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {barberServices.map((bs) => {
                              const srv = services.find(
                                (s) => String(s.id) === String(bs.service_id),
                              );
                              return (
                                <div
                                  key={bs.id}
                                  className="flex items-center justify-between gap-3 text-xs bg-zinc-950/70 border border-zinc-800/80 px-3.5 py-2.5 rounded-xl"
                                >
                                  <span className="text-zinc-200 font-medium">
                                    {srv?.name ?? "Serviço"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeService(bs.id)}
                                    disabled={unassigningId === bs.id}
                                    className="text-rose-400 hover:text-rose-300 font-medium disabled:opacity-50"
                                  >
                                    {unassigningId === bs.id
                                      ? "Removendo..."
                                      : "Remover"}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-zinc-300">
                          Disponíveis para vincular
                        </h4>
                        {services.filter(
                          (s) =>
                            !barberServices.some(
                              (bs) => String(bs.service_id) === String(s.id),
                            ),
                        ).length === 0 ? (
                          <p className="text-xs text-zinc-500 py-2">
                            Todos os serviços já estão vinculados a este
                            profissional.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {services
                              .filter(
                                (s) =>
                                  !barberServices.some(
                                    (bs) =>
                                      String(bs.service_id) === String(s.id),
                                  ),
                              )
                              .map((s) => (
                                <div
                                  key={s.id}
                                  className="flex items-center justify-between gap-3 text-xs bg-zinc-950/70 border border-zinc-800/80 px-3.5 py-2.5 rounded-xl"
                                >
                                  <span className="text-zinc-200">
                                    {s.name}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => assignService(s.id)}
                                    disabled={assigningService === s.id}
                                    className="text-amber-400 hover:text-amber-300 font-medium disabled:opacity-50"
                                  >
                                    {assigningService === s.id
                                      ? "Vinculando..."
                                      : "Vincular"}
                                  </button>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── ABA 3: FOLGAS E FERIADOS ── */}
      {activeTab === "offtimes" && (
        <div className="space-y-8">
          <form
            onSubmit={handleBlockTime}
            className="bg-zinc-900/60 p-5 sm:p-6 rounded-2xl border border-zinc-800/90 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  {editingBlockId ? "Editar bloqueio" : "Bloquear agenda"}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Feche a agenda para folgas, compromissos pessoais ou feriados
                  da barbearia.
                </p>
              </div>
              {editingBlockId && (
                <button
                  type="button"
                  onClick={resetBlockForm}
                  className="text-xs font-medium text-zinc-400 hover:text-zinc-100 px-3 py-1.5 border border-zinc-800 rounded-lg transition-colors"
                >
                  Cancelar edição
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="folga-barbeiro"
                  className="text-xs font-medium text-zinc-400"
                >
                  Profissional
                </label>
                <select
                  id="folga-barbeiro"
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  value={blockFormData.barber_id}
                  onChange={(e) =>
                    setBlockFormData({
                      ...blockFormData,
                      barber_id: e.target.value,
                    })
                  }
                  required
                  disabled={Boolean(editingBlockId)}
                >
                  <option value="">Selecione...</option>
                  <option value="ALL">Toda a equipe (feriado / fechado)</option>
                  {barbers.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.username}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="folga-data"
                  className="text-xs font-medium text-zinc-400"
                >
                  Data
                </label>
                <input
                  id="folga-data"
                  type="date"
                  value={blockFormData.date}
                  onChange={(e) =>
                    setBlockFormData({ ...blockFormData, date: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 tabular-nums"
                  required
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={blockFormData.is_full_day}
                onChange={(e) =>
                  setBlockFormData({
                    ...blockFormData,
                    is_full_day: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-amber-500 rounded"
              />
              <span>Fechar o dia inteiro</span>
            </label>

            {!blockFormData.is_full_day && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="folga-inicio"
                    className="text-xs font-medium text-zinc-400"
                  >
                    Das
                  </label>
                  <input
                    id="folga-inicio"
                    type="time"
                    value={blockFormData.start_time}
                    onChange={(e) =>
                      setBlockFormData({
                        ...blockFormData,
                        start_time: e.target.value,
                      })
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="folga-fim"
                    className="text-xs font-medium text-zinc-400"
                  >
                    Até
                  </label>
                  <input
                    id="folga-fim"
                    type="time"
                    value={blockFormData.end_time}
                    onChange={(e) =>
                      setBlockFormData({
                        ...blockFormData,
                        end_time: e.target.value,
                      })
                    }
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500 tabular-nums"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                {loading
                  ? "Salvando..."
                  : editingBlockId
                    ? "Salvar alteração"
                    : "Bloquear agenda"}
              </button>
            </div>
          </form>

          {blockedTimes.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl px-6 py-12 text-center">
              <p className="text-sm font-medium text-zinc-300">
                Nenhuma folga ou feriado programado
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Quando precisar bloquear um dia ou horário específico, ele
                aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
              {blockedTimes.map((block) => {
                const profissional =
                  barbers.find((b) => String(b.id) === String(block.barber_id))
                    ?.username || "Equipe";
                const inicio = block.start_time?.slice(0, 5) ?? "00:00";
                const fim = block.end_time?.slice(0, 5) ?? "23:59";
                const diaInteiro = inicio === "00:00" && fim === "23:59";

                return (
                  <div
                    key={block.id}
                    className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      block.isPast ? "opacity-50" : "hover:bg-zinc-800/30"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-zinc-100">
                        {profissional}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                        {formatarDataBr(block.date)}
                        <span className="text-zinc-600 mx-2">·</span>
                        {diaInteiro
                          ? "Dia inteiro fechado"
                          : `${inicio} às ${fim}`}
                      </p>
                    </div>

                    {block.isPast ? (
                      <span className="text-xs text-zinc-500">Encerrado</span>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBlockId(block.id);
                            setBlockFormData({
                              barber_id: String(block.barber_id),
                              date: block.date?.slice(0, 10) ?? "",
                              start_time: inicio,
                              end_time: fim,
                              is_full_day: diaInteiro,
                            });
                          }}
                          className="text-xs font-medium text-zinc-200 hover:text-amber-400 bg-zinc-950/70 border border-zinc-800 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => solicitarRemocaoBloqueio(block)}
                          className="text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 border border-rose-900/40 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Remover
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal genérico de confirmação */}
      {confirmacao && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-confirmacao-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => {
            if (!executandoConfirmacao) setConfirmacao(null);
          }}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="modal-confirmacao-titulo"
              className="text-base font-semibold text-zinc-100"
            >
              {confirmacao.titulo}
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5">
              {confirmacao.descricao}
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={executandoConfirmacao}
                onClick={() => setConfirmacao(null)}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={executandoConfirmacao}
                onClick={async () => {
                  setExecutandoConfirmacao(true);
                  await confirmacao.aoConfirmar();
                  setExecutandoConfirmacao(false);
                  setConfirmacao(null);
                }}
                className={`px-4 py-2 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 ${
                  confirmacao.tom === "danger"
                    ? "bg-rose-500 hover:bg-rose-400 text-zinc-950"
                    : "bg-amber-500 hover:bg-amber-400 text-zinc-950"
                }`}
              >
                {executandoConfirmacao
                  ? "Processando..."
                  : confirmacao.labelBotao}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}