import { useAuth } from '../contexts/AuthContext'

// Página base da Etapa 2 para validar rotas protegidas, perfil carregado do banco e Layout com <Outlet />.
// Na Etapa 3 cada rota receberá seu respectivo CRUD / listagem completa com TanStack Query.
export default function PaginaModuloEtapa2({ titulo, descricao }) {
  const { perfil, usuario, ehAdmin } = useAuth()

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          {titulo}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">{descricao}</p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">
          Sessão e perfil validados no Supabase
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Esta tela confirma que a autenticação, o carregamento do registro na
          tabela <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">perfis</code>{' '}
          e a proteção de rotas estão funcionando. Os dados e formulários deste
          módulo serão implementados na Etapa 3.
        </p>

        <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-ink-muted">Nome no perfil</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {perfil?.nome || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">E-mail autenticado</dt>
            <dd className="mt-1 truncate text-sm font-semibold text-ink">
              {usuario?.email || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">Nível de acesso (RLS)</dt>
            <dd className="mt-1">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  ehAdmin
                    ? 'border-[#BFE3D3] bg-[#E7F4EE] text-[#165943]'
                    : 'border-[#DDD7CC] bg-[#EFECE6] text-[#4F5753]'
                }`}
              >
                {perfil?.perfil || 'usuario'}
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
