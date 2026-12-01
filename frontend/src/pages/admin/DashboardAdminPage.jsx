import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import { listarImoveis } from '../../services/imoveisService'
import { listarLocacoes } from '../../services/locacoesService'
import { listarPagamentos } from '../../services/pagamentosService'
import { listarPerfis } from '../../services/perfisService'
import { formatarData, formatarMoeda, traduzirErroBanco } from '../../utils/formatadores'

// Dashboard administrativo usando TanStack Query (useQuery) para consolidar
// os indicadores operacionais de imóveis, locações, cobranças e usuários.
export default function DashboardAdminPage() {
  const consultaImoveis = useQuery({
    queryKey: ['imoveis'],
    queryFn: listarImoveis,
  })

  const consultaLocacoes = useQuery({
    queryKey: ['locacoes'],
    queryFn: listarLocacoes,
  })

  const consultaPagamentos = useQuery({
    queryKey: ['pagamentos'],
    queryFn: listarPagamentos,
  })

  const consultaPerfis = useQuery({
    queryKey: ['perfis'],
    queryFn: listarPerfis,
  })

  const carregando =
    consultaImoveis.isPending ||
    consultaLocacoes.isPending ||
    consultaPagamentos.isPending ||
    consultaPerfis.isPending

  const erro =
    consultaImoveis.error ||
    consultaLocacoes.error ||
    consultaPagamentos.error ||
    consultaPerfis.error

  function tentarNovamente() {
    consultaImoveis.refetch()
    consultaLocacoes.refetch()
    consultaPagamentos.refetch()
    consultaPerfis.refetch()
  }

  const imoveis = consultaImoveis.data || []
  const locacoes = consultaLocacoes.data || []
  const pagamentos = consultaPagamentos.data || []
  const perfis = consultaPerfis.data || []

  const imoveisDisponiveis = imoveis.filter((im) => im.status === 'disponivel').length
  const imoveisAlugados = imoveis.filter((im) => im.status === 'alugado').length
  const locacoesAtivas = locacoes.filter((loc) => loc.status === 'ativa')
  const cobrancasAbertas = pagamentos.filter(
    (pag) => pag.status === 'pendente' || pag.status === 'atrasado'
  )
  const totalEmAberto = cobrancasAbertas.reduce(
    (acumulado, item) => acumulado + Number(item.valor || 0),
    0
  )
  const usuariosComuns = perfis.filter((p) => p.perfil === 'usuario').length

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Dashboard Administrativo"
        descricao="Resumo operacional dos imóveis, locações ativas, cobranças em aberto e usuários."
        acao={
          <Link
            to="/admin/imoveis"
            className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Gerenciar imóveis
          </Link>
        }
      />

      {carregando ? (
        <EstadoTela tipo="loading" mensagem="Carregando indicadores do painel..." />
      ) : erro ? (
        <EstadoTela
          tipo="erro"
          titulo="Erro ao carregar o dashboard"
          mensagem={traduzirErroBanco(erro)}
          aoTentarNovamente={tentarNovamente}
        />
      ) : (
        <div className="space-y-6">
          {/* Faixa única de indicadores operacionais (evita cartões desconexos) */}
          <dl className="grid divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-5">
              <dt className="text-xs font-medium text-ink-muted">Imóveis cadastrados</dt>
              <dd className="tabular-nums mt-2 text-2xl font-semibold text-ink">
                {imoveis.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {imoveisDisponiveis} disponíveis · {imoveisAlugados} alugados
              </p>
            </div>

            <div className="p-5">
              <dt className="text-xs font-medium text-ink-muted">Locações ativas</dt>
              <dd className="tabular-nums mt-2 text-2xl font-semibold text-ink">
                {locacoesAtivas.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {locacoes.length} contratos no total
              </p>
            </div>

            <div className="p-5">
              <dt className="text-xs font-medium text-ink-muted">Cobranças em aberto</dt>
              <dd className="tabular-nums mt-2 text-2xl font-semibold text-ink">
                {formatarMoeda(totalEmAberto)}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {cobrancasAbertas.length} parcela(s) pendente(s) ou atrasada(s)
              </p>
            </div>

            <div className="p-5">
              <dt className="text-xs font-medium text-ink-muted">Usuários cadastrados</dt>
              <dd className="tabular-nums mt-2 text-2xl font-semibold text-ink">
                {perfis.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {usuariosComuns} inquilino(s) / usuário(s)
              </p>
            </div>
          </dl>

          {/* Listas operacionais lado a lado */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Pagamentos pendentes e atrasados
                </h2>
                <Link
                  to="/admin/pagamentos"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Ver todos
                </Link>
              </div>

              {cobrancasAbertas.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  Nenhuma cobrança pendente ou atrasada no momento.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {cobrancasAbertas.slice(0, 5).map((pag) => (
                    <li
                      key={pag.id_pagamento_aluguel}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {pag.locacoes?.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="tabular-nums text-xs text-ink-muted">
                          {pag.locacoes?.inquilino?.nome || 'Inquilino'} · Vencimento{' '}
                          {formatarData(pag.data_vencimento)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="tabular-nums text-sm font-semibold text-ink">
                          {formatarMoeda(pag.valor)}
                        </span>
                        <BadgeStatus status={pag.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Locações ativas recentes
                </h2>
                <Link
                  to="/admin/locacoes"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Gerenciar
                </Link>
              </div>

              {locacoesAtivas.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  Nenhuma locação ativa cadastrada ainda.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {locacoesAtivas.slice(0, 5).map((loc) => (
                    <li
                      key={loc.id_locacao}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {loc.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="tabular-nums text-xs text-ink-muted">
                          Inquilino: {loc.inquilino?.nome || '—'} · Início{' '}
                          {formatarData(loc.data_inicio)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="tabular-nums text-sm font-semibold text-ink">
                          {formatarMoeda(loc.valor_mensal)}
                        </span>
                        <BadgeStatus status={loc.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
