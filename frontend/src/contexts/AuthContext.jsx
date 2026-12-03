import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  buscarPerfilPorUsuario,
  cadastrar as cadastrarService,
  entrar as entrarService,
  observarMudancaAutenticacao,
  obterSessao,
  sair as sairService,
} from '../services/authService'

// Context API: compartilha sessão, perfil e ações de autenticação com toda a árvore de componentes,
// evitando passar props manualmente por vários níveis (prop drilling).
const AuthContext = createContext(null)

function aguardar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function AuthProvider({ children }) {
  // Estados principais da autenticação (useState)
  const [sessao, setSessao] = useState(null)
  const [sessaoInicializada, setSessaoInicializada] = useState(false)
  const [perfil, setPerfil] = useState(null)
  const [carregandoPerfil, setCarregandoPerfil] = useState(false)
  const [erroPerfil, setErroPerfil] = useState(null)

  const userId = sessao?.user?.id ?? null

  // Efeito 1: carrega a sessão inicial e escuta login/logout via onAuthStateChange.
  // Importante: não fazemos consultas async ao banco dentro do callback de onAuthStateChange
  // para evitar travamentos de lock interno no Supabase Auth.
  useEffect(() => {
    let ativo = true

    obterSessao()
      .then((sessaoAtual) => {
        if (!ativo) return
        setSessao(sessaoAtual)
        setSessaoInicializada(true)
      })
      .catch(() => {
        if (!ativo) return
        setSessao(null)
        setSessaoInicializada(true)
      })

    const cancelarEscuta = observarMudancaAutenticacao((novaSessao) => {
      if (!ativo) return
      setSessao(novaSessao)
      setSessaoInicializada(true)
    })

    // Cleanup do useEffect: remove o listener ao desmontar o AuthProvider
    return () => {
      ativo = false
      cancelarEscuta()
    }
  }, [])

  const carregarPerfil = useCallback(async (idUsuario) => {
    if (!idUsuario) {
      setPerfil(null)
      setErroPerfil(null)
      setCarregandoPerfil(false)
      return
    }

    setCarregandoPerfil(true)
    setErroPerfil(null)

    try {
      let dadosPerfil = await buscarPerfilPorUsuario(idUsuario)

      // Logo após o cadastro, o trigger no PostgreSQL pode levar alguns milissegundos para gravar.
      // Fazemos 1 nova tentativa breve antes de considerar perfil ausente.
      if (!dadosPerfil) {
        await aguardar(350)
        dadosPerfil = await buscarPerfilPorUsuario(idUsuario)
      }

      if (!dadosPerfil) {
        throw new Error(
          'Perfil de usuário ainda não encontrado no banco. Tente novamente em instantes.'
        )
      }

      setPerfil(dadosPerfil)
    } catch (erro) {
      setPerfil(null)
      setErroPerfil(erro)
    } finally {
      setCarregandoPerfil(false)
    }
  }, [])

  // Efeito 2: sempre que o usuário autenticado mudar, busca seu registro na tabela perfis
  useEffect(() => {
    if (!sessaoInicializada) return

    if (!userId) {
      setPerfil(null)
      setErroPerfil(null)
      setCarregandoPerfil(false)
      return
    }

    carregarPerfil(userId)
  }, [sessaoInicializada, userId, carregarPerfil])

  const recarregarPerfil = useCallback(() => {
    if (userId) {
      return carregarPerfil(userId)
    }
    return Promise.resolve()
  }, [userId, carregarPerfil])

  const entrar = useCallback(async (credenciais) => {
    return entrarService(credenciais)
  }, [])

  const cadastrar = useCallback(async (dados) => {
    return cadastrarService(dados)
  }, [])

  const sair = useCallback(async () => {
    await sairService()
    setPerfil(null)
    setErroPerfil(null)
  }, [])

  // Com sessão ativa, só termina de carregar quando o perfil desse usuário chegou (ou falhou).
  // Sem isso, as rotas de admin redirecionavam antes de a busca do perfil começar.
  const perfilPendente = !erroPerfil && perfil?.user_id !== userId
  const carregando =
    !sessaoInicializada || (Boolean(userId) && (carregandoPerfil || perfilPendente))
  const ehAdmin = perfil?.perfil === 'admin'

  const valor = {
    sessao,
    usuario: sessao?.user ?? null,
    perfil,
    ehAdmin,
    carregando,
    erroPerfil,
    recarregarPerfil,
    entrar,
    cadastrar,
    sair,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.')
  }
  return contexto
}
