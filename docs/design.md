# Direção Visual e Sistema de Design — ImobGest

> Documento de referência visual do projeto **ImobGest**, alinhado à diretriz `/impeccable` (modo **Operate**) e implementado com **Tailwind CSS v4** sem bibliotecas de componentes prontos.

---

## 1. Conceito e Personalidade Visual

- **Direção:** Noturno com Liquid Glass — fundo preto, letras `#FEFFFC` e detalhes em `#D0FF00` e `#8116E0`.
- **Modo de superfície (`Operate`):** prioridade absoluta para legibilidade, consistência entre telas, reconhecimento imediato das ações e fluxo direto de trabalho (administração e consulta de inquilinos).

---

## 2. Paleta de Cores

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| `--color-canvas` | `#000000` | Fundo geral (preto) |
| `--color-surface` | `#0B0A0D` | Cartões, tabelas e formulários |
| `--color-surface-muted` | `#19171D` | Superfícies secundárias e skeletons |
| `--color-border` | `#2B2831` | Bordas sutis |
| `--color-sidebar` | `#000000` | Barra lateral e painel institucional (preto) |
| `--color-sidebar-hover` | `#19171D` | Hover na navegação |
| `--color-sidebar-text` | `#FEFFFC` | Texto da navegação |
| `--color-primary` | `#8116E0` | Vidro roxo: botões principais e opção selecionada |
| `--color-primary-hover` | `#9434EA` | Roxo mais claro |
| `--color-accent` | `#D0FF00` | Lima: links, foco, barras e destaques |
| `--color-ink` | `#FEFFFC` | Letras e mensagens |
| `--color-ink-muted` | `#B4B3B6` | Textos auxiliares |

### Cores de status
O texto é sempre `#FEFFFC`. A cor aparece no ponto, no ícone e na borda:
- **Positivo:** lima `#D0FF00`
- **Atenção:** lilás `#B36BF5`
- **Neutro:** cinza `#8E8C92`
- **Erro e exclusão:** vermelho `#FF5566` (única cor fora da paleta, para sinalizar risco)

### Modo claro e escuro
- A tabela acima é o modo escuro. O claro (`html[data-tema="claro"]` em `index.css`) usa fundo `#FEFFFC`, letras pretas e roxo `#8116E0` em links e foco. O lima fica em preenchimentos e bordas.
- O tema inicial segue o navegador/Windows. O botão da barra lateral troca o modo e lembra a escolha; voltar ao modo do sistema apaga a escolha.
- `TemaContext.jsx` controla a troca; um script em `index.html` evita a piscada de cor ao abrir.

---

## 3. Tipografia e Escala

- **Títulos de página e marca (`h1`, `h2`):** `Fraunces` (serifa editorial de alta legibilidade, peso 600/700, tracking máximo `-0.02em`).
- **Interface, labels, botões, tabelas e dados:** `Plus Jakarta Sans` (sans-serif geométrica limpa), utilizando `tabular-nums` em valores monetários (`R$`), datas e contadores.
- **Regras de uso:**
  - Nunca usar fonte display em botões, labels de formulário ou células de tabela.
  - Manter títulos diretos, sem rótulos/kickers acima dos headings e sem numeração decorativa.

---

## 4. Componentes, Estados e Acessibilidade

- **Liquid Glass (`.vidro` em `index.css`):** vidro fosco e translúcido, com aro de luz e reflexo curvo. Roxo com aro lima em botões principais e seleção; neutro nos demais. Toasts têm efeito de lente no Chromium. `.vidro-painel` (cartões) e `.vidro-lateral` (barra lateral) são versões mais calmas. Fundos animados (React Bits): `Heatwave` no login (`FundoLogin.jsx`) e `Particles` na área logada (`FundoSistema.jsx`). Com fundo animado, a classe `.sobre-fundo` deixa os painéis mais opacos.
- **`IndicadorLiquido`:** gota de vidro que desliza e estica até a opção selecionada (barra lateral e filtros).
- **Toasts (`ToastContext`):** `toast.sucesso`, `toast.info` e `toast.erro`. Duram 5s (erro: 8s) e pausam com mouse ou foco.
- **Preferências do sistema:** respeita movimento e transparência reduzidos.
- **Ícones:** apenas SVGs autorais com traço uniforme (`strokeWidth="1.75"`, `strokeLinecap="round"`, `strokeLinejoin="round"`), sem emojis como ícones de interface.
- **4 estados obrigatórios em telas com dados:**
  1. **Loading:** skeleton estruturado no ritmo da página.
  2. **Erro:** mensagem clara explicando o problema + botão **"Tentar novamente"**.
  3. **Vazio:** orientação útil sobre o que fazer ou cadastrar em seguida.
  4. **Sucesso:** conteúdo principal exibido de forma clara e responsiva.
- **Acessibilidade:**
  - Todo campo possui `<label htmlFor="...">` explícito.
  - Foco visível (`outline: 2px solid #D0FF00`, `outline-offset: 2px`).
  - Seleção de texto personalizada (`#D0FF00` com texto preto) e `caret-color` coerente.
  - Navegação responsiva: sidebar fixa no desktop (`lg:`) e cabeçalho + menu gaveta (*drawer*) acessível no mobile.
