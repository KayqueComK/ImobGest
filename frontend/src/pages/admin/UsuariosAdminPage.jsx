import { useQuery } from '@tanstack/react-query'
import BadgeStatus from '../../components/BadgeStatus'
import CabecalhoPagina from '../../components/CabecalhoPagina'
import EstadoTela from '../../components/EstadoTela'
import { listarPerfis } from '../../services/perfisService'
import { formatarData, traduzirErroBanco } from '../../utils/formatadores'

// Tela de consulta dos perfis cadastrados.
// Conforme a especificação, todo cadastro público nasce como 'usuario' e o administrador
// inicial é promovido manualmente via SQL, mantendo a alteração de perfil bloqueada no app.
export default function UsuariosAdminPage() {
  const consulta = useQuery({
    queryKey: ['perfis'],
    queryFn: listarPerfis,
  })

  const perfis = consulta.data || []
  const totalAdmins = perfis.filter((p) => p.perfil === 'admin').length
  const totalUsuarios = perfis.filter((p) => p.perfil === 'usuario').length

  return (
    <section className="space-y-6">
      <CabecalhoPagina
        titulo="Usuários Cadastrados"
        descricao="Consulte as contas registradas na tabela perfis para identificar inquilinos ao criar locações."
      />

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
              Por segurança (RLS), papéis administrativos são alterados apenas via SQL no
              Supabase.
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
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {perfis.map((pessoa) => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
