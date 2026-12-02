// Cabeçalho padrão das páginas internas com título, descrição e ação opcional à direita.
export default function CabecalhoPagina({ titulo, descricao, acao = null }) {
  return (
    <div className="flex flex-col gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[1.875rem]">
          {titulo}
        </h1>
        {descricao && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
            {descricao}
          </p>
        )}
      </div>
      {acao && <div className="shrink-0">{acao}</div>}
    </div>
  )
}
