"use client";

interface HourEntry {
  weekday?: number | string;
  day_of_week?: number | string;
  open_time?: string;
  close_time?: string;
}

interface LocalizacaoProps {
  address: string;
  endereco_texto?: string;
  mapLink?: string;
  mapa_embed_url?: string;
  phone: string;
  instagram?: string;
  whatsapp?: string;
  hours?: HourEntry[];
  theme?: "dark" | "light";
}

const DIAS_SEMANA = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

// Ordem comercial (Segunda = 1 ... Domingo = 0 no final)
const ORDEM_COMERCIAL: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  0: 7,
};

function formatarResumoDias(hours?: HourEntry[]): string {
  if (!hours || hours.length === 0) return "Consulte os horários no agendamento";

  const indicesUnicos = Array.from(
    new Set(
      hours
        .map((h) => Number(h.weekday ?? h.day_of_week))
        .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6),
    ),
  ).sort((a, b) => (ORDEM_COMERCIAL[a] ?? 99) - (ORDEM_COMERCIAL[b] ?? 99));

  if (indicesUnicos.length === 0) {
    return "Consulte os horários no agendamento";
  }

  if (indicesUnicos.length === 1) {
    return `Atendimento aos ${DIAS_SEMANA[indicesUnicos[0]]}`;
  }

  // Verifica se os dias formam uma sequência contínua na ordem comercial
  const posicoes = indicesUnicos.map((d) => ORDEM_COMERCIAL[d]);
  const sequencial = posicoes.every(
    (pos, idx) => idx === 0 || pos === posicoes[idx - 1] + 1,
  );

  if (sequencial) {
    return `De ${DIAS_SEMANA[indicesUnicos[0]]} a ${DIAS_SEMANA[indicesUnicos[indicesUnicos.length - 1]]}`;
  }

  return indicesUnicos.map((d) => DIAS_SEMANA[d]).join(", ");
}

function normalizarWhatsapp(whatsapp?: string): string | null {
  if (!whatsapp) return null;
  const digitos = whatsapp.replace(/\D/g, "");
  if (digitos.length < 10) return null;
  if (digitos.length === 10 || digitos.length === 11) {
    return `55${digitos}`;
  }
  return digitos;
}

