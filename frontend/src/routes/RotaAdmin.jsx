import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import EstadoTela from '../components/EstadoTela'

// Protege rotas exclusivas do administrador (perfil === 'admin').
// Lembrete didático: esta verificação bloqueia apenas a visualização da tela no navegador;
// as permissões reais de leitura e escrita continuam protegidas pelo RLS no PostgreSQL.
export default function RotaAdmin({ children }) {
  const { perfil, carregando } = useAuth()

  if (carregando) {
    return <EstadoTela tipo="loading" mensagem="Validando acesso administrativo..." />
  }

  if (perfil?.perfil !== 'admin') {
    return <Navigate to="/minha-area" replace />
  }

  return children ?? <Outlet />
}
