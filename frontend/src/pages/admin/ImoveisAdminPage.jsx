import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import FiltroStatus from '../../components/FiltroStatus'
import ModalConfirmacao from '../../components/ModalConfirmacao'
import FormularioImovel from '../../components/formularios/FormularioImovel'
import { useAuth } from '../../contexts/AuthContext'
import {
  atualizarImovel,
  criarImovel,
  excluirImovel,
  listarImoveis,
} from '../../services/imoveisService'
import { listarTiposImoveis } from '../../services/tiposImoveisService'
import { formatarMoeda, traduzirErroBanco } from '../../utils/formatadores'

export default function ImoveisAdminPage() {
  const { usuario } = useAuth()
  const queryClient = useQueryClient()

  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState(null)
  const [itemParaExcluir, setItemParaExcluir] = useState(null)
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroFormulario, setErroFormulario] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')

  const consultaImoveis = useQuery({
    queryKey: ['imoveis'],
    queryFn: listarImoveis,
  })

  const consultaTipos = useQuery({
    queryKey: ['tipos_imoveis'],
    queryFn: listarTiposImoveis,
  })

  const mutacaoSalvar = useMutation({
    mutationFn: (dados) => {
      if (itemEmEdicao) {
        return atualizarImovel(itemEmEdicao.id_imovel, dados)
      }
      // imoveis.user_id registra o administrador responsável pelo cadastro (regra RLS)
      return criarImovel({ ...dados, user_id: usuario.id })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imoveis'] })
      setMensagemSucesso(
        itemEmEdicao
          ? 'Imóvel atualizado com sucesso.'
          : 'Imóvel cadastrado com sucesso.'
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
    mutationFn: (id) => excluirImovel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imoveis'] })
      setMensagemSucesso('Imóvel excluído com sucesso.')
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

  function abrirEdicao(imovel) {
    setItemEmEdicao(imovel)
    setErroFormulario('')
    setMensagemSucesso('')
    setFormularioAberto(true)
  }

  const imoveis = consultaImoveis.data || []
  const tipos = consultaTipos.data || []
  const tiposAtivos = tipos.filter((t) => t.ativo)

  const imoveisFiltrados =
    filtroStatus === 'todos'
      ? imoveis
      : imoveis.filter((im) => im.status === filtroStatus)

  const opcoesFiltro = [
    { valor: 'todos', label: 'Todos', quantidade: imoveis.length },
    {
      valor: 'disponivel',
      label: 'Disponíveis',
      quantidade: imoveis.filter((i) => i.status === 'disponivel').length,
    },
    {
      valor: 'alugado',
      label: 'Alugados',
      quantidade: imoveis.filter((i) => i.status === 'alugado').length,
    },
    {
      valor: 'inativo',
      label: 'Inativos',
      quantidade: imoveis.filter((i) => i.status === 'inativo').length,
    },
  ]

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Gestão de Imóveis"
        descricao="Cadastre, filtre por status, edite ou remova os imóveis administrados."
        acao={
          <button
            type="button"
            disabled={tiposAtivos.length === 0}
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
            <span>Novo imóvel</span>
          </button>
        }
      />

      {!consultaTipos.isPending && tiposAtivos.length === 0 && (
        <div
          role="status"
          className="imob-animate-in rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning-text"
        >
          Para cadastrar um imóvel, primeiro cadastre ao menos um tipo ativo em{' '}
          <Link to="/admin/tipos-imoveis" className="font-semibold underline">
            Tipos de Imóveis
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
        <FormularioImovel
          itemEmEdicao={itemEmEdicao}
          tiposImoveis={tipos}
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

      {consultaImoveis.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando lista de imóveis..." />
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
          titulo="Nenhum imóvel cadastrado"
          mensagem="Adicione seu primeiro imóvel para poder vinculá-lo a contratos de locação."
          acaoExtra={
            tiposAtivos.length > 0 &&
            !formularioAberto && (
              <button
                type="button"
                onClick={abrirNovo}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
              >
                Cadastrar primeiro imóvel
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

          {imoveisFiltrados.length === 0 ? (
            <EstadoTela
              tipo="vazio"
              titulo="Nenhum imóvel neste filtro"
              mensagem="Não há imóveis com o status selecionado no momento."
            />
          ) : (
            <div className="imob-card overflow-x-auto rounded-2xl border border-border/85 bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3.5">Endereço</th>
                    <th className="px-5 py-3.5">Tipo</th>
                    <th className="px-5 py-3.5">Valor base</th>
                    <th className="px-5 py-3.5">Cadastrado por</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/75">
                  {imoveisFiltrados.map((imovel) => (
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
                      <td className="px-5 py-4 text-ink-muted">
                        {imovel.responsavel?.nome || '—'}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <BadgeStatus status={imovel.status} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => abrirEdicao(imovel)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErroExclusao('')
                              setItemParaExcluir(imovel)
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
        titulo="Excluir imóvel"
        mensagem={
          itemParaExcluir
            ? `Tem certeza que deseja excluir o imóvel "${itemParaExcluir.endereco}"? Se ele já possuir locações no histórico, altere o status para "Inativo" em vez de excluir.`
            : ''
        }
        erro={erroExclusao}
        carregando={mutacaoExcluir.isPending}
        aoConfirmar={() => {
          if (itemParaExcluir) {
            mutacaoExcluir.mutate(itemParaExcluir.id_imovel)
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
