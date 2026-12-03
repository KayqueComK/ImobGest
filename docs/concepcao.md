# Concepção do Projeto — ImobGest

> Plataforma de Gestão de Imóveis e Locações desenvolvida como trabalho prático individual da disciplina **Desenvolvimento Front-end — Etapa 2**.

---

## 1. Visão do Produto

### Problema em uma frase
A gestão de imóveis, contratos de locação e pagamentos de aluguel fica desorganizada e sujeita a erros quando controlada em planilhas soltas ou documentos separados, dificultando tanto a administração quanto o acompanhamento pelos inquilinos.

### Objetivo da aplicação
Centralizar o cadastro de tipos de imóveis, imóveis, locações e pagamentos de aluguel em uma aplicação web simples, responsiva e segura, oferecendo uma área administrativa completa e uma área autenticada para que usuários comuns acompanhem apenas os registros aos quais têm direito de acesso.

### Público-alvo
- **Administradores (`admin`):** responsáveis por cadastrar, atualizar e acompanhar tipos de imóveis, imóveis, contratos de locação e pagamentos.
- **Usuários comuns / inquilinos (`usuario`):** usuários autenticados que consultam os imóveis disponíveis ou vinculados às suas locações, bem como seus contratos e histórico/vencimentos de pagamentos.

### Proposta de valor
Reunir o ciclo essencial da gestão imobiliária (cadastro do imóvel, contrato de locação e controle de pagamentos) em uma interface única, com separação real de permissões garantida diretamente no banco de dados via **RLS** (*Row Level Security* — segurança em nível de linha).

### O que faz parte do escopo
- Autenticação completa com Supabase Auth (cadastro público nascendo sempre como `usuario`, login, logout e persistência de sessão), com confirmação de e-mail desativada em ambiente de sala de aula.
- Promoção manual do primeiro `admin` diretamente via SQL no Supabase.
- CRUD completo na área administrativa para **Tipos de Imóveis**, **Imóveis**, **Locações** e **Pagamentos de Aluguel**, além de consulta de usuários cadastrados e **Dashboard** com indicadores básicos.
- Área do usuário comum (somente leitura) para consultar imóveis disponíveis e os seus próprios imóveis alugados, acompanhar suas próprias locações e verificar pagamentos pendentes/histórico.
- Tratamento visual explícito dos 4 estados em toda tela com dados: **Loading**, **Erro (com botão "Tentar novamente")**, **Vazio** e **Sucesso**.
- Formulários controlados reutilizáveis (mesmo formulário para criar e editar) e confirmação obrigatória antes de excluir.
- Interface responsiva (celular e desktop), acessível (contraste, foco e `label`) e revisada com `/impeccable`.
- Versionamento no GitHub (um commit por etapa) e publicação na Vercel.

### O que fica fora do escopo nesta versão acadêmica
- Integração com meios de pagamento reais (Pix, boleto, cartão ou gateway financeiro).
- Upload e armazenamento de fotos de imóveis ou contratos em PDF.
- Envio automático de e-mails, mensagens de WhatsApp ou cobranças agendadas.
- Geração automática em lote de parcelas mensais ou cálculo automático de multa/juros compostos.
- Tecnologias explicitamente vedadas pela especificação técnica: TypeScript, Redux, bibliotecas de componentes prontos, `axios` e backend próprio.

---

## 2. Perfis e Funcionalidades

### Responsabilidades por perfil

| Perfil | Origem do acesso | Responsabilidades | Restrições |
| :--- | :--- | :--- | :--- |
| **`admin`** | Promovido manualmente via SQL no banco de dados (ou promovido por outro `admin` já autenticado). | Gerenciar tipos de imóveis, imóveis, locações e pagamentos; consultar, editar e excluir outros usuários cadastrados; visualizar dashboard administrativo. | Sem uso de `service_role` no frontend; toda operação passa pelo RLS/RPC, sem autoalteração de perfil ou autoexclusão. |
| **`usuario`** | Todo cadastro público nasce automaticamente como `usuario` via trigger no PostgreSQL. | Visualizar imóveis disponíveis e imóveis de suas próprias locações; consultar próprias locações e pagamentos. | Não acessa rotas administrativas; não cria, edita nem exclui dados de negócio; **não pode alterar o próprio perfil**. |

### Funcionalidades e Histórias de Usuário

#### Autenticação e Acesso
1. **Cadastro de usuário (Essencial):** Como visitante, quero me cadastrar com nome, e-mail e senha, para acessar o sistema como usuário comum.
2. **Login e logout (Essencial):** Como usuário cadastrado (`admin` ou `usuario`), quero entrar e sair da minha conta com segurança, para acessar apenas a área correspondente ao meu perfil.
3. **Proteção de rotas e página 404 (Essencial):** Como usuário autenticado, quero ser direcionado conforme meu perfil e ver uma página amigável em URLs inexistentes, para navegar sem erros.

