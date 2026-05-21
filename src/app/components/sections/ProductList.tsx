"use client";
import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  price: string;
  stock_quantity: number;
  is_active: boolean;
}

export function ProductList({ slug, theme = "dark" }: { slug: string; theme?: "dark" | "light" }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const isDark = theme === "dark";

  const sectionBg  = isDark ? ""              : "";
  const heading    = isDark ? "text-white"    : "text-zinc-900";
  const subText    = isDark ? "text-zinc-400" : "text-zinc-500";
  const cardBg     = isDark
    ? "bg-gradient-to-b from-zinc-900 to-zinc-950 border-zinc-800"
    : "bg-gradient-to-b from-white to-zinc-50 border-zinc-200";
  const nameText   = isDark ? "text-white"    : "text-zinc-900";
  const stockText  = isDark ? "text-zinc-400" : "text-zinc-500";

  useEffect(() => {
    if (!slug) return;

    async function loadProducts() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/products`
        );
        const data = await res.json();
        const ativos = data.filter((p: Product) => p.is_active);
        setProducts(ativos);
      } catch (err) {
        console.error("Erro ao carregar produtos", err);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [slug]);

  if (loading || products.length === 0) return null;

  return (
    <section className="w-full py-20 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mb-10">
          <h2 className={`font-bold text-2xl ${heading}`}>
            Produtos disponíveis
          </h2>
          <p className={`text-sm mt-1 ${subText}`}>
            Itens disponíveis para compra no estabelecimento
          </p>
        </div>

        <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
          {products.map((product) => (
            <div
              key={product.id}
              className={`border rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 ${cardBg}`}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor =
                  "color-mix(in srgb, var(--color-primary) 40%, transparent)")
              }
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "")}
            >
              <div>
                <h3 className={`font-semibold text-base leading-tight ${nameText}`}>
                  {product.name}
                </h3>
                <p className="font-bold text-lg mt-2" style={{ color: "var(--color-primary)" }}>
                  R$ {Number(product.price).toFixed(2)}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className={`text-xs ${stockText}`}>
                  Estoque: {product.stock_quantity}
                </span>
                {product.stock_quantity === 0 && (
                  <span className="text-xs text-red-500 font-bold uppercase">
                    Indisponível
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}