"use client";

import { useState, useEffect, useRef } from "react";

interface Suggestion {
  place_id: string | number;
  display_name: string;
  lat: string;
  lon: string;
}

interface Props {
  value: string;
  onChange: (endereco: string, embedUrl: string) => void;
}

function extrairNumeroInicial(endereco: string): string {
  const partes = endereco
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const ultima = partes[partes.length - 1] ?? "";
  if (/^(\d+[A-Za-z]?|S\/N)$/i.test(ultima)) {
    return ultima;
  }
  const match = endereco.match(/,\s*(\d+[A-Za-z]?)\s*(?:[,—-]|$)/);
  return match ? match[1] : "";
}

function montarEmbedUrl(lat: string, lon: string): string {
  const lonNum = parseFloat(lon);
  const latNum = parseFloat(lat);
  if (!Number.isFinite(lonNum) || !Number.isFinite(latNum)) return "";

  const delta = 0.005;
  const bbox = `${lonNum - delta},${latNum - delta},${lonNum + delta},${latNum + delta}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
}

export function AddressSearch({ value, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [numero, setNumero] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [semResultados, setSemResultados] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] =
    useState<Suggestion | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const ultimoValorEmitidoRef = useRef<string | null>(null);

  // Fecha a lista ao clicar fora ou pressionar Esc
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Limpa debounce e requisição pendente ao desmontar
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  // Sincroniza apenas quando o valor externo muda (ex: carregado do banco)
  useEffect(() => {
    if (value === ultimoValorEmitidoRef.current) return;
    if (!value) {
      setQuery("");
      setNumero("");
      return;
    }

    setNumero(extrairNumeroInicial(value));
    setQuery(value.split(",")[0]?.trim() || value);
  }, [value]);

  const buscarSugestoes = (texto: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();
    setSemResultados(false);

    const termo = texto.trim();
    if (termo.length < 4) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(termo)}&limit=5&addressdetails=1`,
          {
            headers: { "Accept-Language": "pt-BR" },
            signal: controller.signal,
          },
        );
        if (!res.ok) throw new Error();
        const data: Suggestion[] = await res.json();
        const lista = Array.isArray(data) ? data : [];
        setSuggestions(lista);
        setSemResultados(lista.length === 0);
        setOpen(true);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        setSuggestions([]);
        setSemResultados(false);
      } finally {
        setLoading(false);
      }
    }, 450);
  };

  const emitirEndereco = (enderecoFinal: string, embedUrl: string) => {
    ultimoValorEmitidoRef.current = enderecoFinal;
    onChange(enderecoFinal, embedUrl);
  };

  const montarEndereco = (suggestion: Suggestion, num: string) => {
    const partes = suggestion.display_name
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    const enderecoBase = partes.slice(0, 3).join(", ");
    const numLimpo = num.trim();
    const enderecoFinal = numLimpo
      ? `${enderecoBase}, ${numLimpo}`
      : enderecoBase;

    emitirEndereco(
      enderecoFinal,
      montarEmbedUrl(suggestion.lat, suggestion.lon),
    );
  };

  const handleSelect = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion);
    setQuery(suggestion.display_name.split(",")[0]?.trim() || "");
    setSuggestions([]);
    setSemResultados(false);
    setOpen(false);
    montarEndereco(suggestion, numero);
  };

  const handleNumeroChange = (num: string) => {
    setNumero(num);
    if (selectedSuggestion) {
      montarEndereco(selectedSuggestion, num);
    }
  };

  const usarEnderecoManual = () => {
    const texto = query.trim();
    if (!texto) return;
    const numLimpo = numero.trim();
    const enderecoFinal = numLimpo ? `${texto}, ${numLimpo}` : texto;
    emitirEndereco(enderecoFinal, "");
    setOpen(false);
    setSemResultados(false);
  };

  return (
    <div ref={wrapperRef} className="flex flex-col gap-1.5">
      <label
        htmlFor="endereco-barbearia"
        className="text-xs font-medium text-zinc-400"
      >
        Endereço da barbearia
      </label>

      {/* Campo de busca */}
      <div className="relative">
        <input
          id="endereco-barbearia"
          type="text"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setSelectedSuggestion(null);
            if (!val.trim()) {
              emitirEndereco("", "");
            }
            buscarSugestoes(val);
          }}
          onFocus={() => {
            if (suggestions.length > 0 || semResultados) {
              setOpen(true);
            }
          }}
          placeholder="Digite a rua e cidade (ex: Rua das Flores, Fortaleza)"
          autoComplete="off"
          className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 pr-9 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500"
        />

        {loading && (
          <div
            aria-hidden="true"
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Lista de sugestões */}
        {open && (suggestions.length > 0 || semResultados) && (
          <div className="absolute z-40 w-full bg-zinc-900 border border-zinc-700/90 rounded-xl overflow-hidden shadow-2xl mt-1.5">
            {suggestions.length > 0 ? (
              <ul role="listbox" className="divide-y divide-zinc-800/80">
                {suggestions.map((s) => (
                  <li key={s.place_id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(s)}
                      className="w-full text-left px-3.5 py-2.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors leading-relaxed"
                    >
                      {s.display_name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-3.5 space-y-2.5">
                <p className="text-xs text-zinc-400">
                  Não encontramos essa rua no mapa. Você pode usar o endereço
                  digitado mesmo assim.
                </p>
                <button
                  type="button"
                  onClick={usarEnderecoManual}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-4"
                >
                  Usar &ldquo;{query.trim()}&rdquo;
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Campo de número */}
      {selectedSuggestion && (
        <div className="pt-1">
          <label
            htmlFor="endereco-numero"
            className="text-xs font-medium text-zinc-400 mb-1 block"
          >
            Número / complemento
          </label>
          <input
            id="endereco-numero"
            type="text"
            value={numero}
            onChange={(e) => handleNumeroChange(e.target.value)}
            placeholder="Ex: 123, Sala 2 ou S/N"
            className="w-full bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 rounded-xl outline-none focus:border-amber-500"
          />
        </div>
      )}

      {/* Preview do endereço salvo */}
      {value && !open && (
        <p className="text-xs text-zinc-400 pt-0.5 leading-relaxed">
          <span className="text-zinc-500">Salvo:</span> {value}
        </p>
      )}
    </div>
  );
}