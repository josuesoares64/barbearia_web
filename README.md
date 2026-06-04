# 💈 Vynce — Front-end SaaS

Front-end de um **SaaS multi-tenant para gestão de estabelecimentos** (barbearias, salões e afins), desenvolvido com **Next.js (App Router)** e **TypeScript**, consumindo uma API própria em produção.

O sistema utiliza **slug na URL** para carregar dados dinâmicos de cada cliente do SaaS, com controle de acesso por **plano** e por **role de usuário**.

> 🌐 **Deploy:** [Vercel](https://vercel.com) · **Back-end:** [Render](https://render.com) · **Banco:** [Supabase](https://supabase.com)

---

## 🚀 Funcionalidades

### Agendamento & Operação
- 🌐 Sistema **multi-tenant** via slug (`/barbearia-do-lucas`)
- 📅 Fluxo de agendamento em **6 etapas** com intervalos de 15 minutos e prevenção de conflitos
- 🗂️ Gerenciamento completo de agendamentos
- ⏰ Horário de funcionamento configurável por estabelecimento
- 🏖️ Gestão de folgas e ausências da equipe

### Gestão do Negócio
- 👥 CRUD de equipe (barbeiros / profissionais)
- ✂️ CRUD de serviços
- 📦 CRUD de produtos
- 📊 Dashboard com **métricas de ocupação e receita**

### Acesso & Segurança
- 🔐 Autenticação JWT com **roles** (`DONO` / `BARBEIRO`)
- 🛡️ Controle de acesso por **plano** (`trial` / `starter` / `pro` / `premium`)
- 🚧 Middleware Next.js para proteção de rotas
- 🔒 Camada 403 no front-end: `fetchWithAuth`, hook `usePlanError` e componente `PlanGate`

### Multi-segmento & Plataforma
- 💇 Suporte a múltiplos segmentos: **barbearias, salões** e outros estabelecimentos
- 🌍 Landing page pública de apresentação do produto
- 🧑‍💼 Painel **superadmin** (`/admin`) para gestão interna da plataforma

---

## 🛠️ Tecnologias

| Categoria | Tecnologia |
|---|---|
| Framework | Next.js (App Router) |
| Linguagem | TypeScript |
| Estilização | Tailwind CSS + CSS Modules |
| Estado Global | Context API |
| Auth | JWT (consumido via API REST) |
| Roteamento | Middleware Next.js |
| Deploy | Vercel |

---

## 🧠 Arquitetura e Conceitos Aplicados

- **App Router** com rotas dinâmicas via slug (`[slug]`)
- **Layouts aninhados** por domínio de funcionalidade
- **Tipagem forte** com TypeScript em todo o projeto
- **Middleware** para proteção e redirecionamento de rotas
- **Separação de responsabilidades**: `fetchWithAuth` centraliza autenticação nas chamadas HTTP
- **Feature gating** via `PlanGate`: componentes e rotas bloqueados por plano sem lógica duplicada
- Projeto desacoplado do back-end, consumindo API REST em produção

---

## 📂 Estrutura do Projeto

```
src/
├── app/
│   ├── [slug]/
│   │   ├── agendamento/
│   │   ├── dashboard/
│   │   │   ├── agendamentos/
│   │   │   ├── equipe/
│   │   │   ├── servicos/
│   │   │   ├── produtos/
│   │   │   ├── horarios/
│   │   │   └── folgas/
│   │   ├── meus-agendamentos/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── admin/
│   ├── components/
│   ├── login/
│   ├── types/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx         ← Landing page pública
├── contexts/
├── hooks/
│   └── usePlanError.ts
├── lib/
│   └── fetchWithAuth.ts
middleware.ts
public/
├── logo.png
├── imagem-hero.avif
└── ilustrativa-sobre.jpg
```

---

## ▶️ Como Rodar Localmente

```bash
# 1. Clone o repositório
git clone https://github.com/josuesoares64/barbearia_web.git
cd barbearia_web

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com a URL da sua API

# 4. Rode o projeto
npm run dev

# 5. Acesse
http://localhost:3000
```

---

## 🔑 Variáveis de Ambiente

```env
NEXT_PUBLIC_API_URL=https://sua-api.onrender.com
```

---

## 📈 Status do Projeto

✅ **Em produção** — sistema completo com clientes ativos em fase de validação.

### Roadmap
- [ ] Notificações via WhatsApp (Evolution API + node-cron)
- [ ] Verificação de e-mail (Resend + domínio próprio)
- [ ] Onboarding guiado para novos estabelecimentos
- [ ] App mobile (PWA ou React Native)

---

## 👨‍💻 Autor

**Josué Bezerra Soares** — Desenvolvedor Full Stack  
GitHub: [@josuesoares64](https://github.com/josuesoares64)