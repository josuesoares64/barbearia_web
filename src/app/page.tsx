"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiCalendar,
  FiUsers,
  FiTrendingUp,
  FiShield,
  FiArrowRight,
  FiClock,
  FiActivity,
  FiSmartphone,
  FiAlertCircle,
  FiX,
  FiCheck,
  FiChevronDown,
  FiZap,
  FiBarChart2,
  FiGrid,
  FiTag,
  FiMenu,
} from "react-icons/fi";

// ─────────────────────────────────────────────
// HOOK: Intersection Observer para entrada suave
// ─────────────────────────────────────────────

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

function FadeUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────
// DADOS
// ─────────────────────────────────────────────

const segments = [
  "Barbearias",
  "Salões de beleza",
  "Clínicas estéticas",
  "Petshops",
  "Estúdios de tatuagem",
  "Estúdios de personal",
];

const highlights = [
  {
    value: "15 dias grátis",
    label: "Teste completo antes de assinar",
    accent: true,
  },
  {
    value: "Sem aplicativo",
    label: "Seu cliente agenda pelo navegador",
    accent: false,
  },
  {
    value: "Cálculo por duração",
    label: "Bloqueia encaixes impossíveis na hora",
    accent: true,
  },
  {
    value: "Acesso por cargo",
    label: "Profissional vê só a própria agenda",
    accent: false,
  },
];

const problems = [
  {
    icon: <FiClock className="w-5 h-5" />,
    title: "Horário encavalado",
    desc: "Um atendimento de 45 minutos marcado em um espaço de 20 gera atraso em cascata, correria e cliente esperando sem necessidade.",
  },
  {
    icon: <FiAlertCircle className="w-5 h-5" />,
    title: "Faturamento no escuro",
    desc: "Sem acompanhar quanto cada profissional produziu na semana ou quais serviços dão mais retorno, a gestão fica no achismo.",
  },
  {
    icon: <FiX className="w-5 h-5" />,
    title: "Falta ou remarcação travada",
    desc: "Quando o cliente precisa remarcar mas depende de resposta no WhatsApp, ele desiste — e o horário fica vago na sua cadeira.",
  },
];

const adminFeatures = [
  {
    icon: <FiGrid className="text-amber-500 w-5 h-5" />,
    title: "Catálogo com tempo real",
    desc: "Defina nome, valor e duração exata de cada serviço. A agenda usa esses minutos para calcular e mostrar apenas os horários em que o atendimento realmente cabe.",
  },
  {
    icon: <FiUsers className="text-amber-500 w-5 h-5" />,
    title: "Equipe e permissões",
    desc: "Vincule apenas os serviços que cada profissional executa e entregue um acesso próprio para ele acompanhar a fila do dia, sem ver dados financeiros da loja.",
  },
  {
    icon: <FiShield className="text-amber-500 w-5 h-5" />,
    title: "Turnos, folgas e feriados",
    desc: "Configure horários diferentes por dia da semana, pausas de almoço e bloqueios pontuais por profissional. Bloqueou no painel, some da página pública na hora.",
  },
];

const plans = [
  {
    name: "Starter",
    price: 89.0,
    promoPrice: 44.5,
    desc: "Para quem trabalha sozinho e quer sair da agenda no papel ou no WhatsApp.",
    highlight: false,
    features: [
      "1 profissional",
      "Agendamento online 24h",
      "Portal do cliente sem senha",
      "Turnos, folgas e bloqueios",
      "Suporte por e-mail",
    ],
    notIncluded: [
      "Métricas de faturamento",
      "Catálogo de produtos",
      "Página própria personalizável",
      "Relatórios por profissional",
    ],
    cta: "Começar no Starter",
  },
  {
    name: "Pro",
    price: 159.5,
    promoPrice: 79.5,
    desc: "Para negócios com equipe que precisam acompanhar faturamento e ocupação.",
    highlight: true,
    features: [
      "Até 5 profissionais",
      "Tudo do plano Starter",
      "Métricas de faturamento e ocupação",
      "Catálogo de produtos",
      "Página própria personalizável",
      "Suporte prioritário",
    ],
    notIncluded: ["Relatórios individuais por profissional"],
    cta: "Começar no Pro",
  },
  {
    name: "Premium",
    price: 239.0,
    promoPrice: 119.5,
    desc: "Para equipes maiores que precisam de filtro individual por profissional.",
    highlight: false,
    features: [
      "Profissionais ilimitados",
      "Tudo do plano Pro",
      "Relatórios individuais por profissional",
      "Suporte dedicado",
    ],
    notIncluded: [],
    cta: "Começar no Premium",
  },
];

