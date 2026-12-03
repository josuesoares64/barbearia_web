import type { Metadata } from "next";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = {
  title: "Produtos",
};

export default async function ProdutosPage({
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
            Produtos e estoque
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Cadastre pomadas, óleos, bebidas e outros itens vendidos na sua
            barbearia.
          </p>
        </header>

        <ProductForm slug={slug} />
      </div>
    </main>
  );
}