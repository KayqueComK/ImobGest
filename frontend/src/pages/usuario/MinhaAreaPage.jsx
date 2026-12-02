import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import { useAuth } from '../../contexts/AuthContext'
import { listarImoveis } from '../../services/imoveisService'
import { listarLocacoes } from '../../services/locacoesService'
import { listarPagamentos } from '../../services/pagamentosService'
import {
  formatarData,
  formatarMoeda,
  traduzirErroBanco,
} from '../../utils/formatadores'

// Página inicial do usuário comum: resume locação ativa, próximo vencimento e atalhos.
export default function MinhaAreaPage() {
  const { perfil } = useAuth()

  const consultaLocacoes = useQuery({
    queryKey: ['locacoes'],
    queryFn: listarLocacoes,
  })

  const consultaPagamentos = useQuery({
    queryKey: ['pagamentos'],
    queryFn: listarPagamentos,
  })

  const consultaImoveis = useQuery({
    queryKey: ['imoveis'],
    queryFn: listarImoveis,
  })

  const carregando =
    consultaLocacoes.isPending ||
    consultaPagamentos.isPending ||
    consultaImoveis.isPending

  const erro =
    consultaLocacoes.error || consultaPagamentos.error || consultaImoveis.error

  function tentarNovamente() {
    consultaLocacoes.refetch()
    consultaPagamentos.refetch()
    consultaImoveis.refetch()
  }

  const locacoes = consultaLocacoes.data || []
  const pagamentos = consultaPagamentos.data || []
  const imoveis = consultaImoveis.data || []

  const locacaoAtiva = locacoes.find((loc) => loc.status === 'ativa') || null

  const pagamentosEmAberto = pagamentos
    .filter((pag) => pag.status === 'pendente' || pag.status === 'atrasado')
    .sort((a, b) => a.data_vencimento.localeCompare(b.data_vencimento))

  const proximoPagamento = pagamentosEmAberto[0] || null
  const imoveisDisponiveis = imoveis.filter((im) => im.status === 'disponivel').length

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo={`Olá, ${perfil?.nome || 'Usuário'}`}
        descricao="Acompanhe sua locação atual, os próximos vencimentos de aluguel e os imóveis permitidos."
      />

      {carregando ? (
        <EstadoTela tipo="loading" mensagem="Carregando seu resumo pessoal..." />
      ) : erro ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar sua área"
          mensagem={traduzirErroBanco(erro)}
          aoTentarNovamente={tentarNovamente}
        />
      ) : (
        <div className="imob-animate-in space-y-6">
          {/* Faixa de resumo pessoal */}
          <dl className="imob-card grid divide-y divide-border/80 overflow-hidden rounded-2xl border border-border/85 bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Minhas locações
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
                {locacoes.length}
              </dd>
              <p className="mt-1 text-xs text-ink-muted">
                {locacaoAtiva ? '1 contrato ativo' : 'Nenhum contrato ativo'}
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Parcelas em aberto
                </dt>
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    pagamentosEmAberto.length > 0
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
                {pagamentosEmAberto.length}
              </dd>
              <p className="tabular-nums mt-1 text-xs text-ink-muted">
                {proximoPagamento
                  ? `Próximo vencimento em ${formatarData(proximoPagamento.data_vencimento)}`
                  : 'Nenhuma parcela pendente'}
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Imóveis disponíveis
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
                {imoveisDisponiveis}
              </dd>
              <p className="mt-1 text-xs text-ink-muted">
                <Link
                  to="/imoveis"
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <span>Explorar imóveis</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </dl>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bloco da locação ativa */}
            <div className="imob-card rounded-2xl border border-border/85 bg-surface p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Locação ativa
                </h2>
                <Link
                  to="/minhas-locacoes"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
                >
                  <span>Ver todas</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              {!locacaoAtiva ? (
                <p className="py-6 text-sm text-ink-muted">
                  Você ainda não possui uma locação ativa vinculada ao seu perfil.
                </p>
              ) : (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">
                        {locacaoAtiva.imoveis?.endereco || 'Imóvel'}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {locacaoAtiva.imoveis?.tipos_imoveis?.nome || 'Categoria'}
                      </p>
                    </div>
                    <BadgeStatus status={locacaoAtiva.status} />
                  </div>
                  <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border/75 bg-canvas/55 p-3.5">
                    <div>
                      <dt className="text-xs text-ink-muted">Valor mensal</dt>
                      <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                        {formatarMoeda(locacaoAtiva.valor_mensal)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Início da vigência</dt>
                      <dd className="tabular-nums mt-0.5 font-medium text-ink">
                        {formatarData(locacaoAtiva.data_inicio)}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>

            {/* Bloco do próximo pagamento */}
            <div className="imob-card rounded-2xl border border-border/85 bg-surface p-6">
              <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Próximo pagamento
                </h2>
                <Link
                  to="/meus-pagamentos"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
                >
                  <span>Ver histórico</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              {!proximoPagamento ? (
                <p className="py-6 text-sm text-ink-muted">
                  Não há pagamentos pendentes ou atrasados nas suas locações.
                </p>
              ) : (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">
                        {proximoPagamento.locacoes?.imoveis?.endereco || 'Imóvel'}
                      </p>
                      <p className="tabular-nums mt-0.5 text-xs text-ink-muted">
                        Vencimento em {formatarData(proximoPagamento.data_vencimento)}
                      </p>
                    </div>
                    <BadgeStatus status={proximoPagamento.status} />
                  </div>
                  <div className="rounded-xl border border-border/75 bg-canvas/55 p-3.5">
                    <p className="text-xs text-ink-muted">Valor da parcela</p>
                    <p className="tabular-nums mt-0.5 text-xl font-semibold text-ink">
                      {formatarMoeda(proximoPagamento.valor)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
