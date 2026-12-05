"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { PlanGate } from "@/app/components/PlanGate";
import { useAuth } from "@/contexts/AuthContext";
import { AddressSearch } from "../../components/AddressSearch";

type TipoImagem = "logo" | "banner" | "about";

interface CustomizationFormData {
  hero_title: string;
  hero_subtitle: string;
  about_text: string;
  whatsapp_url: string;
  instagram_url: string;
  email_contato: string;
  endereco_texto: string;
  mapa_embed_url: string;
  theme: "dark" | "light";
  primary_color: string;
  secondary_color: string;
}

const COR_PRIMARIA_PADRAO = "#F59E0B";
const COR_SECUNDARIA_PADRAO = "#D97706";

const IMAGE_SLOTS: {
  tipo: TipoImagem;
  titulo: string;
  dica: string;
}[] = [
  {
    tipo: "logo",
    titulo: "Logo da barbearia",
    dica: "Formato quadrado (ex: 512×512)",
  },
  {
    tipo: "banner",
    titulo: "Foto de capa (Hero)",
    dica: "Horizontal (ex: 1600×900)",
  },
  {
    tipo: "about",
    titulo: 'Foto da seção "Sobre"',
    dica: "Ambiente ou equipe (4:3)",
  },
];

export function PageManager({ slug }: { slug: string }) {
  const { user, loading: authLoading } = useAuth();

  const [carregandoDados, setCarregandoDados] = useState(true);
  const [salvandoTextos, setSalvandoTextos] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [originFallback, setOriginFallback] = useState("");

  const [copiado, setCopiado] = useState(false);
  const [erroImagens, setErroImagens] = useState("");
  const [sucessoImagens, setSucessoImagens] = useState("");
  const [erroForm, setErroForm] = useState("");
  const [sucessoForm, setSucessoForm] = useState("");

  const [formData, setFormData] = useState<CustomizationFormData>({
    hero_title: "",
    hero_subtitle: "",
    about_text: "",
    whatsapp_url: "",
    instagram_url: "",
    email_contato: "",
    endereco_texto: "",
    mapa_embed_url: "",
    theme: "dark",
    primary_color: COR_PRIMARIA_PADRAO,
    secondary_color: COR_SECUNDARIA_PADRAO,
  });

  const [imagens, setImagens] = useState<Record<TipoImagem, File | null>>({
    logo: null,
    banner: null,
    about: null,
  });

  const [previews, setPreviews] = useState<Record<TipoImagem, string>>({
    logo: "",
    banner: "",
    about: "",
  });

  const objectUrlsRef = useRef<Partial<Record<TipoImagem, string>>>({});

  const isOwner = user?.role?.toLowerCase() === "dono";
  const planoAtual = (user?.plan || "trial") as
    | "trial"
    | "starter"
    | "pro"
    | "premium";

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_APP_URL && typeof window !== "undefined") {
      setOriginFallback(window.location.origin);
    }
  }, []);

  // Libera object URLs temporárias ao desmontar
  useEffect(() => {
    return () => {
      Object.values(objectUrlsRef.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || originFallback).replace(
    /\/$/,
    "",
  );
  const publicUrl = baseUrl ? `${baseUrl}/${slug}` : `/${slug}`;

  const fetchData = useCallback(async () => {
    if (!slug) return;
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/customization`,
      );
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setFormData({
            hero_title: data.hero_title || "",
            hero_subtitle: data.hero_subtitle || "",
            about_text: data.about_text || "",
            whatsapp_url: data.whatsapp_url || "",
            instagram_url: data.instagram_url || "",
            email_contato: data.email_contato || "",
            endereco_texto: data.endereco_texto || "",
            mapa_embed_url: data.mapa_embed_url || "",
            theme: data.theme === "light" ? "light" : "dark",
            primary_color: data.primary_color || COR_PRIMARIA_PADRAO,
            secondary_color: data.secondary_color || COR_SECUNDARIA_PADRAO,
          });
          setPreviews({
            logo: data.logo_url || "",
            banner: data.banner_url || "",
            about: data.about_url || "",
          });
        }
      }
    } catch (err) {
      console.error("Erro ao carregar customização:", err);
      setErroForm("Não foi possível carregar os dados atuais da sua página.");
    } finally {
      setCarregandoDados(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!slug || !isOwner) {
      setCarregandoDados(false);
      return;
    }
    setCarregandoDados(true);
    fetchData();
  }, [slug, isOwner, fetchData]);

  const handleCopyPublicUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = publicUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    }
  };

  const handleFileChange = (tipo: TipoImagem, file: File | null) => {
    if (!file) return;
    setErroImagens("");
    setSucessoImagens("");

    if (!file.type.startsWith("image/")) {
      setErroImagens("Selecione apenas arquivos de imagem (JPG, PNG ou WebP).");
      return;
    }

    if (objectUrlsRef.current[tipo]) {
      URL.revokeObjectURL(objectUrlsRef.current[tipo]!);
    }

    const url = URL.createObjectURL(file);
    objectUrlsRef.current[tipo] = url;

    setImagens((prev) => ({ ...prev, [tipo]: file }));
    setPreviews((prev) => ({ ...prev, [tipo]: url }));
  };

  const handleUploadImagens = async () => {
    const temAlguma = imagens.logo || imagens.banner || imagens.about;
    if (!temAlguma) {
      setErroImagens("Selecione pelo menos uma imagem antes de enviar.");
      return;
    }

    setUploadingImages(true);
    setErroImagens("");
    setSucessoImagens("");

    try {
      const formDataImg = new FormData();
      if (imagens.logo) formDataImg.append("logo", imagens.logo);
      if (imagens.banner) formDataImg.append("banner", imagens.banner);
      if (imagens.about) formDataImg.append("about", imagens.about);

      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/customization/imagens`,
        {
          method: "PATCH",
          body: formDataImg,
        },
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.message || "Erro ao enviar imagens.");
      }

      Object.values(objectUrlsRef.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      objectUrlsRef.current = {};

      setImagens({ logo: null, banner: null, about: null });
      await fetchData();
      setSucessoImagens("Imagens atualizadas no site com sucesso.");
      setTimeout(() => setSucessoImagens(""), 3500);
    } catch (err: unknown) {
      setErroImagens(
        err instanceof Error
          ? err.message
          : "Erro de conexão ao enviar as imagens.",
      );
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvandoTextos(true);
    setErroForm("");
    setSucessoForm("");

    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/customization`,
        {
          method: "PUT",
          body: JSON.stringify(formData),
        },
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          err.message || err.error || "Não foi possível salvar as alterações.",
        );
      }

      setSucessoForm("Alterações publicadas no seu site.");
      setTimeout(() => setSucessoForm(""), 3500);
    } catch (err: unknown) {
      setErroForm(
        err instanceof Error
          ? err.message
          : "Erro de conexão com o servidor.",
      );
    } finally {
      setSalvandoTextos(false);
    }
  };

  if (authLoading || (isOwner && carregandoDados)) {
    return (
      <div className="space-y-6">
        <div className="h-20 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
        <div className="h-64 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
        <div className="h-96 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl animate-pulse" />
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
          Apenas o responsável pela barbearia pode editar o conteúdo e a
          aparência da página pública.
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

  const qtdImagensPendentes = [
    imagens.logo,
    imagens.banner,
    imagens.about,
  ].filter(Boolean).length;

  const isTemaClaro = formData.theme === "light";

  return (
    <PlanGate
      planoAtual={planoAtual}
      planoNecessario="pro"
      titulo="Página personalizada disponível no plano Pro"
      descricao="Tenha um site com sua logo, fotos da barbearia, mapa de localização e cores da sua marca."
    >
      <div className="space-y-8">
        {/* Link público */}
        <section
          aria-label="Endereço público do site"
          className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <p className="text-xs font-medium text-amber-400 mb-1">
              Endereço do seu site
            </p>
            <p className="text-zinc-200 text-xs sm:text-sm font-mono truncate">
              {publicUrl}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
            >
              Ver site ↗
            </a>
            <button
              type="button"
              onClick={handleCopyPublicUrl}
              className={`text-xs font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                copiado
                  ? "bg-emerald-500 text-zinc-950"
                  : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700"
              }`}
            >
              {copiado ? "Link copiado ✓" : "Copiar link"}
            </button>
          </div>
        </section>

        {/* Seção de Imagens */}
        <section
          aria-label="Imagens da página"
          className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Fotos e identidade visual
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Escolha as imagens que representam a sua barbearia e clique em
                enviar.
              </p>
            </div>
            {qtdImagensPendentes > 0 && (
              <span className="text-xs font-medium text-amber-400">
                {qtdImagensPendentes}{" "}
                {qtdImagensPendentes === 1
                  ? "imagem pronta para envio"
                  : "imagens prontas para envio"}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {IMAGE_SLOTS.map(({ tipo, titulo, dica }) => {
              const temNovo = Boolean(imagens[tipo]);
              return (
                <div key={tipo} className="flex flex-col gap-2">
                  <div>
                    <p className="text-xs font-medium text-zinc-200">{titulo}</p>
                    <p className="text-xs text-zinc-500">{dica}</p>
                  </div>

                  {previews[tipo] ? (
                    <div className="relative w-full h-36 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                      <img
                        src={previews[tipo]}
                        alt={titulo}
                        className="w-full h-full object-cover"
                      />
                      {temNovo && (
                        <span className="absolute top-2 right-2 bg-amber-500 text-zinc-950 text-[11px] font-semibold px-2 py-0.5 rounded-md">
                          Nova
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-36 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 flex items-center justify-center text-zinc-500 text-xs">
                      Nenhuma foto enviada
                    </div>
                  )}

                  <label className="w-full cursor-pointer bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 text-center transition-colors">
                    {temNovo
                      ? "Trocar imagem selecionada"
                      : previews[tipo]
                        ? "Substituir foto"
                        : "Selecionar imagem"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(tipo, e.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                </div>
              );
            })}
          </div>

          {erroImagens && (
            <p
              role="alert"
              className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-3.5 py-2.5"
            >
              {erroImagens}
            </p>
          )}

          {sucessoImagens && (
            <p
              role="status"
              className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/70 rounded-xl px-3.5 py-2.5"
            >
              {sucessoImagens}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleUploadImagens}
              disabled={uploadingImages || qtdImagensPendentes === 0}
              className="w-full sm:w-auto bg-zinc-100 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors disabled:cursor-not-allowed"
            >
              {uploadingImages
                ? "Enviando imagens..."
                : "Enviar imagens selecionadas"}
            </button>
          </div>
        </section>

        {/* Formulário de Textos, Contatos e Aparência */}
        <form onSubmit={handleSave} className="space-y-6">
          {/* Apresentação */}
          <section className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Apresentação e história
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Textos exibidos logo na entrada do site para receber seus
                clientes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="hero-title"
                  className="text-xs font-medium text-zinc-400"
                >
                  Título principal (Hero)
                </label>
                <input
                  id="hero-title"
                  type="text"
                  placeholder="Ex: Tradição e estilo no seu corte"
                  value={formData.hero_title}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero_title: e.target.value,
                    }))
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="hero-subtitle"
                  className="text-xs font-medium text-zinc-400"
                >
                  Subtítulo (Hero)
                </label>
                <input
                  id="hero-subtitle"
                  type="text"
                  placeholder="Ex: Agende seu horário em segundos sem precisar ligar."
                  value={formData.hero_subtitle}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      hero_subtitle: e.target.value,
                    }))
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="about-text"
                className="text-xs font-medium text-zinc-400"
              >
                Sobre a barbearia
              </label>
              <textarea
                id="about-text"
                rows={4}
                placeholder="Conte brevemente sobre o espaço, os profissionais e o atendimento da casa..."
                value={formData.about_text}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    about_text: e.target.value,
                  }))
                }
                className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl resize-y outline-none focus:border-amber-500"
              />
            </div>
          </section>

          {/* Contatos e Endereço */}
          <section className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Contatos e localização
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Facilite para o cliente chamar no WhatsApp ou chegar até a sua
                porta.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="whatsapp-numero"
                  className="text-xs font-medium text-zinc-400"
                >
                  WhatsApp (DDD + número)
                </label>
                <input
                  id="whatsapp-numero"
                  type="text"
                  inputMode="numeric"
                  placeholder="Ex: 5511999999999"
                  value={formData.whatsapp_url}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      whatsapp_url: e.target.value,
                    }))
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500 tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="email-contato"
                  className="text-xs font-medium text-zinc-400"
                >
                  E-mail de contato
                </label>
                <input
                  id="email-contato"
                  type="email"
                  placeholder="contato@suabarbearia.com"
                  value={formData.email_contato}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      email_contato: e.target.value,
                    }))
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="instagram-url"
                  className="text-xs font-medium text-zinc-400"
                >
                  Link do Instagram
                </label>
                <input
                  id="instagram-url"
                  type="text"
                  placeholder="https://instagram.com/suabarbearia"
                  value={formData.instagram_url}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      instagram_url: e.target.value,
                    }))
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500"
                />
              </div>

              <AddressSearch
                value={formData.endereco_texto}
                onChange={(endereco, embedUrl) =>
                  setFormData((prev) => ({
                    ...prev,
                    endereco_texto: endereco,
                    mapa_embed_url: embedUrl,
                  }))
                }
              />
            </div>
          </section>

          {/* Aparência e prévia ao vivo */}
          <section className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  Aparência do site
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Escolha o tema e as cores principais da sua página pública.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    primary_color: COR_PRIMARIA_PADRAO,
                    secondary_color: COR_SECUNDARIA_PADRAO,
                  }))
                }
                className="text-xs font-medium text-zinc-400 hover:text-zinc-200 underline underline-offset-4"
              >
                Restaurar cores padrão
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-zinc-400 block">
                    Tema da página
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["dark", "light"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, theme: t }))
                        }
                        className={`py-2.5 px-4 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                          formData.theme === t
                            ? "border-amber-500 bg-amber-500/15 text-zinc-100"
                            : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                        }`}
                      >
                        {t === "dark" ? "Escuro" : "Claro"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="cor-primaria"
                      className="text-xs font-medium text-zinc-400 block"
                    >
                      Cor principal (botões e destaques)
                    </label>
                    <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2">
                      <input
                        id="cor-primaria"
                        type="color"
                        value={formData.primary_color}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            primary_color: e.target.value,
                          }))
                        }
                        className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 outline-none shrink-0"
                      />
                      <span className="text-xs text-zinc-300 font-mono uppercase">
                        {formData.primary_color}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="cor-secundaria"
                      className="text-xs font-medium text-zinc-400 block"
                    >
                      Cor secundária (detalhes)
                    </label>
                    <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2">
                      <input
                        id="cor-secundaria"
                        type="color"
                        value={formData.secondary_color}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            secondary_color: e.target.value,
                          }))
                        }
                        className="w-8 h-8 rounded cursor-pointer bg-transparent border-0 outline-none shrink-0"
                      />
                      <span className="text-xs text-zinc-300 font-mono uppercase">
                        {formData.secondary_color}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Prévia rápida */}
              <div className="lg:col-span-5 space-y-1.5">
                <span className="text-xs font-medium text-zinc-400 block">
                  Prévia visual
                </span>
                <div
                  className={`rounded-2xl border p-5 transition-colors ${
                    isTemaClaro
                      ? "bg-zinc-50 border-zinc-200 text-zinc-900"
                      : "bg-zinc-950 border-zinc-800 text-zinc-100"
                  }`}
                >
                  <p
                    className="text-xs font-semibold"
                    style={{ color: formData.secondary_color }}
                  >
                    {slug}
                  </p>
                  <p className="text-base font-semibold mt-1 line-clamp-1">
                    {formData.hero_title.trim() || "Sua barbearia com hora marcada"}
                  </p>
                  <p
                    className={`text-xs mt-1 line-clamp-2 ${
                      isTemaClaro ? "text-zinc-600" : "text-zinc-400"
                    }`}
                  >
                    {formData.hero_subtitle.trim() ||
                      "Escolha o serviço, o profissional e reserve em segundos."}
                  </p>
                  <span
                    className="inline-block mt-4 text-xs font-semibold px-4 py-2 rounded-lg text-zinc-950"
                    style={{ backgroundColor: formData.primary_color }}
                  >
                    Agendar horário
                  </span>
                </div>
              </div>
            </div>
          </section>

          {erroForm && (
            <p
              role="alert"
              className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-4 py-3"
            >
              {erroForm}
            </p>
          )}

          {sucessoForm && (
            <p
              role="status"
              className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/70 rounded-xl px-4 py-3"
            >
              {sucessoForm}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={salvandoTextos}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold px-7 py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              {salvandoTextos
                ? "Publicando..."
                : "Publicar alterações no site"}
            </button>
          </div>
        </form>
      </div>
    </PlanGate>
  );
}