function normalizarInstagram(instagram?: string): string | null {
  const limpo = instagram?.trim();
  if (!limpo) return null;
  if (/^https?:\/\//i.test(limpo)) return limpo;
  return `https://instagram.com/${limpo.replace(/^@/, "")}`;
}

const Localizacao = ({
  address,
  endereco_texto,
  mapLink,
  mapa_embed_url,
  phone,
  instagram,
  whatsapp,
  hours,
  theme = "dark",
}: LocalizacaoProps) => {
  const isDark = theme === "dark";

  const sectionBg = isDark
    ? "bg-zinc-950 text-zinc-100 border-t border-zinc-900"
    : "bg-white text-zinc-900 border-t border-zinc-200/80";
  const heading = isDark ? "text-zinc-100" : "text-zinc-900";
  const subText = isDark ? "text-zinc-400" : "text-zinc-600";
  const cardBg = isDark ? "bg-zinc-900/50" : "bg-zinc-50";
  const cardBorder = isDark ? "border-zinc-800/90" : "border-zinc-200";
  const innerBorder = isDark ? "border-zinc-800/80" : "border-zinc-200";
  const primaryText = isDark ? "text-zinc-100" : "text-zinc-900";
  const labelText = isDark ? "text-zinc-400" : "text-zinc-500";
  const socialBtn = isDark
    ? "bg-zinc-950 border-zinc-800 text-zinc-200 hover:border-zinc-600 hover:text-white"
    : "bg-white border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:text-zinc-950";
  const emptyMap = isDark
    ? "bg-zinc-900 text-zinc-500"
    : "bg-zinc-100 text-zinc-500";
  const mapHeaderBg = isDark ? "bg-zinc-900/90" : "bg-white";

  const embedUrl = mapa_embed_url || "";
  const enderecoExibido = endereco_texto?.trim() || address?.trim() || "";
  const linkExternoMapa =
    mapLink?.trim() ||
    (enderecoExibido
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoExibido)}`
      : "");

  const whatsappNumber = normalizarWhatsapp(whatsapp);
  const instagramHref = normalizarInstagram(instagram);
  const phoneDigits = phone?.replace(/\D/g, "") || "";
  const temTelefone = Boolean(phone?.trim());

  return (
    <section id="localizacao" className={`w-full py-20 lg:py-24 px-6 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p
              className="text-xs sm:text-sm font-semibold tracking-wide mb-2"
              style={{ color: "var(--color-primary, #F59E0B)" }}
            >
              Localização e contato
            </p>
            <h2
              className={`font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight ${heading}`}
            >
              Onde estamos
            </h2>
          </div>

          {enderecoExibido && (
            <p className={`text-sm max-w-md ${subText}`}>{enderecoExibido}</p>
          )}
        </div>

        <div
          className={`grid grid-cols-1 lg:grid-cols-12 border rounded-2xl overflow-hidden ${cardBg} ${cardBorder}`}
        >
          {/* Coluna do mapa */}
          <div className="lg:col-span-8 flex flex-col">
            <div
              className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b ${innerBorder} ${mapHeaderBg}`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span
                  className="shrink-0"
                  style={{ color: "var(--color-primary, #F59E0B)" }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                  </svg>
                </span>
                <span className={`text-xs sm:text-sm font-medium truncate ${primaryText}`}>
                  {enderecoExibido || "Endereço não informado"}
                </span>
              </div>

              {linkExternoMapa && (
                <a
                  href={linkExternoMapa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap"
                  style={{
                    color: "var(--color-primary, #F59E0B)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary, #F59E0B) 45%, transparent)",
                  }}
                >
                  Abrir no Maps ↗
                </a>
              )}
            </div>

            <div className="h-[340px] sm:h-[400px] w-full">
              {embedUrl ? (
                <iframe
                  title="Mapa de localização da barbearia"
                  src={embedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div
                  className={`w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 ${emptyMap}`}
                >
                  <p className="text-sm font-medium">
                    {enderecoExibido || "Mapa ainda não configurado"}
                  </p>
                  {linkExternoMapa && (
                    <a
                      href={linkExternoMapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold underline underline-offset-4"
                      style={{ color: "var(--color-primary, #F59E0B)" }}
                    >
                      Ver endereço no Google Maps
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Coluna de informações */}
          <div
            className={`lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-8 border-t lg:border-t-0 lg:border-l ${innerBorder}`}
          >
            <div className="space-y-8">
              {/* Telefone */}
              <div className="space-y-1.5">
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--color-primary, #F59E0B)" }}
                >
                  Telefone
                </p>
                {temTelefone ? (
                  <a
                    href={phoneDigits ? `tel:${phoneDigits}` : undefined}
                    className={`block text-2xl font-semibold tracking-tight tabular-nums hover:opacity-80 transition-opacity ${primaryText}`}
                  >
                    {phone}
                  </a>
                ) : (
                  <p className={`text-sm ${subText}`}>Não informado</p>
                )}
              </div>

              {/* Canais diretos */}
              {(whatsappNumber || instagramHref) && (
                <div className="space-y-3">
                  <p className={`text-xs font-semibold ${labelText}`}>
                    Fale com a gente
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {whatsappNumber && (
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${socialBtn}`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="text-emerald-500 shrink-0"
                          aria-hidden="true"
                        >
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                        </svg>
                        WhatsApp
                      </a>
                    )}

                    {instagramHref && (
                      <a
                        href={instagramHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${socialBtn}`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ color: "var(--color-primary, #F59E0B)" }}
                          aria-hidden="true"
                        >
                          <rect
                            x="2"
                            y="2"
                            width="20"
                            height="20"
                            rx="5"
                            ry="5"
                          />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                        Instagram
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Dias de atendimento */}
            <div className={`pt-5 border-t ${innerBorder} space-y-1`}>
              <p className={`text-xs font-semibold ${labelText}`}>
                Funcionamento
              </p>
              <p className={`text-sm font-medium ${primaryText}`}>
                {formatarResumoDias(hours)}
              </p>
              <p className={`text-xs ${subText}`}>
                Atendimento mediante horário agendado.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Localizacao;