const faqs = [
  {
    q: "Funciona para qualquer tipo de negócio de serviços?",
    a: "Sim. O Vynce atende qualquer operação baseada em hora marcada: barbearias, salões de beleza, clínicas estéticas, petshops, estúdios de tatuagem, personal trainers e consultórios. Você define seus serviços, profissionais e duração.",
  },
  {
    q: "Meu cliente precisa baixar algum aplicativo ou criar conta?",
    a: "Não. Tudo roda direto no navegador do celular. O cliente escolhe serviço, profissional e horário em poucos toques. Depois, basta digitar o telefone em 'Meus agendamentos' para consultar, remarcar ou cancelar.",
  },
  {
    q: "Como funciona o pagamento após os 15 dias grátis?",
    a: "Você não precisa cadastrar cartão de crédito para testar. Ao final dos 15 dias gratuitos, nossa equipe entra em contato para combinar a ativação do plano escolhido.",
  },
  {
    q: "Posso trocar de plano conforme minha equipe crescer?",
    a: "Sim. Você pode começar no Starter com 1 profissional e subir para o Pro ou Premium quando quiser, mantendo todo o histórico de clientes e agendamentos.",
  },
  {
    q: "Os dados da minha unidade ficam separados de outros negócios?",
    a: "Sim. Cada estabelecimento tem ambiente e painel isolados (arquitetura multi-tenant), e dentro da sua unidade cada profissional acessa apenas a própria agenda.",
  },
  {
    q: "Como o sistema evita conflito de horários?",
    a: "Na hora de mostrar os horários disponíveis, o sistema cruza os turnos configurados, folgas cadastradas, agendamentos existentes e a duração total do serviço escolhido. Se o tempo livre for menor que a duração do serviço, o horário não aparece.",
  },
  {
    q: "Existe multa ou fidelidade para cancelar?",
    a: "Não. Você pode cancelar quando quiser, sem multa e sem burocracia.",
  },
];

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ─────────────────────────────────────────────
// FAQ ITEM
// ─────────────────────────────────────────────

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-zinc-800 hover:border-zinc-700 rounded-2xl bg-zinc-950/60 transition-colors">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
      >
        <span className="font-semibold text-sm sm:text-base text-zinc-100 leading-snug">
          {q}
        </span>
        <FiChevronDown
          className={`text-amber-500 w-5 h-5 shrink-0 transition-transform duration-300 ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-6 pb-5 pt-3 text-zinc-400 text-sm leading-relaxed border-t border-zinc-800/70">
            {a}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────

export default function LandingPage() {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Como funciona", href: "#como-funciona" },
    { label: "Planos", href: "#precos" },
    { label: "Dúvidas", href: "#faq" },
  ];

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500/30">
      {/* ── HEADER FIXO (BANNER + NAVBAR UNIFICADOS) ── */}
      <header className="fixed top-0 inset-x-0 z-50">
        {bannerVisible && (
          <div className="bg-amber-500 text-zinc-950 px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 relative">
            <FiTag className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
            <p className="text-center pr-6 sm:pr-0">
              Oferta de lançamento: 50% de desconto nos planos mensais por tempo limitado.
            </p>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-black/10 transition-colors"
              aria-label="Fechar aviso de lançamento"
            >
              <FiX className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <nav
          aria-label="Navegação principal"
          className={`border-b transition-colors duration-300 backdrop-blur-xl ${
            navScrolled
              ? "bg-zinc-950/95 border-zinc-800/90"
              : "bg-zinc-950/75 border-zinc-900/80"
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 h-16 sm:h-18 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <FiCalendar className="text-zinc-950 w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Vynce
              </span>
            </Link>

            {/* Menu Desktop */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}

              <div className="flex items-center gap-3 pl-2">
                <Link
                  href="/login"
                  className="text-zinc-200 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastrar"
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  Testar grátis
                </Link>
              </div>
            </div>

            {/* Botão Mobile */}
            <div className="flex md:hidden items-center gap-2">
              <Link
                href="/login"
                className="text-xs font-semibold text-zinc-200 px-3 py-2 rounded-lg border border-zinc-800 hover:bg-zinc-900 transition-colors"
              >
                Entrar
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                {mobileMenuOpen ? (
                  <FiX className="w-5 h-5" />
                ) : (
                  <FiMenu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Drawer Mobile */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-zinc-800 bg-zinc-950 px-6 py-5 space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/cadastrar"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm py-3 rounded-xl transition-colors mt-2"
              >
                Começar 15 dias grátis
              </Link>
            </div>
          )}
        </nav>
      </header>

      {/* ── HERO ── */}
      <section className="relative pt-36 sm:pt-44 pb-20 sm:pb-28 px-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, rgba(245,158,11,0.10) 0%, transparent 70%)",
          }}
        />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 rounded-full px-4 py-1.5 text-amber-400 text-xs font-semibold mb-7">
            <FiZap className="w-3.5 h-3.5" />
            15 dias grátis para testar · Sem cartão de crédito
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white mb-6 leading-[1.05] tracking-tight">
            Pare de gerenciar horários{" "}
            <span className="text-amber-500">no WhatsApp e no caderno.</span>
          </h1>

          <p className="text-zinc-400 text-base sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
            Seu cliente escolhe o serviço e agenda sozinho pelo link da sua loja.
            Você acompanha a agenda da equipe, evita encaixes impossíveis e vê
            o faturamento real em um painel simples.
          </p>

          {/* Segmentos atendidos */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {segments.map((segment) => (
              <span
                key={segment}
                className="bg-zinc-900/90 border border-zinc-800 text-zinc-300 text-xs font-medium px-3.5 py-1.5 rounded-lg"
              >
                {segment}
              </span>
            ))}
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/cadastrar"
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold px-8 py-4 rounded-xl text-sm flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-amber-500/15"
            >
              Começar teste grátis <FiArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#como-funciona"
              className="w-full sm:w-auto bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-100 font-semibold px-8 py-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
            >
              Ver como funciona
            </a>
          </div>
        </div>
      </section>

      {/* ── FAIXA DE DIFERENCIAIS REAIS ── */}
      <section className="py-10 px-6 border-y border-zinc-900 bg-zinc-900/30">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {highlights.map((item, i) => (
            <FadeUp key={item.value} delay={i * 70} className="text-center">
              <p
                className={`text-xl font-bold tracking-tight ${
                  item.accent ? "text-amber-500" : "text-white"
                }`}
              >
                {item.value}
              </p>
              <p className="text-zinc-400 text-xs mt-1.5">{item.label}</p>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ── PROBLEMA REAL ── */}
      <section className="py-20 sm:py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="mb-14 text-center max-w-2xl mx-auto">
            <p className="text-amber-500 font-semibold text-xs uppercase tracking-widest mb-3">
              Rotina real
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
              O que faz um negócio perder dinheiro todo dia
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {problems.map((p, i) => (
              <FadeUp key={p.title} delay={i * 100}>
                <div className="bg-zinc-900/40 border border-zinc-800 hover:border-red-500/30 p-7 rounded-2xl h-full transition-colors">
                  <div className="w-11 h-11 bg-red-500/10 rounded-xl flex items-center justify-center mb-5 text-red-400">
                    {p.icon}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2.5">
                    {p.title}
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section
        id="como-funciona"
        className="py-20 sm:py-24 px-6 border-t border-zinc-900 bg-zinc-900/20"
      >
        <div className="max-w-7xl mx-auto">
          <FadeUp className="mb-14 text-center max-w-2xl mx-auto">
            <p className="text-amber-500 font-semibold text-xs uppercase tracking-widest mb-3">
              Painel administrativo
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
              Tudo o que sua equipe precisa, sem tela complicada
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {adminFeatures.map((card, i) => (
              <FadeUp key={card.title} delay={i * 100}>
                <div className="bg-zinc-900/50 border border-zinc-800 hover:border-amber-500/30 p-7 rounded-2xl h-full transition-colors">
                  <div className="w-11 h-11 bg-amber-500/10 rounded-xl flex items-center justify-center mb-5">
                    {card.icon}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2.5">
                    {card.title}
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── DASHBOARD SHOWCASE ── */}
      <section className="py-20 sm:py-24 px-6 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <FadeUp className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl shadow-black/60 bg-zinc-900">
              <Image
                src="/tela-dashboard.png"
                alt="Painel financeiro e de agendamentos do Vynce"
                width={1280}
                height={720}
                className="w-full h-auto"
                priority
              />
            </div>
          </FadeUp>

          <FadeUp delay={150} className="lg:col-span-5">
            <p className="text-amber-500 font-semibold text-xs uppercase tracking-widest mb-3">
              Controle em tempo real
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-5">
              Números claros para quem decide, agenda limpa para quem atende.
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-7">
              O dono acompanha faturamento por período, taxa de ocupação e todos
              os atendimentos da unidade. Cada profissional acessa apenas os
              próprios horários — sem acesso ao caixa ou a dados dos colegas.
            </p>
            <ul className="space-y-4">
              {[
                {
                  icon: <FiActivity className="w-4 h-4" />,
                  text: "Atualização de status na hora: pendente, concluído ou faltou",
                },
                {
                  icon: <FiTrendingUp className="w-4 h-4" />,
                  text: "Ocupação calculada com base nas horas realmente trabalhadas",
                },
                {
                  icon: <FiBarChart2 className="w-4 h-4" />,
                  text: "Faturamento filtrado por data e por profissional",
                },
              ].map((item) => (
                <li
                  key={item.text}
                  className="flex items-start gap-3 text-sm font-medium text-zinc-200"
                >
                  <span className="text-amber-500 shrink-0 w-8 h-8 bg-amber-500/10 rounded-lg flex items-center justify-center mt-0.5">
                    {item.icon}
                  </span>
                  <span className="pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
          </FadeUp>
        </div>
      </section>

      {/* ── AGENDAMENTO POR DURAÇÃO + PORTAL DO CLIENTE ── */}
      <section className="py-20 sm:py-24 px-6 border-t border-zinc-900 bg-zinc-900/20">
        <FadeUp className="max-w-3xl mx-auto text-center mb-14">
          <p className="text-amber-500 font-semibold text-xs uppercase tracking-widest mb-3">
            Experiência de quem agenda
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Agendamento que respeita a duração de cada serviço
          </h2>
          <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
            Nada de grade engessada de 30 em 30 minutos. O sistema lê o tempo do
            serviço e compara com as janelas reais do profissional.
          </p>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          <FadeUp>
            <div className="bg-zinc-900/50 border border-zinc-800 p-8 sm:p-10 rounded-2xl h-full">
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 text-amber-500">
                <FiClock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Encaixe real, sem atrasos
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                O profissional tem apenas 20 minutos livres antes do próximo
                atendimento e o cliente escolhe um serviço de 40 minutos. O
                sistema identifica a falta de espaço e oculta aquele horário —
                evitando correria e atraso no restante do dia.
              </p>
            </div>
          </FadeUp>

          <FadeUp delay={120}>
            <div className="bg-zinc-900/50 border border-zinc-800 p-8 sm:p-10 rounded-2xl h-full">
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 text-amber-500">
                <FiSmartphone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Portal do cliente sem senha
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Pelo celular mesmo, o cliente informa o número de telefone para
                ver agendamentos futuros e passados. Precisou trocar o horário ou
                cancelar? Ele mesmo resolve em segundos, liberando a vaga na sua
                agenda automaticamente.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── PLANOS E PREÇOS ── */}
      <section id="precos" className="py-20 sm:py-24 px-6 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="mb-12 text-center">
            <p className="text-amber-500 font-semibold text-xs uppercase tracking-widest mb-3">
              Planos
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-3">
              Preços claros, sem surpresa
            </h2>
            <p className="text-zinc-400 text-sm">
              15 dias grátis para testar · Sem cartão de crédito · Sem fidelidade
            </p>
          </FadeUp>

          <FadeUp delay={80} className="mb-12">
            <div className="max-w-2xl mx-auto flex items-center justify-center gap-3 border border-amber-500/30 bg-amber-500/10 rounded-xl px-5 py-3.5 text-xs sm:text-sm text-amber-200">
              <FiTag className="w-4 h-4 shrink-0 text-amber-400" />
              <span>
                <strong className="text-amber-400">Oferta de lançamento:</strong>{" "}
                todos os planos com <strong className="text-white">50% de desconto</strong>.
                O preço padrão volta após as primeiras adesões.
              </span>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan, i) => (
              <FadeUp key={plan.name} delay={i * 100} className="flex">
                <div
                  className={`relative w-full rounded-2xl p-7 sm:p-8 border flex flex-col transition-transform duration-200 hover:-translate-y-1 ${
                    plan.highlight
                      ? "bg-amber-500 border-amber-400 text-zinc-950 shadow-2xl shadow-amber-500/15"
                      : "bg-zinc-900/50 border-zinc-800 text-white hover:border-zinc-700"
                  }`}
                >
                  {plan.highlight && (
                    <span className="absolute -top-3 left-6 bg-zinc-950 text-amber-400 text-[11px] font-semibold px-3 py-1 rounded-full border border-amber-400/40">
                      Mais escolhido
                    </span>
                  )}

                  <span
                    className={`absolute top-6 right-6 text-[11px] font-bold px-2.5 py-1 rounded-md tabular-nums ${
                      plan.highlight
                        ? "bg-zinc-950/15 text-zinc-950"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    -50%
                  </span>

                  <div className="mb-6">
                    <h3
                      className={`text-sm font-bold uppercase tracking-wider mb-3 ${
                        plan.highlight ? "text-zinc-950/75" : "text-zinc-400"
                      }`}
                    >
                      {plan.name}
                    </h3>

                    <div className="mb-3 tabular-nums">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-sm font-medium line-through ${
                            plan.highlight ? "text-zinc-950/55" : "text-zinc-500"
                          }`}
                        >
                          {formatBRL(plan.price)}
                        </span>
                        <span
                          className={`text-[11px] font-medium ${
                            plan.highlight ? "text-zinc-950/70" : "text-zinc-500"
                          }`}
                        >
                          preço padrão
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold tracking-tight">
                          {formatBRL(plan.promoPrice)}
                        </span>
                        <span
                          className={`text-sm font-medium ${
                            plan.highlight ? "text-zinc-950/75" : "text-zinc-400"
                          }`}
                        >
                          /mês
                        </span>
                      </div>
                    </div>

                    <p
                      className={`text-sm leading-relaxed ${
                        plan.highlight ? "text-zinc-950/80" : "text-zinc-400"
                      }`}
                    >
                      {plan.desc}
                    </p>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm font-medium">
                        <FiCheck
                          className={`shrink-0 w-4 h-4 mt-0.5 ${
                            plan.highlight ? "text-zinc-950" : "text-amber-500"
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}

                    {plan.notIncluded.map((f) => (
                      <li
                        key={f}
                        className={`flex items-start gap-2.5 text-sm ${
                          plan.highlight
                            ? "text-zinc-950/45 line-through"
                            : "text-zinc-500 line-through"
                        }`}
                      >
                        <FiX className="shrink-0 w-4 h-4 mt-0.5 opacity-60" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/cadastrar"
                    className={`w-full py-3.5 rounded-xl font-semibold text-sm text-center block transition-colors ${
                      plan.highlight
                        ? "bg-zinc-950 hover:bg-zinc-900 text-amber-400"
                        : "bg-amber-500 hover:bg-amber-400 text-zinc-950"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </FadeUp>
            ))}
          </div>

          <FadeUp delay={200} className="mt-8 text-center">
            <p className="text-zinc-500 text-xs max-w-xl mx-auto leading-relaxed">
              Os valores promocionais valem durante o período de lançamento, antes
              do retorno à tabela padrão.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section
        id="faq"
        className="py-20 sm:py-24 px-6 border-t border-zinc-900 bg-zinc-900/20"
      >
        <div className="max-w-3xl mx-auto">
          <FadeUp className="mb-12 text-center">
            <p className="text-amber-500 font-semibold text-xs uppercase tracking-widest mb-3">
              Dúvidas frequentes
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Perguntas sobre o sistema
            </h2>
          </FadeUp>

          <div className="space-y-3">
            {faqs.map((f, i) => (
              <FadeUp key={f.q} delay={i * 50}>
                <FAQItem q={f.q} a={f.a} />
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section className="py-24 sm:py-32 px-6 border-t border-zinc-900 text-center relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, rgba(245,158,11,0.12), transparent 70%)",
          }}
        />
        <FadeUp className="relative max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4 text-amber-500">
            Sem cartão · 15 dias grátis
          </p>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-6">
            Coloque sua agenda para rodar hoje.
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base mb-9 leading-relaxed">
            Crie sua conta em menos de 2 minutos, cadastre seus serviços e já
            comece a receber agendamentos pelo seu link.
          </p>
          <Link
            href="/cadastrar"
            className="inline-flex items-center justify-center gap-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold px-10 py-4 rounded-xl text-sm transition-all shadow-lg shadow-amber-500/20"
          >
            Criar minha conta grátis <FiArrowRight className="w-4 h-4" />
          </Link>
        </FadeUp>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-12 border-t border-zinc-900 px-6 bg-zinc-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-zinc-500 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <FiCalendar className="text-zinc-950 w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">
              Vynce
            </span>
          </div>

          <p className="text-center">
            © {currentYear} Vynce — Agendamento online para negócios de serviços.
          </p>

          <nav aria-label="Links do rodapé" className="flex flex-wrap justify-center gap-6 font-medium">
            <a href="#como-funciona" className="hover:text-white transition-colors">
              Como funciona
            </a>
            <a href="#precos" className="hover:text-white transition-colors">
              Planos
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              Dúvidas
            </a>
            <Link href="/login" className="hover:text-white transition-colors">
              Entrar
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}