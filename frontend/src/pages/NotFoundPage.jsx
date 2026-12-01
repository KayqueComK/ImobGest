import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-8 text-center">
        <p className="tabular-nums text-sm font-semibold text-accent">Erro 404</p>
        <h1 className="font-display mt-2 text-2xl font-semibold text-ink">
          Página não encontrada
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          O endereço acessado não existe ou foi movido. Volte para a tela
          inicial do ImobGest.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
  )
}
