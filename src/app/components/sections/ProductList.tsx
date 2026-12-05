"use client";

import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  price: string | number;
  stock_quantity: number;
  is_active: boolean;
}

function formatarMoeda(valor: string | number): string {
  const num = Number(String(valor ?? 0).replace(",", "."));
  if (!Number.isFinite(num)) return "R$ 0,00";
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function ProductList({
  slug,
  theme = "dark",
}: {
  slug: string;
  theme?: "dark" | "light";
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const isDark = theme === "dark";

  const sectionBg = isDark
    ? "bg-zinc-950 text-zinc-100 border-t border-zinc-900"
    : "bg-zinc-50 text-zinc-900 border-t border-zinc-200/80";
  const heading = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-600";
  const cardBg = isDark
    ? "bg-zinc-900/60 border-zinc-800/90 hover:bg-zinc-900"
    : "bg-white border-zinc-200 hover:border-zinc-300";
  const nameText = isDark ? "text-zinc-100" : "text-zinc-900";
  const divider = isDark ? "border-zinc-800/80" : "border-zinc-100";

  useEffect(() => {
    if (!slug) return;
    let ativo = true;

    async function loadProducts() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/products`,
        );
        if (!res.ok) return;
        const data = await res.json();
        const lista = Array.isArray(data) ? data : [];
        const ativos = lista.filter((p: Product) => p.is_active);
        if (ativo) setProducts(ativos);
      } catch (err) {
        console.error("Erro ao carregar produtos:", err);
      } finally {
        if (ativo) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      ativo = false;
    };
  }, [slug]);

  if (loading || products.length === 0) return null;

  return (
    <section id="produtos" className={`w-full py-20 lg:py-24 px-6 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p
              className="text-xs sm:text-sm font-semibold tracking-wide mb-2"
              style={{ color: "var(--color-primary, #F59E0B)" }}
            >
              Vitrine da barbearia
            </p>
            <h2
              className={`font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight ${heading}`}
            >
              Produtos disponíveis
            </h2>
          </div>

          <p className={`text-sm max-w-md ${subText}`}>
            Itens selecionados pelos nossos barbeiros para você levar e manter o
            visual em casa. Retirada no balcão.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => {
            const qtd = Number(product.stock_quantity ?? 0);
            const esgotado = qtd <= 0;
            const poucasUnidades = qtd > 0 && qtd <= 3;

            return (
              <div
                key={product.id}
                className={`border rounded-2xl p-6 flex flex-col justify-between transition-colors duration-200 ${cardBg} ${
                  esgotado ? "opacity-75" : ""
                }`}
              >
                <div>
                  <h3
                    className={`font-[family-name:var(--font-display)] font-semibold text-lg leading-snug ${nameText}`}
                  >
                    {product.name}
                  </h3>
                  <p
                    className="font-bold text-2xl tracking-tight tabular-nums mt-3"
                    style={{ color: "var(--color-primary, #F59E0B)" }}
                  >
                    {formatarMoeda(product.price)}
                  </p>
                </div>

                <div
                  className={`mt-5 pt-4 border-t ${divider} flex items-center justify-between text-xs`}
                >
                  {esgotado ? (
                    <span className="text-rose-400 font-medium">
                      Indisponível no momento
                    </span>
                  ) : poucasUnidades ? (
                    <span className="text-amber-400 font-medium tabular-nums">
                      Últimas {qtd} {qtd === 1 ? "unidade" : "unidades"}
                    </span>
                  ) : (
                    <span className={subText}>Disponível no balcão</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}