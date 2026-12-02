// Barra de filtros por status usando state controlado no componente pai.
export default function FiltroStatus({ opcoes, valorAtual, aoMudar }) {
  return (
    <div
      role="group"
      aria-label="Filtrar por status"
      className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-border/80 bg-surface-muted/85 p-1 shadow-[inset_0_1px_2px_rgba(27,36,32,0.04)]"
    >
      {opcoes.map((opcao) => {
        const selecionado = valorAtual === opcao.valor
        return (
          <button
            key={opcao.valor}
            type="button"
            aria-pressed={selecionado}
            onClick={() => aoMudar(opcao.valor)}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-all duration-150 ${
              selecionado
                ? 'bg-surface font-semibold text-ink shadow-[0_1px_3px_rgba(27,36,32,0.10),0_1px_1px_rgba(27,36,32,0.04)] ring-1 ring-border/70'
                : 'font-medium text-ink-muted hover:bg-surface/55 hover:text-ink'
            }`}
          >
            <span>{opcao.label}</span>
            {typeof opcao.quantidade === 'number' && (
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                  selecionado
                    ? 'bg-primary text-white'
                    : 'bg-surface/80 text-ink-muted'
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
