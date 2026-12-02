import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import FiltroStatus from '../../components/FiltroStatus'
import ModalConfirmacao from '../../components/ModalConfirmacao'
import FormularioPagamento from '../../components/formularios/FormularioPagamento'
import { listarLocacoes } from '../../services/locacoesService'
import {
  atualizarPagamento,
  criarPagamento,
  excluirPagamento,
  listarPagamentos,
  marcarPagamentoComoPago,
} from '../../services/pagamentosService'
import {
  dataHojeIso,
  formatarData,
  formatarMoeda,
  traduzirErroBanco,
} from '../../utils/formatadores'

export default function PagamentosAdminPage() {
  const queryClient = useQueryClient()

  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState(null)
  const [itemParaExcluir, setItemParaExcluir] = useState(null)
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroFormulario, setErroFormulario] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')
  const [erroAcaoRapida, setErroAcaoRapida] = useState('')

  const consultaPagamentos = useQuery({
    queryKey: ['pagamentos'],
    queryFn: listarPagamentos,
  })

  const consultaLocacoes = useQuery({
    queryKey: ['locacoes'],
    queryFn: listarLocacoes,
  })

  const mutacaoSalvar = useMutation({
    mutationFn: (dados) =>
      itemEmEdicao
        ? atualizarPagamento(itemEmEdicao.id_pagamento_aluguel, dados)
        : criarPagamento(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pagamentos'] })
      setMensagemSucesso(
        itemEmEdicao
          ? 'Pagamento atualizado com sucesso.'
          : 'Pagamento lançado com sucesso.'
      )
      setFormularioAberto(false)
      setItemEmEdicao(null)
      setErroFormulario('')
    },
    onError: (erro) => {
      setErroFormulario(traduzirErroBanco(erro))
    },
  })

  const mutacaoMarcarPago = useMutation({
    mutationFn: (id) => marcarPagamentoComoPago(id, dataHojeIso()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pagamentos'] })
      setErroAcaoRapida('')
      setMensagemSucesso('Pagamento marcado como pago na data de hoje.')
    },
    onError: (erro) => {
      setErroAcaoRapida(traduzirErroBanco(erro))
    },
  })

  const mutacaoExcluir = useMutation({
    mutationFn: (id) => excluirPagamento(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pagamentos'] })
      setMensagemSucesso('Lançamento de pagamento excluído com sucesso.')
      setItemParaExcluir(null)
      setErroExclusao('')
    },
    onError: (erro) => {
      setErroExclusao(traduzirErroBanco(erro))
    },
  })

  function abrirNovo() {
    setItemEmEdicao(null)
    setErroFormulario('')
    setMensagemSucesso('')
    setFormularioAberto(true)
  }

  function abrirEdicao(pagamento) {
    setItemEmEdicao(pagamento)
    setErroFormulario('')
    setMensagemSucesso('')
    setFormularioAberto(true)
  }

  const pagamentos = consultaPagamentos.data || []
  const locacoes = consultaLocacoes.data || []

  const pagamentosFiltrados =
    filtroStatus === 'todos'
      ? pagamentos
      : pagamentos.filter((pag) => pag.status === filtroStatus)

  const opcoesFiltro = [
    { valor: 'todos', label: 'Todos', quantidade: pagamentos.length },
    {
      valor: 'pendente',
      label: 'Pendentes',
      quantidade: pagamentos.filter((p) => p.status === 'pendente').length,
    },
    {
      valor: 'atrasado',
      label: 'Atrasados',
      quantidade: pagamentos.filter((p) => p.status === 'atrasado').length,
    },
    {
      valor: 'pago',
      label: 'Pagos',
      quantidade: pagamentos.filter((p) => p.status === 'pago').length,
    },
  ]

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Pagamentos de Aluguel"
        descricao="Lance cobranças vinculadas às locações, acompanhe vencimentos e registre quitações."
        acao={
          <button
            type="button"
            disabled={locacoes.length === 0}
            onClick={abrirNovo}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,38,32,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-4 w-4"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            <span>Lançar pagamento</span>
          </button>
        }
      />

      {!consultaLocacoes.isPending && locacoes.length === 0 && (
        <div
          role="status"
          className="imob-animate-in rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning-text"
        >
          Para lançar pagamentos, primeiro registre ao menos uma locação em{' '}
          <Link to="/admin/locacoes" className="font-semibold underline">
            Locações
          </Link>
          .
        </div>
      )}

      {mensagemSucesso && (
        <div
          role="status"
          className="imob-animate-in flex items-center justify-between gap-3 rounded-xl border border-success-border bg-success-bg px-4 py-3 text-sm font-medium text-success-text shadow-xs"
        >
          <span>{mensagemSucesso}</span>
          <button
            type="button"
            onClick={() => setMensagemSucesso('')}
            className="text-xs font-semibold underline"
          >
            Dispensar
          </button>
        </div>
      )}

      {erroAcaoRapida && (
        <div
          role="alert"
          className="imob-animate-in rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {erroAcaoRapida}
        </div>
      )}

      {formularioAberto && (
        <FormularioPagamento
          itemEmEdicao={itemEmEdicao}
          locacoes={locacoes}
          aoSalvar={(dados) => mutacaoSalvar.mutateAsync(dados)}
          aoCancelar={() => {
            setFormularioAberto(false)
            setItemEmEdicao(null)
            setErroFormulario('')
          }}
          enviando={mutacaoSalvar.isPending}
          erroExterno={erroFormulario}
        />
      )}

      {consultaPagamentos.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando lançamentos financeiros..." />
      ) : consultaPagamentos.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar os pagamentos"
          mensagem={traduzirErroBanco(consultaPagamentos.error)}
          aoTentarNovamente={() => consultaPagamentos.refetch()}
        />
      ) : pagamentos.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhum pagamento lançado"
          mensagem="Registre a primeira cobrança vinculada a um contrato de locação."
          acaoExtra={
            locacoes.length > 0 &&
            !formularioAberto && (
              <button
                type="button"
                onClick={abrirNovo}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
              >
                Lançar primeiro pagamento
              </button>
            )
          }
        />
      ) : (
        <div className="imob-animate-in space-y-4">
          <FiltroStatus
            opcoes={opcoesFiltro}
            valorAtual={filtroStatus}
            aoMudar={setFiltroStatus}
          />

          {pagamentosFiltrados.length === 0 ? (
            <EstadoTela
              tipo="vazio"
              titulo="Nenhum pagamento neste filtro"
              mensagem="Não existem lançamentos com o status selecionado."
            />
          ) : (
            <div className="imob-card overflow-x-auto rounded-2xl border border-border/85 bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Imóvel / Inquilino</th>
                    <th className="px-5 py-3.5">Valor</th>
                    <th className="px-5 py-3.5">Vencimento</th>
                    <th className="px-5 py-3.5">Data do pagamento</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/75">
                  {pagamentosFiltrados.map((pag) => (
                    <tr
                      key={pag.id_pagamento_aluguel}
                      className="transition-colors duration-150 hover:bg-canvas/65"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-ink">
                          {pag.locacoes?.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Inquilino: {pag.locacoes?.inquilino?.nome || '—'} · Locação #
                          {pag.id_locacao}
                        </p>
                      </td>
                      <td className="tabular-nums px-5 py-4 whitespace-nowrap font-semibold text-ink">
                        {formatarMoeda(pag.valor)}
                      </td>
                      <td className="tabular-nums px-5 py-4 whitespace-nowrap text-ink-muted">
                        {formatarData(pag.data_vencimento)}
                      </td>
                      <td className="tabular-nums px-5 py-4 whitespace-nowrap text-ink-muted">
                        {formatarData(pag.data_pagamento)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <BadgeStatus status={pag.status} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {pag.status !== 'pago' && (
                            <button
                              type="button"
                              disabled={mutacaoMarcarPago.isPending}
                              onClick={() =>
                                mutacaoMarcarPago.mutate(pag.id_pagamento_aluguel)
                              }
                              className="rounded-lg border border-success-border bg-success-bg px-3 py-1.5 text-xs font-semibold text-success-text transition-colors hover:bg-success-bg-hover disabled:opacity-60"
                            >
                              Marcar pago
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => abrirEdicao(pag)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErroExclusao('')
                              setItemParaExcluir(pag)
                            }}
                            className="rounded-lg border border-danger-border bg-surface px-3 py-1.5 text-xs font-semibold text-danger-text transition-colors hover:bg-danger-bg"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ModalConfirmacao
        aberto={Boolean(itemParaExcluir)}
        titulo="Excluir lançamento de pagamento"
        mensagem={
          itemParaExcluir
            ? `Tem certeza que deseja excluir o pagamento de ${formatarMoeda(
                itemParaExcluir.valor
              )} com vencimento em ${formatarData(itemParaExcluir.data_vencimento)}?`
            : ''
        }
        erro={erroExclusao}
        carregando={mutacaoExcluir.isPending}
        aoConfirmar={() => {
          if (itemParaExcluir) {
            mutacaoExcluir.mutate(itemParaExcluir.id_pagamento_aluguel)
          }
        }}
        aoCancelar={() => {
          setItemParaExcluir(null)
          setErroExclusao('')
        }}
      />
    </section>
  )
}
