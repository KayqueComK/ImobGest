import { supabase } from './supabase'

// Cada função de serviço retorna os dados ou lança o erro (if (error) throw error)
// para que o TanStack Query ou o AuthContext consigam tratar o estado de Erro.

export async function obterSessao() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export async function buscarPerfilPorUsuario(userId) {
  if (!userId) return null

  const { data, error } = await supabase
    .from('perfis')
    .select('id_perfil, user_id, nome, perfil, created_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function entrar({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) throw error
  return data
}

export async function cadastrar({ nome, email, password }) {
  // O nome é enviado em options.data.nome para o trigger handle_new_user() no PostgreSQL
  // criar automaticamente o registro na tabela perfis com perfil = 'usuario'.
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        nome: nome.trim(),
      },
    },
  })

  if (error) throw error
  return data
}

export async function sair() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export function observarMudancaAutenticacao(callback) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
    callback(novaSessao)
  })

  // Retornamos a função de cancelamento (cleanup) para o useEffect desconectar o listener
  return () => {
    subscription.unsubscribe()
  }
}
