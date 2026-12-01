import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import FiltroStatus from '../../components/FiltroStatus'
import { listarPagamentos } from '../../services/pagamentosService'
import {
  formatarData,
  formatarMoeda,
  traduzirErroBanco,
} from '../../utils/formatadores'

// Consulta de vencimentos em aberto e histórico de pagamentos do usuário comum.
export default function MeusPagamentosPage() {
  const [filtroStatus, setFiltroStatus] = useState('todos')

  const consulta = useQuery({
    queryKey: ['pagamentos'],
    queryFn: listarPagamentos,
  })

  const pagamentos = consulta.data || []

  const totalEmAberto = pagamentos
    .filter((p) => p.status === 'pendente' || p.status === 'atrasado')
    .reduce((soma, item) => soma + Number(item.valor || 0), 0)

  const totalPago = pagamentos
    .filter((p) => p.status === 'pago')
    .reduce((soma, item) => soma + Number(item.valor || 0), 0)

  const pagamentosFiltrados =
    filtroStatus === 'todos'
      ? pagamentos
      : pagamentos.filter((p) => p.status === filtroStatus)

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
      label: 'Pagos (histórico)',
      quantidade: pagamentos.filter((p) => p.status === 'pago').length,
    },
  ]

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Meus Pagamentos"
        descricao="Acompanhe parcelas a vencer, eventuais pendências e o histórico de aluguéis quitados."
      />

      {consulta.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando seus pagamentos..." />
      ) : consulta.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar seus pagamentos"
          mensagem={traduzirErroBanco(consulta.error)}
          aoTentarNovamente={() => consulta.refetch()}
        />
      ) : pagamentos.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhum pagamento registrado"
          mensagem="Ainda não existem cobranças ou pagamentos lançados para as suas locações."
        />
      ) : (
        <div className="space-y-5">
          {/* Resumo financeiro pessoal */}
          <dl className="grid divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <dt className="text-xs font-medium text-ink-muted">
                Total em aberto (pendente/atrasado)
              </dt>
              <dd className="tabular-nums mt-1.5 text-2xl font-semibold text-ink">
                {formatarMoeda(totalEmAberto)}
              </dd>
            </div>
            <div className="p-5">
              <dt className="text-xs font-medium text-ink-muted">
                Total já pago (histórico)
              </dt>
              <dd className="tabular-nums mt-1.5 text-2xl font-semibold text-success-text">
                {formatarMoeda(totalPago)}
              </dd>
            </div>
          </dl>

          <FiltroStatus
            opcoes={opcoesFiltro}
            valorAtual={filtroStatus}
            aoMudar={setFiltroStatus}
          />

          {pagamentosFiltrados.length === 0 ? (
            <EstadoTela
              tipo="vazio"
              titulo="Nenhum pagamento neste filtro"
              mensagem="Não há parcelas com o status selecionado."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-xs font-semibold text-ink-muted">
                    <th className="px-4 py-3">Imóvel</th>
                    <th className="px-4 py-3">Valor</th>
                    <th className="px-4 py-3">Vencimento</th>
                    <th className="px-4 py-3">Data do pagamento</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pagamentosFiltrados.map((pag) => (
                    <tr key={pag.id_pagamento_aluguel} className="hover:bg-canvas/50">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">
                          {pag.locacoes?.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="text-xs text-ink-muted">
                          Locação #{pag.id_locacao}
                        </p>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 whitespace-nowrap font-semibold text-ink">
                        {formatarMoeda(pag.valor)}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 whitespace-nowrap text-ink-muted">
                        {formatarData(pag.data_vencimento)}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 whitespace-nowrap text-ink-muted">
                        {formatarData(pag.data_pagamento)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <BadgeStatus status={pag.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
