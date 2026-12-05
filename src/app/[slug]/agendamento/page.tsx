import { cache, Suspense } from "react";
import type { Metadata } from "next";
import AgendamentoContent from "@/app/components/booking/AgendamentoContent";

const getBarbershop = cache(async (slug: string) => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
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
  } catch {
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
    getBarbershop(slug),
    getCustomization(slug),
  ]);

  if (!shop?.name) {
    return {
      title: "Agendar horário",
    };
  }

  const titulo = `Agendar horário — ${shop.name}`;
  const descricao =
    customization?.hero_subtitle ||
    `Escolha o serviço, o profissional e reserve seu horário na ${shop.name} sem esperar.`;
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

function AgendamentoSkeleton({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  const boxClass = isDark
    ? "bg-zinc-900/60 border-zinc-800/80"
    : "bg-zinc-100 border-zinc-200";

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className={`h-16 rounded-2xl border animate-pulse ${boxClass}`} />
      <div className={`h-64 rounded-2xl border animate-pulse ${boxClass}`} />
      <div className={`h-44 rounded-2xl border animate-pulse ${boxClass}`} />
    </div>
  );
}

export default async function AgendamentoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const customization = await getCustomization(slug);

  const theme: "dark" | "light" =
    customization?.theme === "light" ? "light" : "dark";
  const primaryColor = customization?.primary_color || "#F59E0B";
  const secondaryColor = customization?.secondary_color || "#D97706";

  return (
    <main
      className={
        theme === "dark"
          ? "min-h-screen bg-zinc-950 text-zinc-100"
          : "min-h-screen bg-white text-zinc-900"
      }
      style={
        {
          "--color-primary": primaryColor,
          "--color-secondary": secondaryColor,
        } as React.CSSProperties
      }
    >
      <Suspense fallback={<AgendamentoSkeleton theme={theme} />}>
        <AgendamentoContent theme={theme} />
      </Suspense>
    </main>
  );
}