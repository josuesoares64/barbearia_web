"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useAuth } from "@/contexts/AuthContext";

type SegmentTipo =
  | "barbershop"
  | "salon"
  | "clinic"
  | "petshop"
  | "tattoo_studio"
  | "personal";

const SEGMENTOS: {
  value: SegmentTipo;
  label: string;
  description: string;
  placeholderNome: string;
}[] = [
  {
    value: "barbershop",
    label: "Barbearia",
    description: "Cortes, barbas e combos",
    placeholderNome: "Ex: Barbearia Navalha Fina",
  },
  {
    value: "salon",
    label: "Salão de Beleza",
    description: "Cabelo, unhas e estética",
    placeholderNome: "Ex: Studio Bela Forma",
  },
  {
    value: "clinic",
    label: "Clínica Estética",
    description: "Tratamentos e procedimentos",
    placeholderNome: "Ex: Clínica Pele & Bem-Estar",
  },
  {
    value: "petshop",
    label: "Petshop",
    description: "Banho, tosa e cuidados",
    placeholderNome: "Ex: Pet Amigo Banho & Tosa",
  },
  {
    value: "tattoo_studio",
    label: "Estúdio de Tatuagem",
    description: "Tatuagem e piercing",
    placeholderNome: "Ex: Traço Livre Tattoo",
  },
  {
    value: "personal",
    label: "Personal Trainer",
    description: "Treinos e consultoria",
    placeholderNome: "Ex: Lucas Treinos & Saúde",
  },
];

function gerarSlug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function sanitizarSlugDigitado(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-");
}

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

export default function CriarBarbearia() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEditadoManual, setSlugEditadoManual] = useState(false);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [segment, setSegment] = useState<SegmentTipo>("barbershop");

  const [erro, setErro] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [originUrl, setOriginUrl] = useState("");

  const router = useRouter();
  const { atualizarUsuario, loading: authLoading } = useAuth();

  useEffect(() => {
    document.body.style.pointerEvents = "auto";
    document.body.style.overflow = "auto";

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl) {
      setOriginUrl(appUrl.replace(/\/$/, ""));
    } else if (typeof window !== "undefined") {
      setOriginUrl(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    const token = Cookies.get("barber.token");
    if (!token) {
      router.push("/login");
    }
  }, [authLoading, router]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugEditadoManual) {
      setSlug(gerarSlug(val));
    }
  };

  const handleSlugChange = (val: string) => {
    setSlugEditadoManual(true);
    setSlug(sanitizarSlugDigitado(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    const nomeLimpo = name.trim();
    const slugLimpo = slug.replace(/^-+|-+$/g, "");
    const telefoneDigitos = phone.replace(/\D/g, "");
    const enderecoLimpo = address.trim();

    if (!nomeLimpo) {
      setErro("Informe o nome do seu negócio.");
      return;
    }

    if (slugLimpo.length < 3) {
      setErro("O link da página precisa ter pelo menos 3 caracteres.");
      return;
    }

    if (telefoneDigitos.length < 10) {
      setErro("Informe um telefone ou WhatsApp válido com DDD.");
      return;
    }

    if (!enderecoLimpo) {
      setErro("Informe o endereço de atendimento.");
      return;
    }

    const token = Cookies.get("barber.token");
    if (!token) {
      router.push("/login");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: nomeLimpo,
            slug: slugLimpo,
            phone: phone.trim(),
            address: enderecoLimpo,
            segment,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            "Não foi possível criar sua unidade agora.",
        );
      }

      const slugCriado = data.slug || slugLimpo;
      atualizarUsuario({ slug: slugCriado });
      router.push(`/${slugCriado}/dashboard`);
    } catch (error: unknown) {
      setErro(
        error instanceof Error && error.message
          ? error.message
          : "Erro ao criar estabelecimento. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const segmentoAtual =
    SEGMENTOS.find((s) => s.value === segment) ?? SEGMENTOS[0];

  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 px-4 py-10">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <span className="w-6 h-6 rounded-md bg-amber-500 text-zinc-950 font-bold text-xs flex items-center justify-center">
              V
            </span>
            Vynce
          </div>
          <span className="text-xs text-zinc-500">Passo inicial da unidade</span>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800/90 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-6">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-zinc-100 tracking-tight">
              Configure seu espaço
            </h1>
            <p className="text-zinc-400 text-sm mt-1">
              Preencha as informações básicas para gerar seu link de agendamento
              e abrir o painel.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Segmento */}
            <div className="space-y-2.5">
              <span className="text-xs font-medium text-zinc-300 block">
                Qual é o seu ramo de atuação?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SEGMENTOS.map((s) => {
                  const ativo = segment === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setSegment(s.value)}
                      aria-pressed={ativo}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        ativo
                          ? "bg-amber-500/12 border-amber-500/80"
                          : "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                      }`}
                    >
                      <p
                        className={`text-sm font-semibold ${
                          ativo ? "text-amber-400" : "text-zinc-100"
                        }`}
                      >
                        {s.label}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {s.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nome e Link */}
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="unidade-nome"
                  className="text-xs font-medium text-zinc-300"
                >
                  Nome do estabelecimento
                </label>
                <input
                  id="unidade-nome"
                  type="text"
                  placeholder={segmentoAtual.placeholderNome}
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="unidade-slug"
                    className="text-xs font-medium text-zinc-300"
                  >
                    Endereço do seu link
                  </label>
                  {slugEditadoManual && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlugEditadoManual(false);
                        setSlug(gerarSlug(name));
                      }}
                      className="text-xs text-amber-400 hover:text-amber-300"
                    >
                      Gerar do nome
                    </button>
                  )}
                </div>
                <input
                  id="unidade-slug"
                  type="text"
                  placeholder="minha-unidade"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-mono text-zinc-200 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  required
                />
                <p className="text-xs text-zinc-500 font-mono truncate">
                  {originUrl ? `${originUrl}/` : "/"}
                  <span className="text-amber-400">
                    {slug.replace(/^-+|-+$/g, "") || "seu-negocio"}
                  </span>
                  /agendamento
                </p>
              </div>
            </div>

            {/* Telefone e Endereço */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="unidade-telefone"
                  className="text-xs font-medium text-zinc-300"
                >
                  WhatsApp / Telefone
                </label>
                <input
                  id="unidade-telefone"
                  type="tel"
                  inputMode="tel"
                  placeholder="(00) 9 0000-0000"
                  value={phone}
                  onChange={(e) => setPhone(maskPhone(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-mono tabular-nums text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="unidade-endereco"
                  className="text-xs font-medium text-zinc-300"
                >
                  Endereço
                </label>
                <input
                  id="unidade-endereco"
                  type="text"
                  placeholder="Rua, número e bairro"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>
            </div>

            {erro && (
              <p
                role="alert"
                className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-3.5 py-2.5"
              >
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 text-sm font-semibold py-3 rounded-xl transition-colors cursor-pointer"
            >
              {isLoading ? "Criando unidade..." : "Concluir e abrir painel"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}