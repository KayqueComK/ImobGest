import IndicadorLiquido from './IndicadorLiquido'

// Barra de filtros por status usando state controlado no componente pai.
export default function FiltroStatus({ opcoes, valorAtual, aoMudar }) {
  return (
    <div
      role="group"
      aria-label="Filtrar por status"
      className="vidro relative inline-flex max-w-full flex-wrap items-center gap-1 rounded-3xl p-1"
    >
      <IndicadorLiquido
        seletor='[aria-pressed="true"]'
        chave={valorAtual}
        className="rounded-full"
      />
      {opcoes.map((opcao) => {
        const selecionado = valorAtual === opcao.valor
        return (
          <button
            key={opcao.valor}
            type="button"
            aria-pressed={selecionado}
            onClick={() => aoMudar(opcao.valor)}
            className={`relative z-10 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${
              selecionado
                ? 'font-semibold text-on-primary'
                : 'font-medium text-ink-muted hover:text-ink'
            }`}
          >
            <span>{opcao.label}</span>
            {typeof opcao.quantidade === 'number' && (
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                  selecionado
                    ? 'bg-[#D0FF00] text-black'
                    : 'bg-surface-muted text-ink-muted'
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
