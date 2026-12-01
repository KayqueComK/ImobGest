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
