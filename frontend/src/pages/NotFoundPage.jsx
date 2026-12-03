import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center bg-canvas justify-center px-4 py-12">
      <div className="vidro-painel imob-animate-in w-full max-w-md rounded-2xl p-8 text-center">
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
            className="vidro vidro-botao vidro-primario inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
  )
}