#### Área Administrativa (`admin`)
4. **Dashboard administrativo (Essencial):** Como `admin`, quero visualizar indicadores básicos (total de imóveis, imóveis disponíveis/alugados, locações ativas e pagamentos pendentes/atrasados), para ter uma visão rápida da operação.
5. **CRUD de Tipos de Imóveis (Essencial):** Como `admin`, quero cadastrar, listar, editar, ativar/inativar e excluir tipos de imóveis, para padronizar as categorias.
6. **CRUD de Imóveis (Essencial):** Como `admin`, quero cadastrar, consultar, filtrar, editar e excluir imóveis vinculados a um tipo, para manter a carteira atualizada.
7. **Gerenciamento de Locações (Essencial):** Como `admin`, quero registrar, consultar, editar e encerrar/cancelar locações ligando um imóvel a um usuário, para controlar os contratos.
8. **Gestão de Pagamentos de Aluguel (Essencial):** Como `admin`, quero lançar cobranças ligadas a uma locação, marcar pagamentos como pagos e editar ou excluir lançamentos, para controlar recebimentos e vencimentos.
9. **Gestão de usuários cadastrados (Essencial):** Como `admin`, quero consultar, editar (nome/perfil) e excluir outras contas cadastradas, para selecionar o inquilino correto ao criar uma locação e manter os acessos organizados.
10. **Filtros rápidos por status (Complementar):** Como `admin`, quero filtrar imóveis, locações e pagamentos por status, para localizar rapidamente registros específicos.

#### Área do Usuário Comum (`usuario`)
11. **Visualização de imóveis permitidos (Essencial):** Como `usuario`, quero visualizar imóveis disponíveis e os imóveis das minhas locações, para acompanhar os dados do imóvel.
12. **Consulta das próprias locações (Essencial):** Como `usuario`, quero consultar minhas próprias locações (imóvel, vigência, valor mensal e status), para acompanhar meus contratos.
13. **Acompanhamento de pagamentos e vencimentos (Essencial):** Como `usuario`, quero ver pagamentos pendentes/atrasados e próximos vencimentos das minhas locações, para me organizar financeiramente.
14. **Consulta do histórico de pagamentos (Essencial):** Como `usuario`, quero consultar pagamentos já realizados com data e valor, para ter comprovação do histórico.
15. **Resumo pessoal inicial (Complementar):** Como `usuario`, quero ver um resumo simples da minha locação ativa e próximo vencimento ao entrar, para encontrar o principal rapidamente.

---

## 3. Arquitetura e Stack Tecnológica

| Tecnologia | Papel na aplicação |
| :--- | :--- |
| **React + Vite (JavaScript)** | Interface baseada em componentes reutilizáveis, `props`, `state` e `Context`. Build rápido com Vite, sem TypeScript. |
| **Tailwind CSS v4 (`@tailwindcss/vite`)** | Estilização utilitária direta, responsiva e consistente com `docs/design.md` (sem bibliotecas de componentes prontos). |
| **React Router (`react-router-dom`)** | Roteamento SPA com `Layout` + `<Outlet />`, `RotaPrivada`, `RotaAdmin` com `<Navigate replace />` e página 404. |
| **TanStack Query (`@tanstack/react-query`)** | Leitura (`useQuery`), gravação (`useMutation`), `retry: 1` e atualização automática via `invalidateQueries`. |
| **Supabase Auth + PostgreSQL + RLS** | Autenticação JWT, banco relacional persistente e autorização real no banco via `@supabase/supabase-js` usando apenas chaves `VITE_`. |
| **Git, GitHub e Vercel** | Controle de versão por etapa e deploy do frontend (`Root Directory = frontend` + `vercel.json` com rewrite para `/index.html`). |

### Fluxo de dados entre interface, Supabase e banco

```mermaid
flowchart LR
    UI["Páginas e Componentes React"] -->|"useQuery / useMutation"| TQ["TanStack Query (retry: 1)"]
    TQ -->|"chama funções"| SVC["Camada services/ (if error throw error)"]
    SVC -->|"chave pública VITE_"| SDK["Supabase SDK (@supabase/supabase-js)"]
    SDK -->|"Requisição + JWT"| AUTH["Supabase Auth + API"]
    AUTH -->|"Valida auth.uid() e is_admin()"| RLS["PostgreSQL + Políticas RLS"]
    RLS -->|"Dados autorizados ou erro"| TQ
    TQ -->|"Loading, Erro, Vazio, Sucesso"| UI
```

### Estrutura de pastas do repositório

