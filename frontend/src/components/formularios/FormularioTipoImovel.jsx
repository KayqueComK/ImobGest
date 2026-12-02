import { useEffect, useState } from 'react'

// Formulário controlado reutilizável para CRIAR e EDITAR um Tipo de Imóvel.
export default function FormularioTipoImovel({
  itemEmEdicao = null,
  aoSalvar,
  aoCancelar,
  enviando = false,
  erroExterno = '',
}) {
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [ativo, setAtivo] = useState(true)
  const [erroLocal, setErroLocal] = useState('')

  useEffect(() => {
    if (itemEmEdicao) {
      setNome(itemEmEdicao.nome || '')
      setDescricao(itemEmEdicao.descricao || '')
      setAtivo(Boolean(itemEmEdicao.ativo))
    } else {
      setNome('')
      setDescricao('')
      setAtivo(true)
    }
    setErroLocal('')
  }, [itemEmEdicao])

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErroLocal('')

    if (!nome.trim()) {
      setErroLocal('Informe o nome do tipo de imóvel.')
      return
    }

    await aoSalvar({
      nome: nome.trim(),
      descricao: descricao.trim(),
      ativo,
    })
  }

  const erroExibido = erroLocal || erroExterno

  return (
    <form
      onSubmit={handleSubmit}
      className="imob-card imob-animate-in rounded-2xl border border-border/85 bg-surface p-6"
      noValidate
    >
      <div className="flex items-center justify-between gap-4 border-b border-border/80 pb-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          {itemEmEdicao ? 'Editar tipo de imóvel' : 'Novo tipo de imóvel'}
        </h2>
        <button
          type="button"
          onClick={aoCancelar}
          className="rounded-lg px-2.5 py-1 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          Fechar
        </button>
      </div>

      {erroExibido && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-text"
        >
          {erroExibido}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tipo-nome"
            className="block text-sm font-medium text-ink"
          >
            Nome da categoria *
          </label>
          <input
            id="tipo-nome"
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Apartamento, Casa, Sala Comercial"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>

        <div>
          <label
            htmlFor="tipo-descricao"
            className="block text-sm font-medium text-ink"
          >
            Descrição (opcional)
          </label>
          <input
            id="tipo-descricao"
            type="text"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Breve descrição da categoria"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-border/75 bg-canvas/55 px-3.5 py-2.5">
        <input
          id="tipo-ativo"
          type="checkbox"
          checked={ativo}
          onChange={(e) => setAtivo(e.target.checked)}
          className="h-4 w-4 rounded border-border accent-primary"
        />
        <label htmlFor="tipo-ativo" className="text-sm font-medium text-ink">
          Tipo ativo para novos cadastros de imóveis
        </label>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-border/80 pt-4">
        <button
          type="button"
          onClick={aoCancelar}
          disabled={enviando}
          className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,38,32,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {enviando
            ? 'Salvando...'
            : itemEmEdicao
              ? 'Salvar alterações'
              : 'Cadastrar tipo'}
        </button>
      </div>
    </form>
  )
}
