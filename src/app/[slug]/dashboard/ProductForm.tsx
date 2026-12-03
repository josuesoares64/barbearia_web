"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { PlanGate } from "@/app/components/PlanGate";
import { useAuth } from "@/contexts/AuthContext";

export interface Product {
  id: string;
  name: string;
  price: string;
  stock_quantity: number;
  is_active: boolean;
}

function parsearPrecoParaNumero(valor: string): number {
  const limpo = valor.trim().replace(/[R$\s]/g, "");
  if (!limpo) return NaN;

  // Formato brasileiro com vírgula decimal (ex: "1.250,50" ou "45,00")
  if (limpo.includes(",")) {
    return Number(limpo.replace(/\./g, "").replace(",", "."));
  }

  // Formato numérico com ponto decimal (ex: "45.00")
  return Number(limpo);
}

function formatarPrecoParaInput(valor: string | number): string {
  const numero = Number(String(valor ?? "").replace(",", "."));
  if (!Number.isFinite(numero)) return "";
  return numero.toFixed(2).replace(".", ",");
}

function formatarMoedaBr(valor: string | number): string {
  const numero = Number(String(valor ?? "0").replace(",", "."));
  if (!Number.isFinite(numero)) return "R$ 0,00";
  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function ProductForm({ slug }: { slug: string }) {
  const { user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [produtoParaExcluir, setProdutoParaExcluir] = useState<Product | null>(
    null,
  );

  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock_quantity: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const isEditing = editingId !== null;

  const isOwner = user?.role?.toLowerCase() === "dono";
  const planoAtual = (user?.plan || "trial") as
    | "trial"
    | "starter"
    | "pro"
    | "premium";

  const fetchProducts = useCallback(async () => {
    if (!slug) return;
    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/products`,
      );
      if (!res.ok) throw new Error("Falha ao carregar produtos.");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setErro("Não foi possível carregar os produtos agora.");
    } finally {
      setCarregandoLista(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetForm = () => {
    setFormData({ name: "", price: "", stock_quantity: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;

    setErro("");
    setSucesso("");

    const nomeLimpo = formData.name.trim();
    const precoNumero = parsearPrecoParaNumero(formData.price);
    const estoqueNumero = Number.parseInt(formData.stock_quantity, 10);

    if (!nomeLimpo) {
      setErro("Informe o nome do produto.");
      return;
    }

    if (!Number.isFinite(precoNumero) || precoNumero <= 0) {
      setErro("Informe um preço válido maior que zero (ex: 45,00).");
      return;
    }

    if (!Number.isFinite(estoqueNumero) || estoqueNumero < 0) {
      setErro("A quantidade em estoque deve ser 0 ou maior.");
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        name: nomeLimpo,
        price: precoNumero.toFixed(2),
        stock_quantity: estoqueNumero,
      };

      const url =
        isEditing && editingId
          ? `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/products/${editingId}`
          : `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/products`;

      const res = await fetchWithAuth(url, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.message || "Não foi possível salvar o produto.",
        );
      }

      const editandoAgora = isEditing;
      resetForm();
      await fetchProducts();
      setSucesso(
        editandoAgora
          ? "Produto atualizado com sucesso."
          : "Produto adicionado ao catálogo.",
      );
      setTimeout(() => setSucesso(""), 3000);
    } catch (err: unknown) {
      setErro(
        err instanceof Error ? err.message : "Erro inesperado ao salvar.",
      );
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = async () => {
    if (!produtoParaExcluir) return;
    const id = produtoParaExcluir.id;
    setDeletingId(id);
    setErro("");

    try {
      const res = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_URL}/barbershops/${slug}/products/${id}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Falha ao excluir produto.");

      if (editingId === id) {
        resetForm();
      }
      setProdutoParaExcluir(null);
      await fetchProducts();
    } catch {
      setErro("Não foi possível excluir este produto. Tente novamente.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (product: Product) => {
    setErro("");
    setSucesso("");
    setFormData({
      name: product.name,
      price: formatarPrecoParaInput(product.price),
      stock_quantity: String(product.stock_quantity ?? 0),
    });
    setEditingId(product.id);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const produtosFiltrados = products.filter((p) =>
    p.name.toLowerCase().includes(busca.trim().toLowerCase()),
  );

  const estoqueCritico = products.filter(
    (p) => (p.stock_quantity ?? 0) <= 3,
  ).length;

  return (
    <PlanGate
      planoAtual={planoAtual}
      planoNecessario="pro"
      titulo="Controle de produtos disponível no plano Pro"
      descricao="Cadastre seus itens de prateleira, controle o preço de venda e saiba antes quando algum produto está acabando."
    >
      <div className="flex flex-col gap-8">
        {/* Formulário (apenas dono) */}
        {isOwner && (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-zinc-100">
                  {isEditing ? "Editar produto" : "Novo produto"}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {isEditing
                    ? "Atualize os dados do item selecionado."
                    : "Preencha as informações para incluir no estoque da barbearia."}
                </p>
              </div>

              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-zinc-400 hover:text-zinc-100 px-3 py-1.5 border border-zinc-800 rounded-lg transition-colors"
                >
                  Cancelar edição
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6 flex flex-col gap-1.5">
                <label
                  htmlFor="produto-nome"
                  className="text-xs font-medium text-zinc-400"
                >
                  Nome do produto
                </label>
                <input
                  id="produto-nome"
                  type="text"
                  placeholder="Ex: Pomada Modeladora Matte 150g"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="md:col-span-3 flex flex-col gap-1.5">
                <label
                  htmlFor="produto-preco"
                  className="text-xs font-medium text-zinc-400"
                >
                  Preço de venda (R$)
                </label>
                <input
                  id="produto-preco"
                  type="text"
                  inputMode="decimal"
                  placeholder="45,00"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 tabular-nums"
                  required
                />
              </div>

              <div className="md:col-span-3 flex flex-col gap-1.5">
                <label
                  htmlFor="produto-estoque"
                  className="text-xs font-medium text-zinc-400"
                >
                  Quantidade em estoque
                </label>
                <input
                  id="produto-estoque"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="10"
                  value={formData.stock_quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      stock_quantity: e.target.value,
                    })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 tabular-nums"
                  required
                />
              </div>
            </div>

            {erro && (
              <p
                role="alert"
                className="text-sm text-rose-300 bg-rose-950/40 border border-rose-900/70 rounded-xl px-3.5 py-2.5"
              >
                {erro}
              </p>
            )}

            {sucesso && (
              <p
                role="status"
                className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/70 rounded-xl px-3.5 py-2.5"
              >
                {sucesso}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={salvando}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                {salvando
                  ? "Salvando..."
                  : isEditing
                    ? "Salvar alterações"
                    : "Adicionar produto"}
              </button>
            </div>
          </form>
        )}

        {/* Catálogo / Estoque */}
        <section aria-label="Lista de produtos" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-base font-semibold text-zinc-100">
                Catálogo cadastrado
              </h2>
              <span className="text-xs text-zinc-400 tabular-nums">
                {products.length}{" "}
                {products.length === 1 ? "item" : "itens"}
                {estoqueCritico > 0 && (
                  <>
                    {" · "}
                    <span className="text-amber-400">
                      {estoqueCritico}{" "}
                      {estoqueCritico === 1
                        ? "com estoque baixo"
                        : "com estoque baixo"}
                    </span>
                  </>
                )}
              </span>
            </div>

            {products.length > 0 && (
              <input
                type="text"
                placeholder="Filtrar por nome..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full sm:w-64 bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            )}
          </div>

          {carregandoLista ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 bg-zinc-900/50 border border-zinc-800/80 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : produtosFiltrados.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl px-6 py-12 text-center">
              <p className="text-sm font-medium text-zinc-300">
                {busca.trim()
                  ? "Nenhum produto encontrado para essa busca"
                  : "Nenhum produto cadastrado ainda"}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                {busca.trim()
                  ? "Tente buscar por outro termo ou limpe o campo acima."
                  : "Cadastre pomadas, óleos ou bebidas que você vende no balcão."}
              </p>
            </div>
          ) : (
            <div className="bg-zinc-900/60 border border-zinc-800/90 rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
              {produtosFiltrados.map((p) => {
                const qtd = Number(p.stock_quantity ?? 0);
                const semEstoque = qtd === 0;
                const estoqueBaixo = qtd > 0 && qtd <= 3;

                return (
                  <div
                    key={p.id}
                    className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      editingId === p.id
                        ? "bg-amber-500/5"
                        : "hover:bg-zinc-800/30"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100 truncate">
                        {p.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs mt-1 tabular-nums">
                        <span className="text-amber-400 font-semibold">
                          {formatarMoedaBr(p.price)}
                        </span>
                        <span className="text-zinc-600">·</span>
                        <span
                          className={
                            semEstoque
                              ? "text-rose-400 font-medium"
                              : estoqueBaixo
                                ? "text-amber-400 font-medium"
                                : "text-zinc-400"
                          }
                        >
                          {semEstoque
                            ? "Sem estoque"
                            : `${qtd} ${qtd === 1 ? "unidade" : "unidades"} em estoque`}
                        </span>
                      </div>
                    </div>

                    {isOwner && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEdit(p)}
                          className="text-xs font-medium text-zinc-200 hover:text-amber-400 bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setProdutoParaExcluir(p)}
                          disabled={deletingId === p.id}
                          className="text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 border border-rose-900/40 hover:border-rose-800 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {deletingId === p.id ? "Excluindo..." : "Excluir"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Modal de confirmação de exclusão */}
      {produtoParaExcluir && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-excluir-produto-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => {
            if (!deletingId) setProdutoParaExcluir(null);
          }}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="modal-excluir-produto-titulo"
              className="text-base font-semibold text-zinc-100"
            >
              Excluir produto?
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5">
              Tem certeza que deseja remover{" "}
              <span className="text-zinc-200 font-medium">
                {produtoParaExcluir.name}
              </span>{" "}
              do catálogo?
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setProdutoParaExcluir(null)}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={confirmarExclusao}
                className="px-4 py-2 text-sm font-semibold bg-rose-500 hover:bg-rose-400 text-zinc-950 rounded-xl transition-colors disabled:opacity-50"
              >
                {deletingId ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PlanGate>
  );
}