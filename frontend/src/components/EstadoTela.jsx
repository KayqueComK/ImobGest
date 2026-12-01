// Componente reutilizável para padronizar os estados visuais (Loading, Erro e Vazio)
// exigidos em todas as telas com dados remotos.
// Demonstra o uso de Props (tipo, titulo, mensagem, aoTentarNovamente, acaoExtra).

export default function EstadoTela({
  tipo = 'loading',
  titulo,
  mensagem,
  aoTentarNovamente,
  acaoExtra = null,
}) {
  if (tipo === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-border bg-surface p-6"
      >
        <div className="space-y-4 animate-pulse">
          <div className="h-5 w-44 rounded bg-surface-muted" />
          <div className="h-4 w-72 max-w-full rounded bg-surface-muted" />
          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <div className="h-20 rounded-lg bg-surface-muted" />
            <div className="h-20 rounded-lg bg-surface-muted" />
            <div className="h-20 rounded-lg bg-surface-muted" />
          </div>
        </div>
        <p className="mt-4 text-sm font-medium text-ink-muted">
          {mensagem || 'Carregando informações...'}
        </p>
      </div>
    )
  }

  if (tipo === 'erro') {
    return (
      <div
        role="alert"
        className="rounded-xl border border-danger-border bg-danger-bg p-6 text-danger-text"
      >
        <div className="flex items-start gap-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 h-5 w-5 shrink-0"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16.5h.01" />
          </svg>
          <div className="space-y-2">
            <h2 className="text-base font-semibold">
              {titulo || 'Não foi possível carregar os dados'}
            </h2>
            <p className="text-sm text-danger-hover">
              {mensagem || 'Ocorreu uma falha na comunicação com o servidor.'}
            </p>
            {aoTentarNovamente && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={aoTentarNovamente}
                  className="inline-flex items-center rounded-lg bg-danger-text px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-danger-hover"
                >
                  Tentar novamente
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Estado Vazio
  return (
    <div className="rounded-xl border border-border bg-surface p-8 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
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
          <path d="M3 7h18" />
          <path d="M5 7v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7" />
          <path d="M9 12h6" />
        </svg>
      </div>
      <h2 className="mt-3 text-base font-semibold text-ink">
        {titulo || 'Nenhum registro encontrado'}
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
        {mensagem || 'Ainda não existem itens cadastrados para exibir aqui.'}
      </p>
      {acaoExtra && <div className="mt-4">{acaoExtra}</div>}
    </div>
  )
}
