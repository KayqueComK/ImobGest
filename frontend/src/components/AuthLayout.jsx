// Layout compartilhado para as páginas públicas de Login e Cadastro.
export default function AuthLayout({ titulo, subtitulo, children }) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-12">
      {/* Painel institucional escuro no desktop */}
      <section className="imob-auth-grid relative hidden border-r border-white/5 bg-sidebar px-10 py-12 text-sidebar-text lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_10px_rgba(0,0,0,0.25)]">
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
          <h2 className="font-display text-3xl font-semibold leading-snug text-white">
            Imóveis, contratos e pagamentos organizados em um só lugar.
          </h2>
          <p className="text-sm leading-relaxed text-[#C8D4CF]">
            Substitua planilhas dispersas por um acompanhamento claro para
            administradores e inquilinos, com permissões protegidas diretamente
            no banco de dados.
          </p>

          <dl className="grid grid-cols-2 gap-3.5 pt-2 text-sm">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <dt className="font-semibold text-white">Administração</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#B6C4BE]">
                Gestão de tipos, imóveis, locações e cobranças.
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <dt className="font-semibold text-white">Inquilinos</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#B6C4BE]">
                Consulta transparente de contratos e vencimentos.
              </dd>
            </div>
          </dl>
        </div>

        <p className="text-xs text-[#9BB0A7]">
          Desenvolvimento Front-end · Etapa 2
        </p>
      </section>

      {/* Coluna do formulário */}
      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md">
          {/* Marca visível apenas no mobile */}
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-xs">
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

          <div className="imob-card-elevated imob-animate-in rounded-2xl border border-border/85 bg-surface p-7 sm:p-9">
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
