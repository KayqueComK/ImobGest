import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import FiltroStatus from '../../components/FiltroStatus'
import { listarImoveis } from '../../services/imoveisService'
import { listarLocacoes } from '../../services/locacoesService'
import { formatarMoeda, traduzirErroBanco } from '../../utils/formatadores'

// Tela de consulta dos imóveis permitidos ao usuário comum (Opção A:
// imóveis com status 'disponivel' + imóveis ligados às suas próprias locações).
export default function ImoveisUsuarioPage() {
  const [filtroStatus, setFiltroStatus] = useState('todos')

  const consultaImoveis = useQuery({
    queryKey: ['imoveis'],
    queryFn: listarImoveis,
  })

  const consultaLocacoes = useQuery({
    queryKey: ['locacoes'],
    queryFn: listarLocacoes,
  })

  const imoveis = consultaImoveis.data || []
  const locacoes = consultaLocacoes.data || []
  const idsImoveisDoUsuario = new Set(locacoes.map((loc) => loc.id_imovel))

  const imoveisFiltrados =
    filtroStatus === 'todos'
      ? imoveis
      : imoveis.filter((im) => im.status === filtroStatus)

  const opcoesFiltro = [
    { valor: 'todos', label: 'Todos permitidos', quantidade: imoveis.length },
    {
      valor: 'disponivel',
      label: 'Disponíveis',
      quantidade: imoveis.filter((i) => i.status === 'disponivel').length,
    },
    {
      valor: 'alugado',
      label: 'Alugados por mim',
      quantidade: imoveis.filter((i) => i.status === 'alugado').length,
    },
  ]

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Imóveis"
        descricao="Consulte os imóveis disponíveis para locação e os imóveis vinculados aos seus contratos."
      />

      {consultaImoveis.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando imóveis disponíveis..." />
      ) : consultaImoveis.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar os imóveis"
          mensagem={traduzirErroBanco(consultaImoveis.error)}
          aoTentarNovamente={() => consultaImoveis.refetch()}
        />
      ) : imoveis.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhum imóvel disponível para exibição"
          mensagem="No momento não existem imóveis disponíveis nem vinculados às suas locações."
        />
      ) : (
        <div className="imob-animate-in space-y-4">
          <FiltroStatus
            opcoes={opcoesFiltro}
            valorAtual={filtroStatus}
            aoMudar={setFiltroStatus}
          />

          {imoveisFiltrados.length === 0 ? (
            <EstadoTela
              tipo="vazio"
              titulo="Nenhum imóvel neste filtro"
              mensagem="Selecione outro filtro acima para ver os imóveis disponíveis."
            />
          ) : (
            <div className="imob-card overflow-x-auto rounded-2xl border border-border/85 bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Endereço</th>
                    <th className="px-5 py-3.5">Categoria</th>
                    <th className="px-5 py-3.5">Valor base</th>
                    <th className="px-5 py-3.5">Vínculo</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/75">
                  {imoveisFiltrados.map((imovel) => {
                    const pertenceAoUsuario = idsImoveisDoUsuario.has(imovel.id_imovel)
                    return (
                      <tr
                        key={imovel.id_imovel}
                        className="transition-colors duration-150 hover:bg-canvas/65"
                      >
                        <td className="px-5 py-4 font-semibold text-ink">
                          {imovel.endereco}
                        </td>
                        <td className="px-5 py-4 text-ink-muted">
                          {imovel.tipos_imoveis?.nome || '—'}
                        </td>
                        <td className="tabular-nums px-5 py-4 whitespace-nowrap font-semibold text-ink">
                          {formatarMoeda(imovel.valor)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-xs text-ink-muted">
                          {pertenceAoUsuario
                            ? 'Vinculado à sua locação'
                            : 'Disponível no catálogo'}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <BadgeStatus status={imovel.status} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
