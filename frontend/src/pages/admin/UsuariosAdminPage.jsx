import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import ModalConfirmacao from '../../components/ModalConfirmacao'
import FormularioUsuario from '../../components/formularios/FormularioUsuario'
import { useAuth } from '../../contexts/AuthContext'
import {
  atualizarPerfilUsuario,
  excluirUsuario,
  listarPerfis,
} from '../../services/perfisService'
import { formatarData, traduzirErroBanco } from '../../utils/formatadores'

// Tela administrativa para consultar, editar e excluir outros usuários cadastrados.
// A própria conta do administrador permanece protegida contra autoalteração de perfil e autoexclusão no RLS.
export default function UsuariosAdminPage() {
  const { usuario } = useAuth()
  const queryClient = useQueryClient()

  const [itemEmEdicao, setItemEmEdicao] = useState(null)
  const [itemParaExcluir, setItemParaExcluir] = useState(null)
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [erroFormulario, setErroFormulario] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')

  const consulta = useQuery({
    queryKey: ['perfis'],
    queryFn: listarPerfis,
  })

  const mutacaoEditar = useMutation({
    mutationFn: (dados) =>
      atualizarPerfilUsuario(itemEmEdicao.id_perfil, dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perfis'] })
      queryClient.invalidateQueries({ queryKey: ['inquilinos'] })
      setMensagemSucesso('Dados do usuário atualizados com sucesso.')
      setItemEmEdicao(null)
      setErroFormulario('')
    },
    onError: (erro) => {
      setErroFormulario(traduzirErroBanco(erro))
    },
  })

  const mutacaoExcluir = useMutation({
    mutationFn: (userId) => excluirUsuario(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perfis'] })
      queryClient.invalidateQueries({ queryKey: ['inquilinos'] })
      setMensagemSucesso('Usuário excluído com sucesso.')
      setItemParaExcluir(null)
      setErroExclusao('')
    },
    onError: (erro) => {
      setErroExclusao(traduzirErroBanco(erro))
    },
  })

  function abrirEdicao(pessoa) {
    setItemEmEdicao(pessoa)
    setErroFormulario('')
    setMensagemSucesso('')
  }

  const perfis = consulta.data || []
  const totalAdmins = perfis.filter((p) => p.perfil === 'admin').length
  const totalUsuarios = perfis.filter((p) => p.perfil === 'usuario').length

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Usuários Cadastrados"
        descricao="Consulte, edite o nome/perfil ou exclua outras contas cadastradas no sistema."
      />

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

      {itemEmEdicao && (
        <FormularioUsuario
          itemEmEdicao={itemEmEdicao}
          aoSalvar={(dados) => mutacaoEditar.mutateAsync(dados)}
          aoCancelar={() => {
            setItemEmEdicao(null)
            setErroFormulario('')
          }}
          enviando={mutacaoEditar.isPending}
          erroExterno={erroFormulario}
        />
      )}

      {consulta.isPending ? (
        <EstadoTela tipo="loading" mensagem="Carregando usuários cadastrados..." />
      ) : consulta.isError ? (
        <EstadoTela
          tipo="erro"
          titulo="Não foi possível carregar os usuários"
          mensagem={traduzirErroBanco(consulta.error)}
          aoTentarNovamente={() => consulta.refetch()}
        />
      ) : perfis.length === 0 ? (
        <EstadoTela
          tipo="vazio"
          titulo="Nenhum perfil encontrado"
          mensagem="Ainda não existem usuários cadastrados na base."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-5 py-3.5 text-sm">
            <p className="tabular-nums text-ink">
              <span className="font-semibold">{perfis.length}</span> conta(s) registrada(s):{' '}
              <span className="font-semibold">{totalAdmins}</span> administrador(es) e{' '}
              <span className="font-semibold">{totalUsuarios}</span> usuário(s) comum(ns).
            </p>
            <p className="text-xs text-ink-muted">
              Por segurança (RLS), você pode editar ou excluir apenas outras contas — nunca a sua própria.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-semibold text-ink-muted">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Perfil</th>
                  <th className="px-4 py-3">Data de cadastro</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {perfis.map((pessoa) => {
                  const ehPropriaConta = pessoa.user_id === usuario?.id
                  return (
                    <tr key={pessoa.id_perfil} className="hover:bg-canvas/50">
                      <td className="tabular-nums px-4 py-3.5 whitespace-nowrap text-ink-muted">
                        #{pessoa.id_perfil}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {pessoa.nome}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <BadgeStatus status={pessoa.perfil} />
                      </td>
                      <td className="tabular-nums px-4 py-3.5 whitespace-nowrap text-ink-muted">
                        {formatarData(pessoa.created_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {ehPropriaConta ? (
                          <span className="text-xs font-medium text-ink-muted">
                            Sua conta
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => abrirEdicao(pessoa)}
                              className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setErroExclusao('')
                                setItemParaExcluir(pessoa)
                              }}
                              className="rounded-md border border-danger-border px-3 py-1.5 text-xs font-semibold text-danger-text transition-colors hover:bg-danger-bg"
                            >
                              Excluir
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalConfirmacao
        aberto={Boolean(itemParaExcluir)}
        titulo="Excluir usuário"
        mensagem={
          itemParaExcluir
            ? `Tem certeza que deseja excluir o usuário "${itemParaExcluir.nome}"? A conta será removida definitivamente do sistema. Se houver imóveis ou locações vinculados a ela, o banco bloqueará a exclusão.`
            : ''
        }
        erro={erroExclusao}
        carregando={mutacaoExcluir.isPending}
        aoConfirmar={() => {
          if (itemParaExcluir) {
            mutacaoExcluir.mutate(itemParaExcluir.user_id)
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
