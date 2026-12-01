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
            className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            Novo imóvel
          </button>
        }
      />

      {!consultaTipos.isPending && tiposAtivos.length === 0 && (
        <div
          role="status"
          className="rounded-lg border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning-text"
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
          className="flex items-center justify-between gap-3 rounded-lg border border-success-border bg-success-bg px-4 py-3 text-sm font-medium text-success-text"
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
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Cadastrar primeiro imóvel
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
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
            <div className="overflow-x-auto rounded-xl border border-border bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-xs font-semibold text-ink-muted">
                    <th className="px-4 py-3">Endereço</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Valor base</th>
                    <th className="px-4 py-3">Cadastrado por</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {imoveisFiltrados.map((imovel) => (
                    <tr key={imovel.id_imovel} className="hover:bg-canvas/50">
                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {imovel.endereco}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">
                        {imovel.tipos_imoveis?.nome || '—'}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 whitespace-nowrap font-medium text-ink">
                        {formatarMoeda(imovel.valor)}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">
                        {imovel.responsavel?.nome || '—'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <BadgeStatus status={imovel.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => abrirEdicao(imovel)}
                            className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErroExclusao('')
                              setItemParaExcluir(imovel)
                            }}
                            className="rounded-md border border-danger-border px-3 py-1.5 text-xs font-semibold text-danger-text transition-colors hover:bg-danger-bg"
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
