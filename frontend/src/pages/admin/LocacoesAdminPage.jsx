import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import FiltroStatus from '../../components/FiltroStatus'
import ModalConfirmacao from '../../components/ModalConfirmacao'
import FormularioLocacao from '../../components/formularios/FormularioLocacao'
import { listarImoveis } from '../../services/imoveisService'
import {
  atualizarLocacao,
  criarLocacao,
  excluirLocacao,
  listarLocacoes,
} from '../../services/locacoesService'
import { listarInquilinos } from '../../services/perfisService'
import {
  formatarData,
  formatarMoeda,
  traduzirErroBanco,
} from '../../utils/formatadores'

export default function LocacoesAdminPage() {
  const queryClient = useQueryClient()

  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState(null)
  const [itemParaExcluir, setItemParaExcluir] = useState(null)
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroFormulario, setErroFormulario] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')

  const consultaLocacoes = useQuery({
    queryKey: ['locacoes'],
    queryFn: listarLocacoes,
  })

  const consultaImoveis = useQuery({
    queryKey: ['imoveis'],
    queryFn: listarImoveis,
  })

  const consultaInquilinos = useQuery({
    queryKey: ['inquilinos'],
    queryFn: listarInquilinos,
  })

  const mutacaoSalvar = useMutation({
    mutationFn: (dados) =>
      itemEmEdicao
        ? atualizarLocacao(itemEmEdicao.id_locacao, dados, itemEmEdicao)
        : criarLocacao(dados),
    onSuccess: () => {
      // Atualiza locações e imóveis (pois criar/encerrar locação altera o status do imóvel)
      queryClient.invalidateQueries({ queryKey: ['locacoes'] })
      queryClient.invalidateQueries({ queryKey: ['imoveis'] })
      setMensagemSucesso(
        itemEmEdicao
          ? 'Locação atualizada com sucesso.'
          : 'Locação registrada com sucesso.'
      )
      setFormularioAberto(false)
      setItemEmEdicao(null)
      setErroFormulario('')
    },
    onError: (erro) => {
      setErroFormulario(traduzirErroBanco(erro))
    },
  })

  const mutacaoExcluir = useMutation({
    mutationFn: (locacao) => excluirLocacao(locacao.id_locacao, locacao),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locacoes'] })
      queryClient.invalidateQueries({ queryKey: ['imoveis'] })
      setMensagemSucesso('Locação excluída com sucesso.')
      setItemParaExcluir(null)
      setErroExclusao('')
    },
    onError: (erro) => {
      setErroExclusao(traduzirErroBanco(erro))
    },
  })

  function abrirNova() {
    setItemEmEdicao(null)
    setErroFormulario('')
    setMensagemSucesso('')
    setFormularioAberto(true)
  }

  function abrirEdicao(locacao) {
    setItemEmEdicao(locacao)
    setErroFormulario('')
    setMensagemSucesso('')
    setFormularioAberto(true)
  }

  const locacoes = consultaLocacoes.data || []
  const imoveis = consultaImoveis.data || []
  const inquilinos = consultaInquilinos.data || []

  const faltaPreRequisito = imoveis.length === 0 || inquilinos.length === 0

  const locacoesFiltradas =
    filtroStatus === 'todos'
      ? locacoes
      : locacoes.filter((loc) => loc.status === filtroStatus)

  const opcoesFiltro = [
    { valor: 'todos', label: 'Todas', quantidade: locacoes.length },
    {
      valor: 'ativa',
      label: 'Ativas',
      quantidade: locacoes.filter((l) => l.status === 'ativa').length,
    },
    {
      valor: 'encerrada',
      label: 'Encerradas',
      quantidade: locacoes.filter((l) => l.status === 'encerrada').length,
    },
    {
      valor: 'cancelada',
      label: 'Canceladas',
      quantidade: locacoes.filter((l) => l.status === 'cancelada').length,
    },
  ]

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Gestão de Locações"
        descricao="Vincule um imóvel a um usuário inquilino. Cada imóvel aceita no máximo uma locação ativa por vez."
        acao={
          <button
            type="button"
            disabled={faltaPreRequisito}
            onClick={abrirNova}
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
            <span>Nova locação</span>
          </button>
        }
      />

      {!consultaImoveis.isPending &&
        !consultaInquilinos.isPending &&
        faltaPreRequisito && (
          <div
            role="status"
            className="imob-animate-in rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning-text"
          >
            Para criar uma locação é necessário ter pelo menos um imóvel em{' '}
            <Link to="/admin/imoveis" className="font-semibold underline">
              Imóveis
            </Link>{' '}
            e um usuário comum cadastrado em{' '}
            <Link to="/admin/usuarios" className="font-semibold underline">
              Usuários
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

      {formularioAberto && (
        <FormularioLocacao
          itemEmEdicao={itemEmEdicao}
          imoveis={imoveis}
          inquilinos={inquilinos}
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

      {consultaLocacoes.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando contratos de locação..." />
      ) : consultaLocacoes.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar as locações"
          mensagem={traduzirErroBanco(consultaLocacoes.error)}
          aoTentarNovamente={() => consultaLocacoes.refetch()}
        />
      ) : locacoes.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhuma locação registrada"
          mensagem="Registre a primeira locação ligando um imóvel disponível a um usuário cadastrado."
          acaoExtra={
            !faltaPreRequisito &&
            !formularioAberto && (
              <button
                type="button"
                onClick={abrirNova}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
              >
                Registrar primeira locação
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

          {locacoesFiltradas.length === 0 ? (
            <EstadoTela
              tipo="vazio"
              titulo="Nenhuma locação neste filtro"
              mensagem="Não existem contratos com o status selecionado."
            />
          ) : (
            <div className="imob-card overflow-x-auto rounded-2xl border border-border/85 bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Imóvel</th>
                    <th className="px-5 py-3.5">Inquilino</th>
                    <th className="px-5 py-3.5">Vigência</th>
                    <th className="px-5 py-3.5">Valor mensal</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/75">
                  {locacoesFiltradas.map((locacao) => (
                    <tr
                      key={locacao.id_locacao}
                      className="transition-colors duration-150 hover:bg-canvas/65"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-ink">
                          {locacao.imoveis?.endereco || 'Imóvel'}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {locacao.imoveis?.tipos_imoveis?.nome || '—'}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-medium text-ink">
                        {locacao.inquilino?.nome || '—'}
                      </td>
                      <td className="tabular-nums px-5 py-4 whitespace-nowrap text-ink-muted">
                        {formatarData(locacao.data_inicio)} até{' '}
                        {locacao.data_fim ? formatarData(locacao.data_fim) : 'Indeterminado'}
                      </td>
                      <td className="tabular-nums px-5 py-4 whitespace-nowrap font-semibold text-ink">
                        {formatarMoeda(locacao.valor_mensal)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <BadgeStatus status={locacao.status} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => abrirEdicao(locacao)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErroExclusao('')
                              setItemParaExcluir(locacao)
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
        titulo="Excluir locação"
        mensagem={
          itemParaExcluir
            ? `Tem certeza que deseja excluir a locação #${itemParaExcluir.id_locacao} (${itemParaExcluir.imoveis?.endereco || 'Imóvel'})? Caso existam pagamentos vinculados, encerre ou cancele o contrato em vez de excluir.`
            : ''
        }
        erro={erroExclusao}
        carregando={mutacaoExcluir.isPending}
        aoConfirmar={() => {
          if (itemParaExcluir) {
            mutacaoExcluir.mutate(itemParaExcluir)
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
