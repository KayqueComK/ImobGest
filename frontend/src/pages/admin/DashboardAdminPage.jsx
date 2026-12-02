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
  const taxaOcupacao =
    imoveis.length > 0 ? Math.round((imoveisAlugados / imoveis.length) * 100) : 0
  const taxaLocacoesAtivas =
    locacoes.length > 0
      ? Math.round((locacoesAtivas.length / locacoes.length) * 100)
      : 0
  const usuariosComuns = perfis.filter((p) => p.perfil === 'usuario').length
  const taxaInquilinos =
    perfis.length > 0 ? Math.round((usuariosComuns / perfis.length) * 100) : 0

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Dashboard Administrativo"
        descricao="Resumo operacional dos imóveis, locações ativas, cobranças em aberto e usuários."
        acao={
          <Link
            to="/admin/imoveis"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,38,32,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all hover:bg-primary-hover"
          >
            <span>Gerenciar imóveis</span>
            <span aria-hidden="true">→</span>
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
        <div className="imob-animate-in space-y-6">
          {/* Faixa única de indicadores operacionais (evita cartões desconexos) */}
          <dl className="imob-card grid divide-y divide-border/80 overflow-hidden rounded-2xl border border-border/85 bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Imóveis cadastrados
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-primary"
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
                    <path d="M3 10.5 12 3l9 7.5" />
                    <path d="M5 9.5V20h14V9.5" />
                    <path d="M9.5 20v-6h5v6" />
                  </svg>
                </span>
              </div>
              <dd className="tabular-nums mt-3 text-2xl font-semibold text-ink sm:text-[1.75rem]">
                {imoveis.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {imoveisDisponiveis} disponíveis · {imoveisAlugados} alugados
              </p>
              <div
                aria-hidden="true"
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${taxaOcupacao}%` }}
                />
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Locações ativas
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-primary"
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
                    <path d="M8 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
                    <rect x="8" y="2" width="8" height="4" rx="1" />
                    <path d="M8 11h8" />
                    <path d="M8 15h5" />
                  </svg>
                </span>
              </div>
              <dd className="tabular-nums mt-3 text-2xl font-semibold text-ink sm:text-[1.75rem]">
                {locacoesAtivas.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {locacoes.length} contratos no total
              </p>
              <div
                aria-hidden="true"
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${taxaLocacoesAtivas}%` }}
                />
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Cobranças em aberto
                </dt>
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    cobrancasAbertas.length > 0
                      ? 'bg-warning-bg text-accent'
                      : 'bg-success-bg text-success-text'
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
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 10h18" />
                    <path d="M7 15h4" />
                  </svg>
                </span>
              </div>
              <dd className="tabular-nums mt-3 text-2xl font-semibold text-ink sm:text-[1.75rem]">
                {formatarMoeda(totalEmAberto)}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {cobrancasAbertas.length} parcela(s) pendente(s) ou atrasada(s)
              </p>
              <div
                aria-hidden="true"
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    cobrancasAbertas.length > 0 ? 'bg-accent' : 'bg-success-text'
                  }`}
                  style={{
                    width:
                      pagamentos.length > 0
                        ? `${Math.max(
                            cobrancasAbertas.length > 0 ? 12 : 100,
                            Math.round((cobrancasAbertas.length / pagamentos.length) * 100)
                          )}%`
                        : '0%',
                  }}
                />
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Usuários cadastrados
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-primary"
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
                    <circle cx="9" cy="8" r="3.5" />
                    <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
                    <path d="M16.5 6.5a3 3 0 0 1 0 5.5" />
                    <path d="M18 14.8c2 .6 3 2.1 3 4.7" />
                  </svg>
                </span>
              </div>
              <dd className="tabular-nums mt-3 text-2xl font-semibold text-ink sm:text-[1.75rem]">
                {perfis.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {usuariosComuns} inquilino(s) / usuário(s)
              </p>
              <div
                aria-hidden="true"
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${taxaInquilinos}%` }}
                />
              </div>
            </div>
          </dl>

          {/* Listas operacionais lado a lado */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="imob-card rounded-2xl border border-border/85 bg-surface p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Pagamentos pendentes e atrasados
                  </h2>
                  <span className="tabular-nums rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-muted">
                    {cobrancasAbertas.length}
                  </span>
                </div>
                <Link
                  to="/admin/pagamentos"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
                >
                  <span>Ver todos</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              {cobrancasAbertas.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  Nenhuma cobrança pendente ou atrasada no momento.
                </p>
              ) : (
                <ul className="divide-y divide-border/75 pt-1">
                  {cobrancasAbertas.slice(0, 5).map((pag) => (
                    <li
                      key={pag.id_pagamento_aluguel}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-canvas/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {pag.locacoes?.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="tabular-nums mt-0.5 text-xs text-ink-muted">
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

            <div className="imob-card rounded-2xl border border-border/85 bg-surface p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Locações ativas recentes
                  </h2>
                  <span className="tabular-nums rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-muted">
                    {locacoesAtivas.length}
                  </span>
                </div>
                <Link
                  to="/admin/locacoes"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
                >
                  <span>Gerenciar</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              {locacoesAtivas.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  Nenhuma locação ativa cadastrada ainda.
                </p>
              ) : (
                <ul className="divide-y divide-border/75 pt-1">
                  {locacoesAtivas.slice(0, 5).map((loc) => (
                    <li
                      key={loc.id_locacao}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-canvas/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {loc.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="tabular-nums mt-0.5 text-xs text-ink-muted">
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
