# Direção Visual e Sistema de Design — ImobGest

> Documento de referência visual do projeto **ImobGest**, alinhado à diretriz `/impeccable` (modo **Operate**) e implementado com **Tailwind CSS v4** sem bibliotecas de componentes prontos.

---

## 1. Conceito e Personalidade Visual

- **Direção:** Editorial Imobiliário Contemporâneo — uma interface clara, serena e arquitetônica, com contraste alto e zero aparência de template genérico.
- **Modo de superfície (`Operate`):** prioridade absoluta para legibilidade, consistência entre telas, reconhecimento imediato das ações e fluxo direto de trabalho (administração e consulta de inquilinos).

---

## 2. Paleta de Cores

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| `--color-canvas` | `#F6F4EF` | Fundo geral das páginas (alabastro quente) |
| `--color-surface` | `#FFFFFF` | Cartões, tabelas e formulários |
| `--color-surface-muted` | `#EFECE5` | Superfícies secundárias e skeletons |
| `--color-border` | `#E4DFD5` | Bordas sutis (1px sólido, sem sombras concorrentes) |
| `--color-sidebar` | `#142620` | Barra lateral fixa e painel institucional (verde-ardósia escuro) |
| `--color-sidebar-hover` | `#233F35` | Estado hover/ativo suave na navegação escura |
| `--color-sidebar-text` | `#F5F2EB` | Texto principal sobre fundo escuro |
| `--color-primary` | `#1F5E4B` | Botões primários, links ativos e anéis de foco (verde-floresta) |
| `--color-primary-hover` | `#17493A` | Hover da ação primária |
| `--color-accent` | `#B85D3B` | Acento secundário pontual (terracota arquitetônica) |
| `--color-ink` | `#1B2420` | Títulos e texto principal |
| `--color-ink-muted` | `#53615B` | Subtítulos, labels auxiliares e metadados |

### Cores semânticas de status (badges e feedbacks)
- **Positivo / Disponível / Ativa / Pago:** fundo `#E7F4EE`, texto `#165943`, borda `#BFE3D3`
- **Atenção / Alugado / Pendente:** fundo `#FEF5E6`, texto `#92530E`, borda `#F5D9A6`
- **Neutro / Inativo / Encerrada:** fundo `#EFECE6`, texto `#4F5753`, borda `#DDD7CC`
- **Erro / Cancelada / Atrasado:** fundo `#FDECEB`, texto `#9E2A2B`, borda `#F4C4C2`

---

## 3. Tipografia e Escala

- **Títulos de página e marca (`h1`, `h2`):** `Fraunces` (serifa editorial de alta legibilidade, peso 600/700, tracking máximo `-0.02em`).
- **Interface, labels, botões, tabelas e dados:** `Plus Jakarta Sans` (sans-serif geométrica limpa), utilizando `tabular-nums` em valores monetários (`R$`), datas e contadores.
- **Regras de uso:**
  - Nunca usar fonte display em botões, labels de formulário ou células de tabela.
  - Manter títulos diretos, sem rótulos/kickers acima dos headings e sem numeração decorativa.

---

## 4. Componentes, Estados e Acessibilidade

- **Superfícies e elevação sutil:** os containers mantêm borda `1px` (`#E4DFD5`) sobre o fundo alabastro `#F6F4EF` com classes utilitárias padronizadas em `frontend/src/index.css`:
  - `.imob-card` e `.imob-card-elevated` (sombra sutil direcional, sem excesso decorativo).
  - `.imob-input` (transição de borda e anel de foco suave no `#1F5E4B`).
  - `.imob-animate-in` (animação curta `180ms` respeitando `prefers-reduced-motion: reduce`).
  - `.imob-auth-grid` (grade sutil pontilhada no painel escuro institucional de login/cadastro).
- **Ícones:** apenas SVGs autorais com traço uniforme (`strokeWidth="1.75"`, `strokeLinecap="round"`, `strokeLinejoin="round"`), sem emojis como ícones de interface.
- **4 estados obrigatórios em telas com dados:**
  1. **Loading:** skeleton estruturado no ritmo da página.
  2. **Erro:** mensagem clara explicando o problema + botão **"Tentar novamente"**.
  3. **Vazio:** orientação útil sobre o que fazer ou cadastrar em seguida.
  4. **Sucesso:** conteúdo principal exibido de forma clara e responsiva.
- **Acessibilidade:**
  - Todo campo possui `<label htmlFor="...">` explícito.
  - Foco visível (`outline: 2px solid #1F5E4B`, `outline-offset: 2px`).
  - Seleção de texto personalizada (`#1F5E4B` com texto branco) e `caret-color` coerente.
  - Navegação responsiva: sidebar fixa no desktop (`lg:`) e cabeçalho + menu gaveta (*drawer*) acessível no mobile.
