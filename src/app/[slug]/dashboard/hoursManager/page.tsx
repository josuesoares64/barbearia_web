import type { Metadata } from "next";
import { HoursManager } from "../HoursManager";

export const metadata: Metadata = {
  title: "Horários de funcionamento",
};

export default async function HorariosFuncionamentoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 flex flex-col gap-6 sm:gap-8">
        <header className="border-b border-zinc-800/80 pb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-100 tracking-tight">
            Horários de funcionamento
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Defina em quais dias e turnos a barbearia atende. Para intervalo de
            almoço, cadastre dois turnos no mesmo dia.
          </p>
        </header>

        <HoursManager slug={slug} />
      </div>
    </main>
  );
}