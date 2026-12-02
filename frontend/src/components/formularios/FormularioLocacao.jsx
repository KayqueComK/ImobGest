import { useEffect, useState } from 'react'
import { dataHojeIso, formatarMoeda } from '../../utils/formatadores'

// Formulário controlado único para CRIAR e EDITAR uma Locação.
export default function FormularioLocacao({
  itemEmEdicao = null,
  imoveis = [],
  inquilinos = [],
  aoSalvar,
  aoCancelar,
  enviando = false,
  erroExterno = '',
}) {
  const [idImovel, setIdImovel] = useState('')
  const [userId, setUserId] = useState('')
  const [dataInicio, setDataInicio] = useState(dataHojeIso())
  const [dataFim, setDataFim] = useState('')
  const [valorMensal, setValorMensal] = useState('')
  const [status, setStatus] = useState('ativa')
  const [erroLocal, setErroLocal] = useState('')

  useEffect(() => {
    if (itemEmEdicao) {
      setIdImovel(String(itemEmEdicao.id_imovel || ''))
      setUserId(itemEmEdicao.user_id || '')
      setDataInicio(itemEmEdicao.data_inicio || dataHojeIso())
      setDataFim(itemEmEdicao.data_fim || '')
      setValorMensal(String(itemEmEdicao.valor_mensal || ''))
      setStatus(itemEmEdicao.status || 'ativa')
    } else {
      const primeiroDisponivel = imoveis.find((im) => im.status === 'disponivel')
      setIdImovel(primeiroDisponivel ? String(primeiroDisponivel.id_imovel) : '')
      setUserId(inquilinos[0]?.user_id || '')
      setDataInicio(dataHojeIso())
      setDataFim('')
      setValorMensal(primeiroDisponivel ? String(primeiroDisponivel.valor) : '')
      setStatus('ativa')
    }
    setErroLocal('')
  }, [itemEmEdicao, imoveis, inquilinos])

  function handleTrocaImovel(novoId) {
    setIdImovel(novoId)
    if (!itemEmEdicao) {
      const imovelSelecionado = imoveis.find(
        (im) => String(im.id_imovel) === String(novoId)
      )
      if (imovelSelecionado) {
        setValorMensal(String(imovelSelecionado.valor))
      }
    }
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErroLocal('')

    if (!idImovel) {
      setErroLocal('Selecione um imóvel para a locação.')
      return
    }
    if (!userId) {
      setErroLocal('Selecione o usuário inquilino.')
      return
    }
    if (!dataInicio) {
      setErroLocal('Informe a data de início da locação.')
      return
    }
    if (dataFim && dataFim < dataInicio) {
      setErroLocal('A data de término não pode ser anterior à data de início.')
      return
    }
    const valorNumerico = Number(valorMensal)
    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErroLocal('Informe um valor mensal maior que zero.')
      return
    }

    await aoSalvar({
      id_imovel: Number(idImovel),
      user_id: userId,
      data_inicio: dataInicio,
      data_fim: dataFim || null,
      valor_mensal: valorNumerico,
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
          {itemEmEdicao ? 'Editar locação' : 'Registrar nova locação'}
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
            htmlFor="locacao-imovel"
            className="block text-sm font-medium text-ink"
          >
            Imóvel *
          </label>
          <select
            id="locacao-imovel"
            required
            value={idImovel}
            onChange={(e) => handleTrocaImovel(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="">Selecione um imóvel...</option>
            {imoveis.map((im) => (
              <option key={im.id_imovel} value={im.id_imovel}>
                {im.endereco} — {formatarMoeda(im.valor)} ({im.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="locacao-inquilino"
            className="block text-sm font-medium text-ink"
          >
            Inquilino (usuário comum) *
          </label>
          <select
            id="locacao-inquilino"
            required
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="">Selecione um inquilino...</option>
            {inquilinos.map((pes) => (
              <option key={pes.user_id} value={pes.user_id}>
                {pes.nome}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="locacao-inicio"
            className="block text-sm font-medium text-ink"
          >
            Data de início *
          </label>
          <input
            id="locacao-inicio"
            type="date"
            required
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          />
        </div>

        <div>
          <label
            htmlFor="locacao-fim"
            className="block text-sm font-medium text-ink"
          >
            Data de término (opcional)
          </label>
          <input
            id="locacao-fim"
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          />
        </div>

        <div>
          <label
            htmlFor="locacao-valor"
            className="block text-sm font-medium text-ink"
          >
            Valor mensal acordado (R$) *
          </label>
          <input
            id="locacao-valor"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={valorMensal}
            onChange={(e) => setValorMensal(e.target.value)}
            className="imob-input tabular-nums mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          />
        </div>

        <div>
          <label
            htmlFor="locacao-status"
            className="block text-sm font-medium text-ink"
          >
            Status do contrato *
          </label>
          <select
            id="locacao-status"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)]"
          >
            <option value="ativa">Ativa</option>
            <option value="encerrada">Encerrada</option>
            <option value="cancelada">Cancelada</option>
          </select>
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
              : 'Criar locação'}
        </button>
      </div>
    </form>
  )
}
