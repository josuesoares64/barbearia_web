import Hero from "../components/sections/Hero";
import Servicos from "../components/sections/servicos";
import Sobre from "../components/sections/Sobre";
import Localizacao from "../components/sections/localizacao";
import PerguntasFrequentes from "../components/sections/PerguntasFrequentes";
import { ProductList } from "../components/sections/ProductList";

async function getBarbershopData(slug: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}`,
      {
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Erro ao buscar barbearia:", error);
    return null;
  }
}

async function getCustomization(slug: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/customization`,
      {
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Erro ao buscar customização:", error);
    return null;
  }
}

export default async function Home({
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
      <div className="h-screen flex flex-col items-center justify-center bg-black text-white p-5 text-center">
        <h1 className="text-4xl font-black uppercase mb-2">404</h1>
        <p className="uppercase font-bold text-zinc-500">
          Barbearia "{slug}" não encontrada.
        </p>
        <a href="/" className="mt-6 text-amber-500 underline text-sm">
          Voltar para a página inicial
        </a>
      </div>
    );
  }

  if (!["pro", "premium"].includes(shop.plan || "trial")) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-black text-white p-5 text-center">
        <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6">
          <span className="text-3xl">🔒</span>
        </div>
        <h1 className="text-2xl font-black uppercase mb-2">
          Página não disponível
        </h1>
        <p className="text-zinc-500 text-sm max-w-xs">
          Esta página pública ainda não foi ativada. Entre em contato com o
          estabelecimento.
        </p>
      </div>
    );
  }

  const theme = customization?.theme || "dark";
  return (
    <main
      className={
        theme === "dark" ? "bg-zinc-950 min-h-screen" : "bg-white min-h-screen"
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

      <ProductList slug={slug}  theme={theme} />
    </main>
  );
}
