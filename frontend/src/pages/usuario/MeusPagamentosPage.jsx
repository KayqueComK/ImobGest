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
        <div className="imob-animate-in space-y-5">
          {/* Resumo financeiro pessoal */}
          <dl className="imob-card grid divide-y divide-border/80 overflow-hidden rounded-2xl border border-border/85 bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Total em aberto (pendente/atrasado)
                </dt>
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    totalEmAberto > 0
                      ? 'bg-warning-bg text-accent'
                      : 'bg-surface-muted text-ink-muted'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </span>
              </div>
              <dd className="tabular-nums mt-2.5 text-2xl font-semibold text-ink sm:text-[1.75rem]">
                {formatarMoeda(totalEmAberto)}
              </dd>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Total já pago (histórico)
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success-bg text-success-text"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
              </div>
              <dd className="tabular-nums mt-2.5 text-2xl font-semibold text-success-text sm:text-[1.75rem]">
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
            <div className="imob-card overflow-x-auto rounded-2xl border border-border/85 bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Imóvel</th>
                    <th className="px-5 py-3.5">Valor</th>
                    <th className="px-5 py-3.5">Vencimento</th>
                    <th className="px-5 py-3.5">Data do pagamento</th>
                    <th className="px-5 py-3.5">Status</th>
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
                          Locação #{pag.id_locacao}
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
