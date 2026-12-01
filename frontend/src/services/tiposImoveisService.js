import { supabase } from './supabase'

export async function listarTiposImoveis() {
  const { data, error } = await supabase
    .from('tipos_imoveis')
    .select('id_tipo_imovel, nome, descricao, ativo, created_at')
    .order('nome', { ascending: true })

  if (error) throw error
  return data
}

export async function criarTipoImovel({ nome, descricao, ativo }) {
  const { data, error } = await supabase
    .from('tipos_imoveis')
    .insert({
      nome: nome.trim(),
      descricao: descricao?.trim() || null,
      ativo: Boolean(ativo),
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function atualizarTipoImovel(id, { nome, descricao, ativo }) {
  const { data, error } = await supabase
    .from('tipos_imoveis')
    .update({
      nome: nome.trim(),
      descricao: descricao?.trim() || null,
      ativo: Boolean(ativo),
    })
    .eq('id_tipo_imovel', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirTipoImovel(id) {
  const { error } = await supabase
    .from('tipos_imoveis')
    .delete()
    .eq('id_tipo_imovel', id)

  if (error) throw error
}
