import { useEffect, useState } from 'react'
import { dataHojeIso, formatarMoeda } from '../../utils/formatadores'

// Formulário controlado único para CRIAR e EDITAR um Pagamento de Aluguel.
export default function FormularioPagamento({
  itemEmEdicao = null,
  locacoes = [],
  aoSalvar,
  aoCancelar,
  enviando = false,
  erroExterno = '',
}) {
  const [idLocacao, setIdLocacao] = useState('')
  const [valor, setValor] = useState('')
  const [dataVencimento, setDataVencimento] = useState(dataHojeIso())
  const [status, setStatus] = useState('pendente')
  const [dataPagamento, setDataPagamento] = useState('')
  const [erroLocal, setErroLocal] = useState('')

  useEffect(() => {
    if (itemEmEdicao) {
      setIdLocacao(String(itemEmEdicao.id_locacao || ''))
      setValor(String(itemEmEdicao.valor || ''))
      setDataVencimento(itemEmEdicao.data_vencimento || dataHojeIso())
      setStatus(itemEmEdicao.status || 'pendente')
      setDataPagamento(itemEmEdicao.data_pagamento || '')
    } else {
      const primeiraAtiva = locacoes.find((loc) => loc.status === 'ativa') || locacoes[0]
      setIdLocacao(primeiraAtiva ? String(primeiraAtiva.id_locacao) : '')
      setValor(primeiraAtiva ? String(primeiraAtiva.valor_mensal) : '')
      setDataVencimento(dataHojeIso())
      setStatus('pendente')
      setDataPagamento('')
    }
    setErroLocal('')
  }, [itemEmEdicao, locacoes])

  function handleTrocaLocacao(novoId) {
    setIdLocacao(novoId)
    if (!itemEmEdicao) {
      const locacaoSelecionada = locacoes.find(
        (loc) => String(loc.id_locacao) === String(novoId)
      )
      if (locacaoSelecionada) {
        setValor(String(locacaoSelecionada.valor_mensal))
      }
    }
  }

  function handleTrocaStatus(novoStatus) {
    setStatus(novoStatus)
    if (novoStatus === 'pago') {
      if (!dataPagamento) setDataPagamento(dataHojeIso())
    } else {
      setDataPagamento('')
    }
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErroLocal('')

    if (!idLocacao) {
      setErroLocal('Selecione a locação vinculada ao pagamento.')
      return
    }
    const valorNumerico = Number(valor)
    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErroLocal('Informe um valor maior que zero.')
      return
    }
    if (!dataVencimento) {
      setErroLocal('Informe a data de vencimento.')
      return
    }
    if (status === 'pago' && !dataPagamento) {
      setErroLocal('Informe a data do pagamento para lançamentos com status "Pago".')
      return
    }

    await aoSalvar({
      id_locacao: Number(idLocacao),
      valor: valorNumerico,
      data_vencimento: dataVencimento,
      status,
      data_pagamento: status === 'pago' ? dataPagamento : null,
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
          {itemEmEdicao ? 'Editar pagamento' : 'Lançar novo pagamento'}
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
        <div className="sm:col-span-2">
          <label
            htmlFor="pagamento-locacao"
            className="block text-sm font-medium text-ink"
          >
            Locação (imóvel e inquilino) *
          </label>
          <select
            id="pagamento-locacao"
            required
            value={idLocacao}
            onChange={(e) => handleTrocaLocacao(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="">Selecione uma locação...</option>
            {locacoes.map((loc) => (
              <option key={loc.id_locacao} value={loc.id_locacao}>
                #{loc.id_locacao} · {loc.imoveis?.endereco || 'Imóvel'} —{' '}
                {loc.inquilino?.nome || 'Inquilino'} ({formatarMoeda(loc.valor_mensal)} ·{' '}
                {loc.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="pagamento-valor"
            className="block text-sm font-medium text-ink"
          >
            Valor (R$) *
          </label>
          <input
            id="pagamento-valor"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          />
        </div>

        <div>
          <label
            htmlFor="pagamento-vencimento"
            className="block text-sm font-medium text-ink"
          >
            Data de vencimento *
          </label>
          <input
            id="pagamento-vencimento"
            type="date"
            required
            value={dataVencimento}
            onChange={(e) => setDataVencimento(e.target.value)}
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          />
        </div>

        <div>
          <label
            htmlFor="pagamento-status"
            className="block text-sm font-medium text-ink"
          >
            Status do pagamento *
          </label>
          <select
            id="pagamento-status"
            required
            value={status}
            onChange={(e) => handleTrocaStatus(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="pendente">Pendente</option>
            <option value="pago">Pago</option>
            <option value="atrasado">Atrasado</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="pagamento-data-pagamento"
            className="block text-sm font-medium text-ink"
          >
            Data do pagamento {status === 'pago' ? '*' : '(somente quando pago)'}
          </label>
          <input
            id="pagamento-data-pagamento"
            type="date"
            disabled={status !== 'pago'}
            value={dataPagamento}
            onChange={(e) => setDataPagamento(e.target.value)}
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] disabled:bg-surface-muted disabled:text-ink-muted"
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
              : 'Lançar pagamento'}
        </button>
      </div>
    </form>
  )
}
