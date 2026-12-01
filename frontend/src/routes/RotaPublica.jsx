import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import EstadoTela from '../components/EstadoTela'

// Evita que um usuário já autenticado permaneça nas telas de /login ou /cadastro.
export default function RotaPublica({ children }) {
  const { sessao, perfil, carregando, erroPerfil } = useAuth()

  if (carregando) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center p-6">
        <div className="w-full">
          <EstadoTela tipo="loading" mensagem="Carregando aplicação..." />
        </div>
      </div>
    )
  }

  if (sessao && perfil && !erroPerfil) {
    const destino = perfil.perfil === 'admin' ? '/admin' : '/minha-area'
    return <Navigate to={destino} replace />
  }

  return children ?? <Outlet />
}
