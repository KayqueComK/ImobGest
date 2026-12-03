# ImobGest — Plataforma de Gestão de Imóveis e Locações

Aplicação web acadêmica desenvolvida individualmente para a disciplina **Desenvolvimento Front-end — Etapa 2**, unindo **React + Vite (JavaScript) + Tailwind CSS v4** no frontend com **Supabase** (Auth, PostgreSQL e Row Level Security) no backend gerenciado.

---

## Visão Geral

O **ImobGest** substitui planilhas soltas e documentos separados ao centralizar o cadastro de tipos de imóveis, imóveis, locações e pagamentos de aluguel com dois perfis de acesso:

- **Administrador (`admin`):** acessa dashboard com indicadores, CRUD de tipos de imóveis, imóveis, locações e pagamentos (incluindo baixa rápida *"Marcar pago"*), além da gestão (consulta, edição e exclusão) de outras contas de usuários cadastrados.
- **Usuário comum / inquilino (`usuario`):** visualiza apenas os imóveis disponíveis ou vinculados às suas próprias locações, consulta seus contratos e acompanha vencimentos e histórico de pagamentos.

---

## Stack Tecnológica

- **Frontend:** React 19 + Vite 6 em JavaScript (sem TypeScript)
- **Estilização:** Tailwind CSS v4 via `@tailwindcss/vite` (sem bibliotecas de componentes prontos)
- **Rotas:** `react-router-dom` (`Layout` com `<Outlet />`, `RotaPrivada`, `RotaAdmin` e página 404)
- **Dados remotos:** `@tanstack/react-query` (`useQuery`, `useMutation`, `invalidateQueries`, `retry: 1`)
- **Backend / Banco:** Supabase (Auth + PostgreSQL + RLS) via `@supabase/supabase-js` encapsulado em `frontend/src/services/`
- **Versionamento e Deploy:** Git, GitHub e Vercel

---

## Estrutura do Projeto

```text
Trabalho_FrontEnd_GP2/
├── database/
│   └── schema.sql                # Tabelas, índices, trigger de perfil, is_admin(), RLS e RPC
├── docs/
│   ├── concepcao.md              # Visão do produto, histórias e checklist da avaliação
│   ├── design.md                 # Direção visual e paleta (Editorial Imobiliário)
│   └── relatorio-progresso.md    # Histórico detalhado das etapas concluídas
├── specs/
│   ├── modelo-de-dados.md        # Definição das 5 tabelas e diagrama ER
│   └── permissoes-e-rotas.md     # Matriz entidade × ação × perfil e mapa de rotas
├── frontend/
│   ├── public/favicon.svg
│   ├── .env.example              # Modelo das variáveis VITE_ (sem chaves reais)
│   ├── vercel.json               # Rewrite SPA para /index.html
│   └── src/
│       ├── components/           # Layout, EstadoTela, BadgeStatus, ModalConfirmacao e formulários
│       ├── contexts/             # AuthContext (sessão, perfil e onAuthStateChange com cleanup)
│       ├── pages/                # Login, Cadastro, 404, área admin e área do usuário
│       ├── routes/               # RotaPrivada, RotaAdmin, RotaPublica e AppRoutes
│       ├── services/             # Cliente Supabase e serviços por entidade
│       ├── utils/                # Formatadores de moeda/data e tradução de erros PostgreSQL
│       ├── App.jsx
│       └── main.jsx
├── .gitignore
└── README.md
```

---

## Banco de Dados e Segurança (Supabase)

1. No painel do Supabase, desative a confirmação de e-mail em **Authentication → Providers → Email** (evita atingir o limite por hora do envio padrão em ambiente acadêmico).
2. Execute o script comentado [database/schema.sql](database/schema.sql) no **SQL Editor**. Ele cria as **5 tabelas mínimas** (`perfis`, `tipos_imoveis`, `imoveis`, `locacoes`, `pagamentos_alugueis`), habilita **RLS** em todas elas, cria o trigger `on_auth_user_created` (todo cadastro nasce como `usuario`), a função `is_admin()` (`SECURITY DEFINER`) e política/RPC segura (`perfis_update_admin_outros_usuarios` e `excluir_usuario_admin`) para que o administrador possa editar ou excluir outras contas sem autoexclusão e sem expor `service_role`.
3. Após cadastrar a conta que será administradora pela tela `/cadastro`, promova o primeiro `admin` manualmente no SQL Editor:

```sql
update public.perfis
set perfil = 'admin'
where user_id = (
  select id from auth.users where email = 'seu-email-admin@exemplo.com'
);
```

> **Segurança:** esconder links e proteger rotas no React melhora apenas a navegação; quem garante a proteção real dos dados é o **RLS no PostgreSQL**, e nunca a chave `service_role` (que jamais deve ir para o frontend).

---

## Como Rodar Localmente (Windows / VS Code)

1. Entre na pasta `frontend/` e copie o modelo de variáveis:
   ```powershell
   cd frontend
   Copy-Item .env.example .env
   ```
2. Preencha `frontend/.env` com a URL e a chave pública (*publishable key*) do seu projeto Supabase:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_sua_chave_aqui
   ```
3. Instale as dependências e inicie o servidor de desenvolvimento:
   ```powershell
   npm install
   npm run dev
   ```
4. Para gerar o build de produção:
   ```powershell
   npm run build
   ```

---

## Deploy na Vercel

- **Aplicação publicada em produção:** https://imob-gest.vercel.app
- **Configuração aplicada:** `Root Directory = frontend`, `Framework Preset = Vite`, variáveis públicas `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` configuradas no painel da Vercel e `frontend/vercel.json` redirecionando todas as rotas SPA para `/index.html` (evitando erro `404` ao recarregar rotas internas).

### Passo a passo de referência
1. Importe o repositório `KayqueComK/ImobGest` em [vercel.com/new](https://vercel.com/new).
2. Configure **Root Directory = `frontend`** e **Framework Preset = `Vite`**.
3. Adicione as duas variáveis públicas no painel da Vercel (`VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`).
4. Publique o projeto (`frontend/vercel.json` cuida dos rewrites SPA).
5. Em **Authentication → URL Configuration** no Supabase, cadastre a URL final (`https://imob-gest.vercel.app`) em **Site URL** e `https://imob-gest.vercel.app/**` em **Redirect URLs**.
