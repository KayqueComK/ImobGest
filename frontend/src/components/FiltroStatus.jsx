// Barra de filtros por status usando state controlado no componente pai.
export default function FiltroStatus({ opcoes, valorAtual, aoMudar }) {
  return (
    <div
      role="group"
      aria-label="Filtrar por status"
      className="flex flex-wrap items-center gap-2"
    >
      {opcoes.map((opcao) => {
        const selecionado = valorAtual === opcao.valor
        return (
          <button
            key={opcao.valor}
            type="button"
            aria-pressed={selecionado}
            onClick={() => aoMudar(opcao.valor)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              selecionado
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink'
            }`}
          >
            <span>{opcao.label}</span>
            {typeof opcao.quantidade === 'number' && (
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                  selecionado
                    ? 'bg-white/20 text-white'
                    : 'bg-surface-muted text-ink'
                }`}
              >
                {opcao.quantidade}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
