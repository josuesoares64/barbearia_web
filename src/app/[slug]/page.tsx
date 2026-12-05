import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Hero from "../components/sections/Hero";
import Servicos from "../components/sections/servicos";
import Sobre from "../components/sections/Sobre";
import Localizacao from "../components/sections/localizacao";
import PerguntasFrequentes from "../components/sections/PerguntasFrequentes";
import { ProductList } from "../components/sections/ProductList";

const getBarbershopData = cache(async (slug: string) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Erro ao buscar barbearia:", error);
    return null;
  }
});

const getCustomization = cache(async (slug: string) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/customization`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Erro ao buscar customização:", error);
    return null;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [shop, customization] = await Promise.all([
    getBarbershopData(slug),
    getCustomization(slug),
  ]);

  if (!shop?.id) {
    return {
      title: "Barbearia não encontrada",
    };
  }

  const titulo = customization?.hero_title || shop.name;
  const descricao =
    customization?.hero_subtitle ||
    `Agende seu horário online na ${shop.name} de forma rápida e sem espera.`;
  const imagem = customization?.banner_url || customization?.logo_url;

  return {
    title: {
      absolute: titulo,
    },
    description: descricao,
    openGraph: {
      title: titulo,
      description: descricao,
      type: "website",
      locale: "pt_BR",
      ...(imagem ? { images: [{ url: imagem }] } : {}),
    },
  };
}

export default async function BarbershopPublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [shop, customization] = await Promise.all([
    getBarbershopData(slug),
    getCustomization(slug),
  ]);

  if (!shop || !shop.id) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 px-6 text-center">
        <p className="text-xs font-medium text-amber-400 mb-2">Erro 404</p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Não encontramos esta barbearia
        </h1>
        <p className="text-sm text-zinc-400 mt-2 max-w-md">
          O endereço <span className="font-mono text-zinc-300">/{slug}</span>{" "}
          não existe ou foi alterado. Confira o link recebido e tente novamente.
        </p>
        <Link
          href="/"
          className="mt-6 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 px-5 py-2.5 rounded-xl transition-colors"
        >
          Voltar para a página inicial
        </Link>
      </main>
    );
  }

  const plano = String(shop.plan || "trial").toLowerCase();
  if (!["pro", "premium"].includes(plano)) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 px-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mb-5">
          <svg
            className="w-5 h-5 text-amber-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="4"
              width="18"
              height="18"
              rx="2"
              strokeWidth={1.6}
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.6}
              d="M16 2v4M8 2v4M3 10h18"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
          {shop.name}
        </h1>
        <p className="text-zinc-400 text-sm mt-2 max-w-sm leading-relaxed">
          A vitrine completa desta unidade ainda não está ativa, mas você já
          pode escolher o serviço e marcar seu horário online.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${slug}/agendamento`}
            className="text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 px-6 py-2.5 rounded-xl transition-colors"
          >
            Agendar horário
          </Link>
        </div>
      </main>
    );
  }

  const theme = customization?.theme === "light" ? "light" : "dark";

  return (
    <main
      className={
        theme === "dark"
          ? "bg-zinc-950 text-zinc-100 min-h-screen"
          : "bg-white text-zinc-900 min-h-screen"
      }
      style={
        {
          "--color-primary": customization?.primary_color || "#F59E0B",
          "--color-secondary": customization?.secondary_color || "#D97706",
        } as React.CSSProperties
      }
    >
      <Hero
        title={customization?.hero_title || shop.name}
        subtitle={customization?.hero_subtitle}
        banner={customization?.banner_url}
        slug={slug}
        theme={theme}
      />

      <Sobre
        text={customization?.about_text}
        shopName={shop.name}
        aboutImage={customization?.about_url}
        theme={theme}
      />

      <Servicos slug={slug} theme={theme} />

      {/* <PerguntasFrequentes /> */}

      <Localizacao
        address={shop.address}
        endereco_texto={customization?.endereco_texto}
        mapLink={customization?.google_maps_link}
        mapa_embed_url={customization?.mapa_embed_url}
        phone={shop.phone}
        instagram={customization?.instagram_url}
        whatsapp={customization?.whatsapp_url}
        hours={shop.hours}
        theme={theme}
      />

      <ProductList slug={slug} theme={theme} />
    </main>
  );
}