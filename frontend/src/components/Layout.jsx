import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import BotaoTema from './BotaoTema'
import FundoSistema from './FundoSistema'
import IndicadorLiquido from './IndicadorLiquido'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

// Ícones SVG uniformes (traço 1.75) para manter consistência visual sem emojis.
function IconeMenu({ nome }) {
  const propsComuns = {
    'aria-hidden': 'true',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.75',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'h-4 w-4 shrink-0',
  }

  switch (nome) {
    case 'dashboard':
      return (
        <svg {...propsComuns}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )
    case 'tipos':
      return (
        <svg {...propsComuns}>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h10" />
        </svg>
      )
    case 'imoveis':
      return (
        <svg {...propsComuns}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
          <path d="M9.5 20v-6h5v6" />
        </svg>
      )
    case 'locacoes':
      return (
        <svg {...propsComuns}>
          <path d="M8 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M8 11h8" />
          <path d="M8 15h5" />
        </svg>
      )
    case 'pagamentos':
      return (
        <svg {...propsComuns}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 15h4" />
        </svg>
      )
    case 'usuarios':
      return (
        <svg {...propsComuns}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
          <path d="M16.5 6.5a3 3 0 0 1 0 5.5" />
          <path d="M18 14.8c2 .6 3 2.1 3 4.7" />
        </svg>
      )
    default:
      return (
        <svg {...propsComuns}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      )
  }
}

const ITENS_ADMIN = [
  { to: '/admin', label: 'Dashboard', icone: 'dashboard', end: true },
  { to: '/admin/tipos-imoveis', label: 'Tipos de Imóveis', icone: 'tipos' },
  { to: '/admin/imoveis', label: 'Imóveis', icone: 'imoveis' },
  { to: '/admin/locacoes', label: 'Locações', icone: 'locacoes' },
  { to: '/admin/pagamentos', label: 'Pagamentos', icone: 'pagamentos' },
  { to: '/admin/usuarios', label: 'Usuários', icone: 'usuarios' },
]

const ITENS_USUARIO = [
  { to: '/minha-area', label: 'Minha Área', icone: 'dashboard', end: true },
  { to: '/imoveis', label: 'Imóveis', icone: 'imoveis' },
  { to: '/minhas-locacoes', label: 'Minhas Locações', icone: 'locacoes' },
  { to: '/meus-pagamentos', label: 'Meus Pagamentos', icone: 'pagamentos' },
]

function obterIniciais(nome) {
  const partes = String(nome || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (partes.length === 0) return 'US'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase()
}

const CHAVE_SIDEBAR = 'imobgest-sidebar'

function lerSidebarMinimizada() {
  try {
    return localStorage.getItem(CHAVE_SIDEBAR) === 'minimizada'
  } catch {
    return false
  }
}

// Fica fora do Layout para não ser recriada a cada renderização (o que cortaria a animação da gota).
// Sem `aoAlternar` (menu do celular), o botão de minimizar não aparece.
function ConteudoSidebar({ aoNavegar, aoSair, saindo, minimizada = false, aoAlternar }) {
  const { perfil, usuario, ehAdmin } = useAuth()
  const { pathname } = useLocation()
  const itensNavegacao = ehAdmin ? ITENS_ADMIN : ITENS_USUARIO
  const iniciaisUsuario = obterIniciais(perfil?.nome || usuario?.email)
  const classeTexto = minimizada ? 'sr-only' : 'whitespace-nowrap'
  const textoAlternar = minimizada ? 'Expandir menu' : 'Minimizar menu'

  return (
    <div className="flex h-full flex-col overflow-x-hidden overflow-y-auto justify-between border-r vidro-lateral border-border px-4 py-6 text-sidebar-text">
      <div>
        {/* Marca ImobGest */}
        <div className={`mb-5 flex items-center gap-3 border-b border-border pb-5 ${
            minimizada ? 'flex-col' : 'pl-1'
          }`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.22)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M3 11 12 4l9 7" />
              <path d="M5 10v10h14V10" />
              <path d="M10 20v-5h4v5" />
            </svg>
          </div>
          <div className={minimizada ? 'sr-only' : 'min-w-0 flex-1 whitespace-nowrap'}>
            <span className="font-display block text-lg font-semibold leading-tight text-sidebar-text">
              ImobGest
            </span>
            <span className="text-xs text-ink-muted">
              {ehAdmin ? 'Painel Administrativo' : 'Área do Inquilino'}
            </span>
          </div>
          {aoAlternar && (
            <button
              type="button"
              onClick={aoAlternar}
              aria-expanded={!minimizada}
              aria-label={textoAlternar}
              title={textoAlternar}
              className="vidro vidro-botao flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${
                  minimizada ? 'rotate-180' : ''
                }`}
              >
                <path d="M14 6l-6 6 6 6" />
              </svg>
            </button>
          )}
        </div>

        {/* Lista de navegação dinâmica por perfil */}
        <nav aria-label="Navegação principal" className="relative space-y-1">
          <IndicadorLiquido
            seletor='[aria-current="page"]'
            chave={pathname}
            className="rounded-2xl"
          />
          {itensNavegacao.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={aoNavegar}
              title={minimizada ? item.label : undefined}
              className={({ isActive }) =>
                `relative z-10 flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'text-on-primary'
                    : 'text-ink-muted hover:bg-ink/[0.06] hover:text-ink'
                }`
              }
            >
              <IconeMenu nome={item.icone} />
              <span className={classeTexto}>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bloco do usuário autenticado e botão Sair */}
      <div className="mt-8 border-t border-border pt-4">
        <div
          title={minimizada ? perfil?.nome || 'Usuário' : undefined}
          className={minimizada ? '' : 'rounded-xl border border-border bg-surface p-3'}
        >
          <div className={`flex items-center gap-2.5 ${minimizada ? 'justify-center' : ''}`}>
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/35 text-xs font-semibold text-sidebar-text ring-1 ring-border"
            >
              {iniciaisUsuario}
            </div>
            <div className={minimizada ? 'sr-only' : 'min-w-0 flex-1'}>
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-sidebar-text">
                  {perfil?.nome || 'Usuário'}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    ehAdmin
                      ? 'bg-accent text-on-accent'
                      : 'bg-primary text-on-primary'
                  }`}
                >
                  {ehAdmin ? 'Admin' : 'Usuário'}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {usuario?.email}
              </p>
            </div>
          </div>
        </div>

        <BotaoTema compacto={minimizada} />

        <button
          type="button"
          onClick={aoSair}
          disabled={saindo}
          title={minimizada ? 'Sair da conta' : undefined}
          className="vidro vidro-botao mt-3 flex w-full items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
          <span className={classeTexto}>{saindo ? 'Saindo...' : 'Sair da conta'}</span>
        </button>
      </div>
    </div>
  )
}

