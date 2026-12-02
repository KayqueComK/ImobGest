import { supabase } from './supabase'

// Lista todos os perfis cadastrados (política RLS permite apenas ao admin ver todos).
export async function listarPerfis() {
  const { data, error } = await supabase
    .from('perfis')
    .select('id_perfil, user_id, nome, perfil, created_at')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// Lista usuários comuns ('usuario') para seleção de inquilino em Locações.
export async function listarInquilinos() {
  const { data, error } = await supabase
    .from('perfis')
    .select('id_perfil, user_id, nome, perfil')
    .eq('perfil', 'usuario')
    .order('nome', { ascending: true })

  if (error) throw error
  return data
}

// Permite ao administrador atualizar nome e papel ('admin' ou 'usuario') de OUTRO usuário.
// A política RLS bloqueia alterações na própria conta.
export async function atualizarPerfilUsuario(idPerfil, { nome, perfil }) {
  const { data, error } = await supabase
    .from('perfis')
    .update({
      nome: nome.trim(),
      perfil,
    })
    .eq('id_perfil', idPerfil)
    .select('id_perfil, user_id, nome, perfil, created_at')
    .single()

  if (error) throw error
  return data
}

// Exclui outro usuário no auth.users via função RPC segura (SECURITY DEFINER) no PostgreSQL.
// Caso existam imóveis ou locações vinculados, o banco bloqueia com erro de integridade (23503).
export async function excluirUsuario(userId) {
  const { error } = await supabase.rpc('excluir_usuario_admin', {
    p_user_id: userId,
  })

  if (error) throw error
}
