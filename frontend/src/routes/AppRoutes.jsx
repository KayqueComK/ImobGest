import { Route, Routes } from 'react-router-dom'
import Layout from '../components/Layout'
import CadastroPage from '../pages/CadastroPage'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import DashboardAdminPage from '../pages/admin/DashboardAdminPage'
import ImoveisAdminPage from '../pages/admin/ImoveisAdminPage'
import LocacoesAdminPage from '../pages/admin/LocacoesAdminPage'
import PagamentosAdminPage from '../pages/admin/PagamentosAdminPage'
import TiposImoveisPage from '../pages/admin/TiposImoveisPage'
import UsuariosAdminPage from '../pages/admin/UsuariosAdminPage'
import ImoveisUsuarioPage from '../pages/usuario/ImoveisUsuarioPage'
import MeusPagamentosPage from '../pages/usuario/MeusPagamentosPage'
import MinhaAreaPage from '../pages/usuario/MinhaAreaPage'
import MinhasLocacoesPage from '../pages/usuario/MinhasLocacoesPage'
import RedirecionamentoInicial from './RedirecionamentoInicial'
import RotaAdmin from './RotaAdmin'
import RotaPrivada from './RotaPrivada'
import RotaPublica from './RotaPublica'

// Mapa central de rotas da aplicação usando React Router.
export default function AppRoutes() {
  return (
    <Routes>
      {/* Rotas públicas (Login e Cadastro) */}
      <Route element={<RotaPublica />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
      </Route>

      {/* Rotas autenticadas compartilhando o Layout principal com <Outlet /> */}
      <Route element={<RotaPrivada />}>
        <Route element={<Layout />}>
          <Route path="/" element={<RedirecionamentoInicial />} />

          {/* Área exclusiva do Administrador */}
          <Route element={<RotaAdmin />}>
            <Route path="/admin" element={<DashboardAdminPage />} />
            <Route path="/admin/tipos-imoveis" element={<TiposImoveisPage />} />
            <Route path="/admin/imoveis" element={<ImoveisAdminPage />} />
            <Route path="/admin/locacoes" element={<LocacoesAdminPage />} />
            <Route path="/admin/pagamentos" element={<PagamentosAdminPage />} />
            <Route path="/admin/usuarios" element={<UsuariosAdminPage />} />
          </Route>

          {/* Área do Usuário comum */}
          <Route path="/minha-area" element={<MinhaAreaPage />} />
          <Route path="/imoveis" element={<ImoveisUsuarioPage />} />
          <Route path="/minhas-locacoes" element={<MinhasLocacoesPage />} />
          <Route path="/meus-pagamentos" element={<MeusPagamentosPage />} />
        </Route>
      </Route>

      {/* Rota coringa para endereços inexistentes (404) */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
