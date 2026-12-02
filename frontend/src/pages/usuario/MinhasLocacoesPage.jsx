import { useQuery } from '@tanstack/react-query'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import { listarLocacoes } from '../../services/locacoesService'
import {
  formatarData,
  formatarMoeda,
  traduzirErroBanco,
} from '../../utils/formatadores'

// Consulta somente leitura das locações pertencentes ao usuário autenticado (protegida por RLS).
export default function MinhasLocacoesPage() {
  const consulta = useQuery({
    queryKey: ['locacoes'],
    queryFn: listarLocacoes,
  })

  const locacoes = consulta.data || []

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Minhas Locações"
        descricao="Consulte os detalhes dos contratos de aluguel associados à sua conta."
      />

      {consulta.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando suas locações..." />
      ) : consulta.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar suas locações"
          mensagem={traduzirErroBanco(consulta.error)}
          aoTentarNovamente={() => consulta.refetch()}
        />
      ) : locacoes.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhuma locação encontrada"
          mensagem="Você ainda não possui contratos de locação registrados em seu nome."
        />
      ) : (
        <div className="imob-card imob-animate-in overflow-x-auto rounded-2xl border border-border/85 bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3.5">Contrato</th>
                <th className="px-5 py-3.5">Imóvel</th>
                <th className="px-5 py-3.5">Início</th>
                <th className="px-5 py-3.5">Término</th>
                <th className="px-5 py-3.5">Valor mensal</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/75">
              {locacoes.map((locacao) => (
                <tr
                  key={locacao.id_locacao}
                  className="transition-colors duration-150 hover:bg-canvas/65"
                >
                  <td className="tabular-nums px-5 py-4 whitespace-nowrap text-ink-muted">
                    #{locacao.id_locacao}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-ink">
                      {locacao.imoveis?.endereco || 'Imóvel'}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {locacao.imoveis?.tipos_imoveis?.nome || '—'}
                    </p>
                  </td>
                  <td className="tabular-nums px-5 py-4 whitespace-nowrap text-ink-muted">
                    {formatarData(locacao.data_inicio)}
                  </td>
                  <td className="tabular-nums px-5 py-4 whitespace-nowrap text-ink-muted">
                    {locacao.data_fim ? formatarData(locacao.data_fim) : 'Indeterminado'}
                  </td>
                  <td className="tabular-nums px-5 py-4 whitespace-nowrap font-semibold text-ink">
                    {formatarMoeda(locacao.valor_mensal)}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <BadgeStatus status={locacao.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
