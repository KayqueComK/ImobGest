import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import ModalConfirmacao from '../../components/ModalConfirmacao'
import FormularioTipoImovel from '../../components/formularios/FormularioTipoImovel'
import {
  atualizarTipoImovel,
  criarTipoImovel,
  excluirTipoImovel,
  listarTiposImoveis,
} from '../../services/tiposImoveisService'
import { traduzirErroBanco } from '../../utils/formatadores'

export default function TiposImoveisPage() {
  const queryClient = useQueryClient()

  // Estados locais para formulário único (criar/editar), confirmação de exclusão e feedback
  const [formularioAberto, setFormularioAberto] = useState(false)
  const [itemEmEdicao, setItemEmEdicao] = useState(null)
  const [itemParaExcluir, setItemParaExcluir] = useState(null)
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroFormulario, setErroFormulario] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')

  const consulta = useQuery({
    queryKey: ['tipos_imoveis'],
    queryFn: listarTiposImoveis,
  })

  const mutacaoSalvar = useMutation({
    mutationFn: (dados) =>
      itemEmEdicao
        ? atualizarTipoImovel(itemEmEdicao.id_tipo_imovel, dados)
        : criarTipoImovel(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tipos_imoveis'] })
      setMensagemSucesso(
        itemEmEdicao
          ? 'Tipo de imóvel atualizado com sucesso.'
          : 'Tipo de imóvel cadastrado com sucesso.'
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
    mutationFn: (id) => excluirTipoImovel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tipos_imoveis'] })
      setMensagemSucesso('Tipo de imóvel excluído com sucesso.')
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

  function abrirEdicao(tipo) {
    setItemEmEdicao(tipo)
    setErroFormulario('')
    setMensagemSucesso('')
    setFormularioAberto(true)
  }

  const tipos = consulta.data || []

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Tipos de Imóveis"
        descricao="Gerencie as categorias usadas para classificar os imóveis cadastrados."
        acao={
          <button
            type="button"
            onClick={abrirNovo}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,38,32,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all hover:bg-primary-hover"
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
            <span>Novo tipo de imóvel</span>
          </button>
        }
      />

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
        <FormularioTipoImovel
          itemEmEdicao={itemEmEdicao}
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

      {consulta.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando tipos de imóveis..." />
      ) : consulta.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar os tipos de imóveis"
          mensagem={traduzirErroBanco(consulta.error)}
          aoTentarNovamente={() => consulta.refetch()}
        />
      ) : tipos.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhum tipo de imóvel cadastrado"
          mensagem="Cadastre categorias como Casa, Apartamento, Sala Comercial ou Terreno para começar."
          acaoExtra={
            !formularioAberto && (
              <button
                type="button"
                onClick={abrirNovo}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover"
              >
                Cadastrar primeiro tipo
              </button>
            )
          }
        />
      ) : (
        <div className="imob-card imob-animate-in overflow-x-auto rounded-2xl border border-border/85 bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/80 bg-surface-muted/55 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3.5">Nome</th>
                <th className="px-5 py-3.5">Descrição</th>
                <th className="px-5 py-3.5">Situação</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/75">
              {tipos.map((tipo) => (
                <tr
                  key={tipo.id_tipo_imovel}
                  className="transition-colors duration-150 hover:bg-canvas/65"
                >
                  <td className="px-5 py-4 font-semibold text-ink">{tipo.nome}</td>
                  <td className="px-5 py-4 text-ink-muted">
                    {tipo.descricao || 'Sem descrição'}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <BadgeStatus status={tipo.ativo ? 'ativo' : 'inativo_tipo'} />
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(tipo)}
                        className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setErroExclusao('')
                          setItemParaExcluir(tipo)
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

      <ModalConfirmacao
        aberto={Boolean(itemParaExcluir)}
        titulo="Excluir tipo de imóvel"
        mensagem={
          itemParaExcluir
            ? `Tem certeza que deseja excluir o tipo "${itemParaExcluir.nome}"? Caso existam imóveis vinculados a ele, o banco bloqueará a exclusão.`
            : ''
        }
        erro={erroExclusao}
        carregando={mutacaoExcluir.isPending}
        aoConfirmar={() => {
          if (itemParaExcluir) {
            mutacaoExcluir.mutate(itemParaExcluir.id_tipo_imovel)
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
