import { DashboardWelcome } from "./DashboardWelcome";
import { DashboardReport } from "./DashboardReport";
import { CopyLinkBanner } from "./CopyLinkBanner";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 flex flex-col gap-6 sm:gap-8">
        <DashboardWelcome slug={slug} />
        <CopyLinkBanner slug={slug} />
        <DashboardReport slug={slug} />
      </div>
    </main>
  );
}