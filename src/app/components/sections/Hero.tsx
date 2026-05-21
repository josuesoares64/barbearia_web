"use client";
import Link from "next/link";

interface HeroProps {
  title?: string;
  subtitle?: string;
  slug: string;
  banner?: string;
  theme?: "dark" | "light";
}

const Hero = ({ title, subtitle, slug, banner, theme = "dark" }: HeroProps) => {
  const isDark = theme === "dark";

  // O hero sempre tem overlay escuro sobre o banner,
  // então texto branco funciona em ambos os temas.
  // Só ajustamos o fallback quando não há banner.
  const sectionBg = banner
    ? "bg-cover bg-center"
    : isDark
    ? "bg-zinc-950"
    : "bg-zinc-100";

  const overlayClass = banner
    ? "absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"
    : isDark
    ? "absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-transparent"
    : "absolute inset-0 bg-gradient-to-r from-zinc-100 via-zinc-100/90 to-transparent";

  const titleColor = banner || isDark ? "text-white" : "text-zinc-900";
  const subtitleColor = banner || isDark ? "text-zinc-300" : "text-zinc-600";

  return (
    <section
      className={`relative ${sectionBg} mt-15 h-[calc(100vh-60px)] min-h-[600px] flex items-center justify-center overflow-hidden`}
      style={banner ? { backgroundImage: `url('${banner}')` } : {}}
    >
      <div className={overlayClass} />

      <div className="relative px-6 z-10 w-full max-w-6xl mx-auto">
        <div className="max-w-4xl text-center md:text-left">

          <span
            className="inline-block text-black text-[9px] md:text-[10px] font-black uppercase px-3 py-1 mb-4 tracking-[0.2em] rounded-sm"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            Experiência Premium
          </span>

          <h1 className={`text-4xl md:text-6xl lg:text-7xl font-black uppercase italic leading-[0.95] tracking-tighter ${titleColor}`}>
            {title || "A Arte do Cuidado & Estilo Atemporal"}
          </h1>

          <p className={`text-sm md:text-lg mt-6 max-w-lg leading-relaxed font-medium ${subtitleColor}`}>
            {subtitle || "Muito mais que um atendimento. Uma experiência de cuidado com ambiente exclusivo no coração da cidade."}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link
              href={`/${slug}/agendamento`}
              style={{ backgroundColor: "var(--color-primary)" }}
              className="relative px-8 py-3.5 overflow-hidden font-black text-black rounded-sm group text-center transition-transform active:scale-95"
            >
              <span className="absolute inset-0 w-full h-full bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative text-[11px] md:text-xs uppercase tracking-widest">
                Agendar seu Horário
              </span>
            </Link>

            <Link
              href="#servicos"
              className={`relative px-8 py-3.5 overflow-hidden font-black rounded-sm border group text-center backdrop-blur-sm transition-transform active:scale-95 ${
                banner || isDark
                  ? "text-white border-white/20"
                  : "text-zinc-900 border-zinc-300"
              }`}
            >
              <span
                className={`absolute inset-0 w-full h-full translate-x-full group-hover:translate-x-0 transition-transform duration-300 ${
                  isDark ? "bg-white" : "bg-zinc-900"
                }`}
              />
              <span
                className={`relative transition-colors text-[11px] md:text-xs uppercase tracking-widest ${
                  banner || isDark
                    ? "text-white group-hover:text-black"
                    : "text-zinc-900 group-hover:text-white"
                }`}
              >
                Nossos Serviços
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Detalhe scroll */}
      <div className="absolute bottom-8 left-6 hidden md:flex flex-col items-center gap-2">
        <span className={`text-[9px] uppercase font-black rotate-90 origin-left translate-y-10 ${banner || isDark ? "text-zinc-500" : "text-zinc-400"}`}>
          Scroll
        </span>
        <div
          className="w-[1px] h-12"
          style={{ background: "linear-gradient(to bottom, var(--color-primary), transparent)" }}
        />
      </div>
    </section>
  );
};

export default Hero;