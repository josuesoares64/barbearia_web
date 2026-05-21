"use client";

interface LocalizacaoProps {
  address: string;
  endereco_texto?: string;
  mapLink?: string;
  mapa_embed_url?: string;
  phone: string;
  instagram?: string;
  whatsapp?: string;
  hours?: any[];
  theme?: "dark" | "light";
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

  const sectionBg    = isDark ? "bg-black"                             : "bg-white";
  const heading      = isDark ? "text-white"                            : "text-zinc-900";
  const subText      = isDark ? "text-zinc-300"                         : "text-zinc-600";
  const cardBg       = isDark ? "bg-zinc-950"                           : "bg-zinc-50";
  const cardBorder   = isDark ? "border-zinc-800"                       : "border-zinc-200";
  const innerBorder  = isDark ? "border-zinc-800"                       : "border-zinc-200";
  const phoneText    = isDark ? "text-white"                            : "text-zinc-900";
  const labelText    = isDark ? "text-zinc-400"                         : "text-zinc-500";
  const hoursText    = isDark ? "text-zinc-400"                         : "text-zinc-500";
  const hoursSubText = isDark ? "text-zinc-600"                         : "text-zinc-400";
  const socialBg     = isDark ? "bg-zinc-800 border-zinc-700 text-white" : "bg-zinc-200 border-zinc-300 text-zinc-700";
  const emptyMap     = isDark ? "bg-zinc-900 text-zinc-600"             : "bg-zinc-100 text-zinc-400";
  const mapHeaderBg  = isDark ? "bg-zinc-900"                           : "bg-white";

  const embedUrl = mapa_embed_url || mapLink || "";
  const enderecoExibido = endereco_texto || address;

  const getBusinessDays = () => {
    if (!hours || hours.length === 0) return "Consulte nossos horários";
    const diasSemana = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    const diasIndices = hours.map((h) => parseInt(h.day_of_week)).sort((a, b) => a - b);
    if (diasIndices.length > 0) {
      const primeiroDia = diasSemana[diasIndices[0]];
      const ultimoDia = diasSemana[diasIndices[diasIndices.length - 1]];
      return `Aberto de ${primeiroDia} a ${ultimoDia}`;
    }
    return "Consulte nossos horários";
  };

  const instagramHref = instagram?.startsWith("http")
    ? instagram
    : "https://instagram.com/" + instagram?.replace("@", "");

  const whatsappNumber = whatsapp?.replace(/\D/g, "");

  return (
    <section id="localizacao" className={`w-full py-24 px-6 ${sectionBg}`}>
      <div className="max-w-6xl mx-auto">

        <div className="text-center mb-16">
          <h2 className={`text-3xl md:text-4xl font-black uppercase italic tracking-tighter ${heading}`}>
            Onde Estamos
          </h2>
          <div className="w-12 h-1 mx-auto mt-4 mb-6" style={{ backgroundColor: "var(--color-primary)" }} />
          <p className={`max-w-md mx-auto text-sm leading-relaxed font-medium ${subText}`}>
            {enderecoExibido}
          </p>
        </div>

        <div className={`flex flex-col lg:flex-row border rounded-sm overflow-hidden ${cardBg} ${cardBorder}`}>

          {/* Coluna do mapa */}
          <div className="w-full lg:w-2/3 flex flex-col">

            {/* Header do mapa */}
            <div
              className={`flex items-center gap-3 px-4 py-3 border-b ${innerBorder} ${mapHeaderBg}`}
              style={{ borderTop: "2px solid var(--color-primary)" }}
            >
              <span style={{ color: "var(--color-primary)" }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
              </span>
              <span className={`text-xs font-black uppercase tracking-widest truncate ${subText}`}>
                {enderecoExibido}
              </span>
              {mapLink && (
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto shrink-0 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-sm border transition-all hover:opacity-80"
                  style={{ color: "var(--color-primary)", borderColor: "var(--color-primary)" }}
                >
                  Abrir no Maps
                </a>
              )}
            </div>

            {/* iframe */}
            <div className="h-[400px]">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <div className={`w-full h-full flex items-center justify-center uppercase text-xs font-black ${emptyMap}`}>
                  Mapa não configurado
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className={`w-full lg:w-1/3 p-10 flex flex-col justify-center gap-10 border-t lg:border-t-0 lg:border-l ${innerBorder}`}>

            {/* Telefone */}
            <div className="space-y-2">
              <h4
                className="font-black uppercase text-[10px] tracking-[0.3em]"
                style={{ color: "var(--color-primary)" }}
              >
                Contato Direto
              </h4>
              <p className={`text-3xl font-black tracking-tighter italic ${phoneText}`}>
                {phone || "Sem Telefone"}
              </p>
            </div>

            {/* Redes sociais */}
            <div className="space-y-4">
              <h4 className={`font-black uppercase text-[10px] tracking-[0.3em] ${labelText}`}>
                Redes Sociais
              </h4>
              <div className="flex gap-4">
                {whatsapp && (
                  <a
                    href={"https://wa.me/" + whatsappNumber}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-4 rounded-sm border transition-all duration-300 shadow-lg hover:bg-green-600 hover:border-green-500 hover:text-white ${socialBg}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                    </svg>
                  </a>
                )}
                {instagram && (
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-4 rounded-sm border transition-all duration-300 shadow-lg ${socialBg}`}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "var(--color-primary)";
                      (e.currentTarget as HTMLElement).style.borderColor = "var(--color-secondary)";
                      (e.currentTarget as HTMLElement).style.color = isDark ? "black" : "white";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "";
                      (e.currentTarget as HTMLElement).style.borderColor = "";
                      (e.currentTarget as HTMLElement).style.color = "";
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                )}
              </div>
            </div>

            {/* Horários */}
            <p
              className={`text-[11px] uppercase font-black tracking-widest leading-tight pl-4 ${hoursText}`}
              style={{ borderLeft: "2px solid var(--color-primary)" }}
            >
              {getBusinessDays()}
              <br />
              <span className={hoursSubText}>Horários sujeitos a agendamento</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Localizacao;