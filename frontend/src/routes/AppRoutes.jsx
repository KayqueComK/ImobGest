import { Route, Routes } from 'react-router-dom'
import Layout from '../components/Layout'
import CadastroPage from '../pages/CadastroPage'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import PaginaModuloEtapa2 from '../pages/PaginaModuloEtapa2'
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
            <Route
              path="/admin"
              element={
                <PaginaModuloEtapa2
                  titulo="Dashboard Administrativo"
                  descricao="Visão geral com indicadores de imóveis, locações ativas e cobranças pendentes ou atrasadas."
                />
              }
            />
            <Route
              path="/admin/tipos-imoveis"
              element={
                <PaginaModuloEtapa2
                  titulo="Tipos de Imóveis"
                  descricao="Cadastro, edição e controle de categorias (Casa, Apartamento, Sala Comercial e Terreno)."
                />
              }
            />
            <Route
              path="/admin/imoveis"
              element={
                <PaginaModuloEtapa2
                  titulo="Gestão de Imóveis"
                  descricao="Catálogo administrativo com filtros por status, criação, edição e exclusão segura de imóveis."
                />
              }
            />
            <Route
              path="/admin/locacoes"
              element={
                <PaginaModuloEtapa2
                  titulo="Gestão de Locações"
                  descricao="Registro e acompanhamento de contratos ligando um imóvel disponível a um usuário inquilino."
                />
              }
            />
            <Route
              path="/admin/pagamentos"
              element={
                <PaginaModuloEtapa2
                  titulo="Pagamentos de Aluguel"
                  descricao="Lançamento de parcelas, controle de vencimentos e baixa de pagamentos recebidos."
                />
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <PaginaModuloEtapa2
                  titulo="Usuários Cadastrados"
                  descricao="Consulta de contas registradas em perfis para apoio à criação de novas locações."
                />
              }
            />
          </Route>

          {/* Área do Usuário comum */}
          <Route
            path="/minha-area"
            element={
              <PaginaModuloEtapa2
                titulo="Minha Área"
                descricao="Resumo pessoal da sua locação ativa e dos próximos vencimentos de aluguel."
              />
            }
          />
          <Route
            path="/imoveis"
            element={
              <PaginaModuloEtapa2
                titulo="Imóveis Disponíveis e Vinculados"
                descricao="Consulta somente leitura dos imóveis disponíveis e dos imóveis ligados às suas locações."
              />
            }
          />
          <Route
            path="/minhas-locacoes"
            element={
              <PaginaModuloEtapa2
                titulo="Minhas Locações"
                descricao="Acompanhamento detalhado dos seus contratos de locação e respectivos valores mensais."
              />
            }
          />
          <Route
            path="/meus-pagamentos"
            element={
              <PaginaModuloEtapa2
                titulo="Meus Pagamentos"
                descricao="Visualização de parcelas em aberto, vencimentos futuros e histórico de pagamentos quitados."
              />
            }
          />
        </Route>
      </Route>

      {/* Rota coringa para endereços inexistentes (404) */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
