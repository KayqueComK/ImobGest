import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import EstadoTela from '../components/EstadoTela'

// Protege rotas que exigem usuário autenticado.
// Lembrete didático: esconder rotas no React melhora apenas a navegação;
// quem garante a segurança real dos dados é o RLS no Supabase.
export default function RotaPrivada({ children }) {
  const { sessao, carregando, erroPerfil, recarregarPerfil, sair } = useAuth()
  const location = useLocation()

  if (carregando) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center p-6">
        <div className="w-full">
          <EstadoTela tipo="loading" mensagem="Verificando sua sessão e permissões..." />
        </div>
      </div>
    )
  }

  if (!sessao) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (erroPerfil) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl items-center justify-center p-6">
        <div className="w-full space-y-4">
          <EstadoTela
            tipo="erro"
            titulo="Não foi possível carregar seu perfil"
            mensagem={erroPerfil.message}
            aoTentarNovamente={recarregarPerfil}
          />
          <div className="text-center">
            <button
              type="button"
              onClick={sair}
              className="text-sm font-medium text-ink-muted underline hover:text-ink"
            >
              Sair desta conta
            </button>
          </div>
        </div>
      </div>
    )
  }

  return children ?? <Outlet />
}
