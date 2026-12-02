import { useEffect } from 'react'

// Modal reutilizável de confirmação obrigatória antes de qualquer exclusão.
// Fecha com a tecla Escape ou clique fora, exceto enquanto a exclusão está em andamento.
export default function ModalConfirmacao({
  aberto,
  titulo = 'Confirmar exclusão',
  mensagem,
  erro = '',
  carregando = false,
  aoConfirmar,
  aoCancelar,
}) {
  useEffect(() => {
    if (!aberto) return undefined

    function handleKeyDown(evento) {
      if (evento.key === 'Escape' && !carregando) {
        aoCancelar()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [aberto, carregando, aoCancelar])

  if (!aberto) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-confirmacao-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-sidebar/45 backdrop-blur-[3px]"
        onClick={() => {
          if (!carregando) aoCancelar()
        }}
      />
      <div className="imob-card-elevated imob-animate-in relative z-10 w-full max-w-md rounded-2xl border border-border/90 bg-surface p-6">
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-danger-border bg-danger-bg text-danger-text"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
              <path d="M10.3 3.9 2.6 17.4A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.6L13.7 3.9a1.9 1.9 0 0 0-3.4 0Z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h2
              id="modal-confirmacao-titulo"
              className="font-display text-xl font-semibold text-ink"
            >
              {titulo}
            </h2>

            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              {mensagem}
            </p>
          </div>
        </div>

        {erro && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-text"
          >
            {erro}
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-border/80 pt-4">
          <button
            type="button"
            disabled={carregando}
            onClick={aoCancelar}
            className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={carregando}
            onClick={aoConfirmar}
            className="rounded-xl bg-danger-text px-4 py-2 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(125,33,34,0.25),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-danger-hover disabled:opacity-60"
          >
            {carregando ? 'Excluindo...' : 'Excluir definitivamente'}
          </button>
        </div>
      </div>
    </div>
  )
}
