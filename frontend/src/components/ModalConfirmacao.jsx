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
        className="fixed inset-0 bg-black/45"
        onClick={() => {
          if (!carregando) aoCancelar()
        }}
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-surface p-6">
        <h2
          id="modal-confirmacao-titulo"
          className="font-display text-xl font-semibold text-ink"
        >
          {titulo}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{mensagem}</p>

        {erro && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-text"
          >
            {erro}
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={carregando}
            onClick={aoCancelar}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={carregando}
            onClick={aoConfirmar}
            className="rounded-lg bg-danger-text px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-danger-hover disabled:opacity-60"
          >
            {carregando ? 'Excluindo...' : 'Excluir definitivamente'}
          </button>
        </div>
      </div>
    </div>
  )
}
