import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="imob-card-elevated imob-animate-in w-full max-w-md rounded-2xl border border-border/85 bg-surface p-8 text-center">
        <span className="tabular-nums inline-flex items-center rounded-full border border-warning-border bg-warning-bg px-3 py-1 text-xs font-semibold text-accent">
          Erro 404
        </span>
        <h1 className="font-display mt-3 text-2xl font-semibold text-ink">
          Página não encontrada
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          O endereço acessado não existe ou foi movido. Volte para a tela
          inicial do ImobGest.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,38,32,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-primary-hover"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
  )
}
