import { supabase } from './supabase'

// Lista imóveis com o nome do tipo e do administrador cadastrador.
// Para usuários comuns, o próprio RLS no PostgreSQL filtra automaticamente
// apenas imóveis 'disponivel' ou vinculados às locações do usuário.
export async function listarImoveis() {
  const { data, error } = await supabase
    .from('imoveis')
    .select(`
      id_imovel,
      id_tipo_imovel,
      user_id,
      endereco,
      valor,
      status,
      created_at,
      tipos_imoveis ( id_tipo_imovel, nome ),
      responsavel:perfis!imoveis_user_id_fkey ( nome )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function criarImovel({ id_tipo_imovel, user_id, endereco, valor, status }) {
  const { data, error } = await supabase
    .from('imoveis')
    .insert({
      id_tipo_imovel: Number(id_tipo_imovel),
      user_id,
      endereco: endereco.trim(),
      valor: Number(valor),
      status,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function atualizarImovel(id, { id_tipo_imovel, endereco, valor, status }) {
  const { data, error } = await supabase
    .from('imoveis')
    .update({
      id_tipo_imovel: Number(id_tipo_imovel),
      endereco: endereco.trim(),
      valor: Number(valor),
      status,
    })
    .eq('id_imovel', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirImovel(id) {
  const { error } = await supabase
    .from('imoveis')
    .delete()
    .eq('id_imovel', id)

  if (error) throw error
}