// Layout compartilhado das páginas autenticadas.
// Usa <Outlet /> do React Router para renderizar a página filha da rota ativa.
export default function Layout() {
  const { sair } = useAuth()
  const toast = useToast()
  const [menuAberto, setMenuAberto] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const [minimizada, setMinimizada] = useState(lerSidebarMinimizada)

  function alternarSidebar() {
    const nova = !minimizada
    setMinimizada(nova)
    try {
      localStorage.setItem(CHAVE_SIDEBAR, nova ? 'minimizada' : 'expandida')
    } catch {
      // Sem armazenamento, a escolha vale só até recarregar a página.
    }
  }

  useEffect(() => {
    if (!menuAberto) return undefined

    function handleKeyDown(evento) {
      if (evento.key === 'Escape') {
        setMenuAberto(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuAberto])

  async function handleSair() {
    setSaindo(true)
    try {
      await sair()
      toast.info('Você saiu da conta', 'Até a próxima!')
    } catch {
      toast.erro('Não foi possível sair', 'Confira sua conexão e tente novamente.')
    } finally {
      setSaindo(false)
    }
  }

  return (
    <div className="sobre-fundo relative isolate bg-canvas min-h-screen lg:flex">
      <FundoSistema />

      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-primary"
      >
        Pular para o conteúdo principal
      </a>

      {/* Barra superior no celular/tablet */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b vidro-lateral border-border px-4 py-3 text-sidebar-text lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M3 11 12 4l9 7" />
              <path d="M5 10v10h14V10" />
            </svg>
          </div>
          <span className="font-display text-base font-semibold">ImobGest</span>
        </div>

        <button
          type="button"
          aria-expanded={menuAberto}
          aria-controls="menu-lateral-mobile"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setMenuAberto((anterior) => !anterior)}
          className="vidro vidro-botao rounded-full p-2.5"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="h-5 w-5"
          >
            {menuAberto ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6 6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </header>

      {/* Drawer mobile */}
      {menuAberto && (
        <div
          id="menu-lateral-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className="fixed inset-0 z-40 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
            onClick={() => setMenuAberto(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] shadow-2xl">
            <ConteudoSidebar
              aoNavegar={() => setMenuAberto(false)}
              aoSair={handleSair}
              saindo={saindo}
            />
          </aside>
        </div>
      )}

      {/* Sidebar fixa no desktop */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:sticky lg:top-0 lg:block lg:h-screen ${
          minimizada ? 'w-20' : 'w-64'
        }`}
      >
        <ConteudoSidebar
          aoNavegar={() => {}}
          aoSair={handleSair}
          saindo={saindo}
          minimizada={minimizada}
          aoAlternar={alternarSidebar}
        />
      </aside>

      {/* Área principal onde as rotas filhas são renderizadas via <Outlet /> */}
      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-6 focus:outline-none sm:px-8 sm:py-8"
      >
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
