import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Redireciona a rota raiz "/" de acordo com o perfil carregado do usuário.
export default function RedirecionamentoInicial() {
  const { ehAdmin } = useAuth()
  return <Navigate to={ehAdmin ? '/admin' : '/minha-area'} replace />
}
