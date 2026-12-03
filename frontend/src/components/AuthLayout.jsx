// Layout compartilhado para as páginas públicas de Login e Cadastro.
// `fundo` é opcional e fica atrás de todo o conteúdo.
export default function AuthLayout({ titulo, subtitulo, fundo = null, children }) {
  return (
    <div
      className={`relative isolate min-h-screen bg-canvas lg:grid lg:grid-cols-12 ${
        fundo ? 'sobre-fundo' : ''
      }`}
    >
      {fundo}

      {/* Painel institucional escuro no desktop */}
      <section className="relative hidden border-r vidro-lateral border-border px-10 py-12 text-sidebar-text lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_10px_rgba(0,0,0,0.25)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M3 11 12 4l9 7" />
              <path d="M5 10v10h14V10" />
              <path d="M10 20v-5h4v5" />
            </svg>
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">
            ImobGest
          </span>
        </div>

        <div className="max-w-md space-y-6">
          <h2 className="font-display text-3xl font-semibold leading-snug text-ink">
            Imóveis, contratos e pagamentos organizados em um só lugar.
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Substitua planilhas dispersas por um acompanhamento claro para
            administradores e inquilinos, com permissões protegidas diretamente
            no banco de dados.
          </p>

          <dl className="grid grid-cols-2 gap-3.5 pt-2 text-sm">
            <div className="rounded-xl border border-border bg-surface p-4">
              <dt className="font-semibold text-ink">Administração</dt>
              <dd className="mt-1 text-xs leading-relaxed text-ink-muted">
                Gestão de tipos, imóveis, locações e cobranças.
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <dt className="font-semibold text-ink">Inquilinos</dt>
              <dd className="mt-1 text-xs leading-relaxed text-ink-muted">
                Consulta transparente de contratos e vencimentos.
              </dd>
            </div>
          </dl>
        </div>

        <p className="text-xs text-ink-muted">
          Desenvolvimento Front-end · Etapa 2
        </p>
      </section>

      {/* Coluna do formulário */}
      <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md">
          {/* Marca visível apenas no mobile */}
          <div
            className={`mb-6 flex w-fit items-center gap-2.5 lg:hidden ${
              fundo ? 'vidro-painel rounded-2xl py-2 pl-2 pr-4' : ''
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary shadow-xs">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M3 11 12 4l9 7" />
                <path d="M5 10v10h14V10" />
              </svg>
            </div>
            <span className="font-display text-xl font-semibold text-ink">
              ImobGest
            </span>
          </div>

          <div className="vidro-painel imob-animate-in rounded-2xl p-7 sm:p-9">
            <h1 className="font-display text-2xl font-semibold text-ink">
              {titulo}
            </h1>
            {subtitulo && (
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {subtitulo}
              </p>
            )}

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