```text
Trabalho_FrontEnd_GP2/
├── docs/                       # Concepção (concepcao.md) e direção visual (design.md)
├── specs/                      # Modelo de dados e matriz de permissões/rotas
├── database/
│   └── schema.sql              # Script SQL comentado das 5 tabelas, trigger, is_admin() e RLS
├── frontend/
│   ├── .env                    # Variáveis locais VITE_ (ignorado pelo Git)
│   ├── .env.example            # Modelo das variáveis de ambiente
│   ├── vercel.json             # Rewrite de rotas SPA para /index.html
│   └── src/
│       ├── components/         # Componentes reutilizáveis
│       ├── pages/              # Telas públicas, admin e usuário
│       ├── contexts/           # AuthContext
│       ├── services/           # Cliente Supabase e funções de acesso aos dados
│       ├── routes/             # RotaPrivada, RotaAdmin e definição de rotas
│       ├── App.jsx
│       └── main.jsx
├── .gitignore
└── README.md
```

---

## 4. Checklist de Atendimento à Avaliação

> **Observação:** Todos os 24 requisitos obrigatórios da avaliação foram implementados, validados no banco de dados com registros reais e publicados em produção na Vercel (`https://imob-gest.vercel.app`).

| # | Requisito obrigatório | Como será atendido | Status atual |
| :-: | :--- | :--- | :---: |
| 1 | Trabalho individual | Escopo enxuto, código simples e comentado em português. | Concluído |
| 2 | Frontend com React + Vite | Projeto em `frontend/` (JavaScript + Tailwind v4). | Concluído |
| 3 | Supabase como backend gerenciado | Auth, PostgreSQL e API via `@supabase/supabase-js` em `services/`. | Concluído |
| 4 | Banco real e persistente (PostgreSQL) | `database/schema.sql` aplicado e verificado no Supabase com dados reais. | Concluído |
| 5 | Mínimo de 5 tabelas (`perfis` + 4 do domínio) | `perfis`, `tipos_imoveis`, `imoveis`, `locacoes`, `pagamentos_alugueis`. | Concluído |
| 6 | Pelo menos 2 entidades de negócio relacionadas | 4 entidades de negócio ligadas por FKs (`tipos_imoveis → imoveis → locacoes → pagamentos_alugueis`). | Concluído |
| 7 | Autenticação de usuários | Supabase Auth + `AuthContext` + `/login` e `/cadastro`. | Concluído |
| 8 | Pelo menos dois perfis (`admin` e `usuario`) | `perfis.perfil` com trigger `'usuario'` e `admin` promovido via SQL. | Concluído |
| 9 | Permissões diferentes e coerentes | Matriz de permissões aplicada com RLS + `is_admin()`. | Concluído |
| 10 | CRUD compatível com o domínio | CRUD na área admin para Tipos, Imóveis, Locações e Pagamentos. | Concluído |
| 11 | Organização adequada do projeto React | Separação em `components/`, `pages/`, `contexts/`, `services/`, `routes/` e `utils/`. | Concluído |
| 12 | Componentes reutilizáveis | `Layout`, `EstadoTela`, `BadgeStatus`, `CabecalhoPagina`, `FiltroStatus`, `ModalConfirmacao` e formulários únicos. | Concluído |
| 13 | Uso coerente de Props | Dados, callbacks, item em edição e mensagens passados via props. | Concluído |
| 14 | Uso de State | Formulários controlados, filtros e controle de modais. | Concluído |
| 15 | Eventos e formulários | `onSubmit`, `onChange`, `onClick` em auth e CRUDs. | Concluído |
| 16 | Listas e renderização condicional | `.map()` com `key` e exibição condicional por perfil e estado. | Concluído |
| 17 | React Router e navegação | `Layout` + `<Outlet />`, rotas `/admin/*`, rotas usuário e 404. | Concluído |
| 18 | Rotas protegidas por autenticação e perfil | `RotaPrivada` e `RotaAdmin` com `<Navigate replace />` + RLS. | Concluído |
| 19 | Comunicação com dados remotos | Funções dedicadas em `frontend/src/services/`. | Concluído |
| 20 | Tratamento visual de Loading, Erro e Sucesso | Todas as telas com Loading, Erro ("Tentar novamente"), Vazio e Sucesso. | Concluído |
| 21 | Utilização de TanStack Query | `useQuery` e `useMutation` com `retry: 1` e `invalidateQueries`. | Concluído |
| 22 | Interface organizada, agradável e responsiva | Tailwind v4 + `docs/design.md` + auditoria/polimento `/impeccable`. | Concluído |
| 23 | Versionamento com Git e GitHub | `.gitignore` configurado + commits por etapa enviados ao GitHub. | Concluído |
| 24 | Aplicação publicada na Vercel | Publicado em `https://imob-gest.vercel.app` (`Root Directory = frontend`, `frontend/vercel.json` validado com 200 OK). | Concluído |
