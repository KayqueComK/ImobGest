import { useEffect, useState } from 'react'

// Formulário controlado único para CRIAR e EDITAR um Imóvel.
export default function FormularioImovel({
  itemEmEdicao = null,
  tiposImoveis = [],
  aoSalvar,
  aoCancelar,
  enviando = false,
  erroExterno = '',
}) {
  const [idTipoImovel, setIdTipoImovel] = useState('')
  const [endereco, setEndereco] = useState('')
  const [valor, setValor] = useState('')
  const [status, setStatus] = useState('disponivel')
  const [erroLocal, setErroLocal] = useState('')

  // Exibe tipos ativos ou o tipo já vinculado ao imóvel que está sendo editado
  const tiposDisponiveis = tiposImoveis.filter(
    (tipo) =>
      tipo.ativo ||
      (itemEmEdicao && Number(tipo.id_tipo_imovel) === Number(itemEmEdicao.id_tipo_imovel))
  )

  useEffect(() => {
    if (itemEmEdicao) {
      setIdTipoImovel(String(itemEmEdicao.id_tipo_imovel || ''))
      setEndereco(itemEmEdicao.endereco || '')
      setValor(String(itemEmEdicao.valor || ''))
      setStatus(itemEmEdicao.status || 'disponivel')
    } else {
      const primeiroAtivo = tiposImoveis.find((t) => t.ativo)
      setIdTipoImovel(primeiroAtivo ? String(primeiroAtivo.id_tipo_imovel) : '')
      setEndereco('')
      setValor('')
      setStatus('disponivel')
    }
    setErroLocal('')
  }, [itemEmEdicao, tiposImoveis])

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErroLocal('')

    if (!idTipoImovel) {
      setErroLocal('Selecione um tipo de imóvel.')
      return
    }
    if (!endereco.trim()) {
      setErroLocal('Informe o endereço completo do imóvel.')
      return
    }
    const valorNumerico = Number(valor)
    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErroLocal('Informe um valor mensal de aluguel maior que zero.')
      return
    }

    await aoSalvar({
      id_tipo_imovel: Number(idTipoImovel),
      endereco: endereco.trim(),
      valor: valorNumerico,
      status,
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
          {itemEmEdicao ? 'Editar imóvel' : 'Cadastrar novo imóvel'}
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
            htmlFor="imovel-tipo"
            className="block text-sm font-medium text-ink"
          >
            Tipo de imóvel *
          </label>
          <select
            id="imovel-tipo"
            required
            value={idTipoImovel}
            onChange={(e) => setIdTipoImovel(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="">Selecione um tipo...</option>
            {tiposDisponiveis.map((tipo) => (
              <option key={tipo.id_tipo_imovel} value={tipo.id_tipo_imovel}>
                {tipo.nome}
                {!tipo.ativo ? ' (Inativo)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="imovel-status"
            className="block text-sm font-medium text-ink"
          >
            Status do imóvel *
          </label>
          <select
            id="imovel-status"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="disponivel">Disponível</option>
            <option value="alugado">Alugado</option>
            <option value="inativo">Inativo</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="imovel-endereco"
            className="block text-sm font-medium text-ink"
          >
            Endereço completo *
          </label>
          <input
            id="imovel-endereco"
            type="text"
            required
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
            placeholder="Ex.: Rua das Flores, 240 — Apto 302, Centro"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>

        <div>
          <label
            htmlFor="imovel-valor"
            className="block text-sm font-medium text-ink"
          >
            Valor mensal de referência (R$) *
          </label>
          <input
            id="imovel-valor"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="1850.00"
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>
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
              : 'Cadastrar imóvel'}
        </button>
      </div>
    </form>
  )
}
