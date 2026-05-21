import { Suspense } from "react";
import AgendamentoContent from "@/app/components/booking/AgendamentoContent";

async function getCustomization(slug: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/customization`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function AgendamentoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const customization = await getCustomization(slug);

  const theme = customization?.theme || "dark";
  const primaryColor = customization?.primary_color || "#F59E0B";
  const secondaryColor = customization?.secondary_color || "#D97706";

  return (
    <main
      className={
        theme === "dark" ? "min-h-screen bg-zinc-950" : "min-h-screen bg-white"
      }
      style={
        {
          "--color-primary": primaryColor,
          "--color-secondary": secondaryColor,
        } as React.CSSProperties
      }
    >
      <Suspense fallback={<div>Carregando...</div>}>
        <AgendamentoContent theme={theme} />
      </Suspense>
    </main>
  );
}