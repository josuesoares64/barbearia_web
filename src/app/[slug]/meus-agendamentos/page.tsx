"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const apiFetch = (url: string, options?: RequestInit) =>
  fetch(url, { ...options, cache: "no-store" });

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(3, 7)}-${digits.slice(7)}`;
}

function formatarDataBr(dateStr?: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr || "—";
  const [ano, mes, dia] = dateStr.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

export default function MeusAgendamentos() {
  const params = useParams();
  const router = useRouter();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug ?? "");

  const [phone, setPhone] = useState("");
  const [buscou, setBuscou] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  // Cancelamento
  const [cancelarTarget, setCancelarTarget] = useState<any | null>(null);
  const [cancelando, setCancelando] = useState(false);

  // Edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [carregandoEdicao, setCarregandoEdicao] = useState(false);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  const [editData, setEditData] = useState<{
    barber_id: string;
    service_id: string;
    appointment_date: string;
    appointment_time: string;
  }>({
    barber_id: "",
    service_id: "",
    appointment_date: "",
    appointment_time: "",
  });

  const [barbers, setBarbers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);

  const mostrarSucesso = (msg: string) => {
    setErro("");
    setSucesso(msg);
    setTimeout(() => {
      setSucesso((atual) => (atual === msg ? "" : atual));
    }, 3500);
  };

  /* ── BUSCAR AGENDAMENTOS ── */
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErro("Digite seu WhatsApp completo com DDD para consultar.");
      return;
    }

    setLoading(true);
    setErro("");
    setSucesso("");
    setEditingId(null);

    try {
      const res = await apiFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/check/${cleanPhone}`,
      );

      if (!res.ok) {
        if (res.status === 404) {
          setAppointments([]);
          setBuscou(true);
          return;
        }
        throw new Error();
      }

      const data = await res.json();
      const lista = Array.isArray(data)
        ? data
        : data && data.id
          ? [data]
          : [];

      setAppointments(lista);
      setBuscou(true);
    } catch {
      setErro("Não foi possível consultar seus agendamentos agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  /* ── CANCELAR AGENDAMENTO ── */
  const confirmarCancelamento = async () => {
    if (!cancelarTarget) return;
    const cleanPhone = phone.replace(/\D/g, "");

    setCancelando(true);
    setErro("");
    try {
      const res = await apiFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/cancel/client`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ telefone: cleanPhone }),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || data.message || "Erro ao cancelar agendamento.");
      }

      setAppointments((prev) =>
        prev.filter((app) => app.id !== cancelarTarget.id),
      );
      if (editingId === cancelarTarget.id) setEditingId(null);
      setCancelarTarget(null);
      mostrarSucesso("Agendamento cancelado com sucesso.");
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : "Erro de conexão com o servidor.",
      );
    } finally {
      setCancelando(false);
    }
  };

  /* ── SERVIÇOS POR PROFISSIONAL ── */
  const loadServicesByBarber = useCallback(
    async (barberId: string) => {
      if (!barberId || !slug) return;
      const [allServicesRes, barberServicesRes] = await Promise.all([
        apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/services`),
        apiFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barberservices/barbers/${barberId}/services`,
        ),
      ]);

      const allServices: any[] = allServicesRes.ok
        ? await allServicesRes.json()
        : [];
      const barberServices: any[] = barberServicesRes.ok
        ? await barberServicesRes.json()
        : [];

      const filtered = (Array.isArray(allServices) ? allServices : []).filter(
        (s) =>
          (Array.isArray(barberServices) ? barberServices : []).some(
            (bs) => String(bs.service_id) === String(s.id),
          ),
      );
      setServices(filtered);
    },
    [slug],
  );

  /* ── ABRIR EDIÇÃO ── */
  const handleEdit = async (app: any) => {
    setErro("");
    setEditingId(app.id);
    setCarregandoEdicao(true);
    setAvailableTimes([]);
    setServices([]);
    setBarbers([]);

    const barberId = String(app.barber_id ?? "");
    const serviceId = String(app.service_id ?? "");
    const date = String(app.appointment_date ?? "").slice(0, 10);
    const time = String(app.appointment_time ?? "").slice(0, 5);

    setEditData({
      barber_id: barberId,
      service_id: serviceId,
      appointment_date: date,
      appointment_time: time,
    });

    try {
      const [barbersRes] = await Promise.all([
        apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/barbers`),
        loadServicesByBarber(barberId),
      ]);

      const barbersData = barbersRes.ok ? await barbersRes.json() : [];
      setBarbers(Array.isArray(barbersData) ? barbersData : []);

      if (barberId && serviceId && date) {
        const availRes = await apiFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/availability?barber_id=${barberId}&service_id=${serviceId}&data=${date}`,
        );
        const availData = availRes.ok ? await availRes.json() : [];
        setAvailableTimes(Array.isArray(availData) ? availData : []);
      }
    } catch {
      setErro("Não foi possível carregar as opções para editar este horário.");
    } finally {
      setCarregandoEdicao(false);
    }
  };

  /* ── HORÁRIOS AO ALTERAR DATA / BARBEIRO / SERVIÇO ── */
  useEffect(() => {
    if (!editingId || carregandoEdicao) return;
    if (
      !editData.barber_id ||
      !editData.service_id ||
      !editData.appointment_date
    ) {
      setAvailableTimes([]);
      return;
    }

    const controller = new AbortController();
    setCarregandoHorarios(true);

    apiFetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/availability?barber_id=${editData.barber_id}&service_id=${editData.service_id}&data=${editData.appointment_date}`,
      { signal: controller.signal },
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAvailableTimes(Array.isArray(data) ? data : []))
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setAvailableTimes([]);
      })
      .finally(() => setCarregandoHorarios(false));

    return () => controller.abort();
  }, [
    editingId,
    carregandoEdicao,
    slug,
    editData.barber_id,
    editData.service_id,
    editData.appointment_date,
  ]);

  /* ── SALVAR EDIÇÃO ── */
  const handleSaveEdit = async (appointmentId: string) => {
    if (
      !editData.barber_id ||
      !editData.service_id ||
      !editData.appointment_date ||
      !editData.appointment_time
    ) {
      setErro("Escolha profissional, serviço, data e horário antes de salvar.");
      return;
    }

    setSalvandoEdicao(true);
    setErro("");

    try {
      const res = await apiFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/appointment/${appointmentId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editData),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || data.message || "Não foi possível alterar o agendamento.",
        );
      }

      const servicoEscolhido = services.find(
        (s) => String(s.id) === String(editData.service_id),
      );
      const barbeiroEscolhido = barbers.find(
        (b) => String(b.id) === String(editData.barber_id),
      );

      setAppointments((prev) =>
        prev.map((app) =>
          app.id === appointmentId
            ? {
                ...app,
                barber_id: editData.barber_id,
                service_id: editData.service_id,
                appointment_date: editData.appointment_date,
                appointment_time: editData.appointment_time,
                Service: servicoEscolhido
                  ? { ...app.Service, name: servicoEscolhido.name }
                  : app.Service,
                Barber: barbeiroEscolhido
                  ? {
                      ...app.Barber,
                      name: barbeiroEscolhido.username || barbeiroEscolhido.name,
                    }
                  : app.Barber,
              }
            : app,
        ),
      );

      setEditingId(null);
      mostrarSucesso("Horário alterado com sucesso.");
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : "Erro de conexão com o servidor.",
      );
    } finally {
      setSalvandoEdicao(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Topo */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            ← Voltar
          </button>

          {slug && (
            <Link
              href={`/${slug}/agendamento`}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
            >
              + Fazer novo agendamento
            </Link>
          )}
        </div>

        {/* Cabeçalho */}
        <header className="space-y-1.5 border-b border-zinc-800/80 pb-6">
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
            Meus agendamentos
          </h1>
          <p className="text-sm text-zinc-400">
            Digite o WhatsApp usado na reserva para consultar, remarcar ou
            cancelar seu horário.
          </p>
        </header>

        {/* Formulário de busca */}
        <form
          onSubmit={handleSearch}
          className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(maskPhone(e.target.value))}
            placeholder="(00) 9 0000-0000"
            aria-label="WhatsApp usado no agendamento"
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 font-mono tabular-nums focus:outline-none focus:border-amber-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold px-6 py-3 rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? "Buscando..." : "Buscar horários"}
          </button>
        </form>

        {/* Mensagens */}
        {erro && (
          <p
            role="alert"
            className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-4 py-3"
          >
            {erro}
          </p>
        )}

        {sucesso && (
          <p
            role="status"
            className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/70 rounded-xl px-4 py-3"
          >
            {sucesso}
          </p>
        )}

        {/* Resultados */}
        {buscou && appointments.length === 0 && !loading && (
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm font-medium text-zinc-200">
              Nenhum agendamento ativo encontrado para este número
            </p>
            <p className="text-xs text-zinc-500">
              Confira se o DDD e o número estão iguais aos usados na hora de
              marcar.
            </p>
            {slug && (
              <Link
                href={`/${slug}/agendamento`}
                className="inline-block mt-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 px-5 py-2.5 rounded-xl transition-colors"
              >
                Agendar agora
              </Link>
            )}
          </div>
        )}

        <div className="space-y-4">
          {appointments.map((app) => {
            const editandoEste = editingId === app.id;
            const horarioExibido = String(app.appointment_time ?? "").slice(
              0,
              5,
            );

            return (
              <article
                key={app.id}
                className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-100">
                      {app.Service?.name || "Atendimento"}
                    </h2>
                    <p className="text-sm text-zinc-400 mt-0.5">
                      Profissional:{" "}
                      <span className="text-zinc-200">
                        {app.Barber?.name || app.Barber?.username || "—"}
                      </span>
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-sm font-semibold text-amber-400 font-mono tabular-nums">
                      {horarioExibido}
                    </p>
                    <p className="text-xs text-zinc-400 tabular-nums mt-0.5">
                      {formatarDataBr(app.appointment_date)}
                    </p>
                  </div>
                </div>

                {/* Área de edição inline */}
                {editandoEste && (
                  <div className="pt-4 border-t border-zinc-800 space-y-4">
                    {carregandoEdicao ? (
                      <div className="h-32 bg-zinc-950/60 rounded-xl animate-pulse" />
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-zinc-400">
                              Nova data
                            </label>
                            <input
                              type="date"
                              value={editData.appointment_date}
                              onChange={(e) =>
                                setEditData((prev) => ({
                                  ...prev,
                                  appointment_date: e.target.value,
                                  appointment_time: "",
                                }))
                              }
                              className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 tabular-nums focus:outline-none focus:border-amber-500"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-zinc-400">
                              Profissional
                            </label>
                            <select
                              value={editData.barber_id}
                              onChange={async (e) => {
                                const newBarberId = e.target.value;
                                setEditData((prev) => ({
                                  ...prev,
                                  barber_id: newBarberId,
                                  service_id: "",
                                  appointment_time: "",
                                }));
                                setAvailableTimes([]);
                                await loadServicesByBarber(newBarberId);
                              }}
                              className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                            >
                              <option value="">Selecione...</option>
                              {barbers.map((barber) => (
                                <option key={barber.id} value={String(barber.id)}>
                                  {barber.username || barber.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-medium text-zinc-400">
                            Serviço
                          </label>
                          <select
                            value={editData.service_id}
                            onChange={(e) =>
                              setEditData((prev) => ({
                                ...prev,
                                service_id: e.target.value,
                                appointment_time: "",
                              }))
                            }
                            className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                          >
                            <option value="">Selecione o serviço...</option>
                            {services.map((service) => (
                              <option
                                key={service.id}
                                value={String(service.id)}
                              >
                                {service.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <span className="text-xs font-medium text-zinc-400 block">
                            Horários disponíveis
                          </span>
                          {carregandoHorarios ? (
                            <p className="text-xs text-zinc-500">
                              Buscando horários livres...
                            </p>
                          ) : availableTimes.length === 0 ? (
                            <p className="text-xs text-zinc-500">
                              Nenhum horário livre para essa combinação de data e
                              profissional.
                            </p>
                          ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                              {availableTimes.map((time) => {
                                const selecionado =
                                  editData.appointment_time === time;
                                return (
                                  <button
                                    key={time}
                                    type="button"
                                    onClick={() =>
                                      setEditData((prev) => ({
                                        ...prev,
                                        appointment_time: time,
                                      }))
                                    }
                                    className={`py-2 px-2 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                                      selecionado
                                        ? "bg-amber-500 border-amber-500 text-zinc-950"
                                        : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                                    }`}
                                  >
                                    {time.slice(0, 5)}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="text-xs font-medium text-zinc-400 hover:text-zinc-200 px-3.5 py-2 rounded-lg transition-colors"
                          >
                            Cancelar edição
                          </button>
                          <button
                            type="button"
                            disabled={salvandoEdicao || !editData.appointment_time}
                            onClick={() => handleSaveEdit(app.id)}
                            className="text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {salvandoEdicao ? "Salvando..." : "Salvar alterações"}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Botões do card */}
                {!editandoEste && (
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-zinc-800/70">
                    <button
                      type="button"
                      onClick={() => handleEdit(app)}
                      className="text-xs font-medium text-zinc-200 hover:text-amber-400 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 px-3.5 py-2 rounded-lg transition-colors"
                    >
                      Remarcar / Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelarTarget(app)}
                      className="text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 border border-rose-900/40 hover:border-rose-800 px-3.5 py-2 rounded-lg transition-colors"
                    >
                      Cancelar horário
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Modal de confirmação de cancelamento */}
      {cancelarTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cancelar-agendamento-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => {
            if (!cancelando) setCancelarTarget(null);
          }}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="modal-cancelar-agendamento-titulo"
              className="text-base font-semibold text-zinc-100"
            >
              Cancelar este horário?
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5">
              Seu atendimento de{" "}
              <span className="text-zinc-200 font-medium">
                {cancelarTarget.Service?.name || "corte"}
              </span>{" "}
              no dia{" "}
              <span className="text-zinc-200 tabular-nums">
                {formatarDataBr(cancelarTarget.appointment_date)}
              </span>{" "}
              às{" "}
              <span className="text-zinc-200 font-mono tabular-nums">
                {String(cancelarTarget.appointment_time ?? "").slice(0, 5)}
              </span>{" "}
              será liberado na agenda.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={cancelando}
                onClick={() => setCancelarTarget(null)}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={cancelando}
                onClick={confirmarCancelamento}
                className="px-4 py-2 text-sm font-semibold bg-rose-500 hover:bg-rose-400 text-zinc-950 rounded-xl transition-colors disabled:opacity-50"
              >
                {cancelando ? "Cancelando..." : "Sim, cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}