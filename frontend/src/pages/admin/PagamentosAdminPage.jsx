import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import FiltroStatus from '../../components/FiltroStatus'
import ModalConfirmacao from '../../components/ModalConfirmacao'
import FormularioPagamento from '../../components/formularios/FormularioPagamento'
import { useToast } from '../../contexts/ToastContext'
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
  const toast = useToast()

  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState(null)
  const [itemParaExcluir, setItemParaExcluir] = useState(null)
  const [erroFormulario, setErroFormulario] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')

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
      toast.sucesso(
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
      toast.sucesso('Pagamento marcado como pago na data de hoje.')
    },
    onError: (erro) => {
      toast.erro('Não foi possível marcar como pago', traduzirErroBanco(erro))
    },
  })

  const mutacaoExcluir = useMutation({
    mutationFn: (id) => excluirPagamento(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pagamentos'] })
      toast.sucesso('Lançamento de pagamento excluído com sucesso.')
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
    setFormularioAberto(true)
  }

  function abrirEdicao(pagamento) {
    setItemEmEdicao(pagamento)
    setErroFormulario('')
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
            className="vidro vidro-botao vidro-primario inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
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
                className="vidro vidro-botao vidro-primario rounded-full px-4 py-2.5 text-sm font-semibold"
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
            <div className="vidro-painel overflow-x-auto rounded-2xl">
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
                      className="transition-colors duration-150 hover:bg-ink/[0.05]"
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
                              className="vidro vidro-botao vidro-lima rounded-full px-3 py-1.5 text-xs font-semibold"
                            >
                              Marcar pago
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => abrirEdicao(pag)}
                            className="vidro vidro-botao rounded-full px-3 py-1.5 text-xs font-semibold"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErroExclusao('')
                              setItemParaExcluir(pag)
                            }}
                            className="vidro vidro-botao vidro-perigo rounded-full px-3 py-1.5 text-xs font-semibold"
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
