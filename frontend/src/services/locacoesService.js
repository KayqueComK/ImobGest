import { supabase } from './supabase'

// Lista locações com dados do imóvel, tipo e nome do inquilino.
// Para o usuário comum, o RLS no banco retorna apenas as suas próprias locações.
export async function listarLocacoes() {
  const { data, error } = await supabase
    .from('locacoes')
    .select(`
      id_locacao,
      id_imovel,
      user_id,
      data_inicio,
      data_fim,
      valor_mensal,
      status,
      created_at,
      imoveis (
        id_imovel,
        endereco,
        status,
        tipos_imoveis ( nome )
      ),
      inquilino:perfis!locacoes_user_id_fkey ( user_id, nome )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// Atualiza o status do imóvel apenas quando ele está 'alugado', evitando sobrescrever 'inativo'.
async function liberarImovelSeAlugado(idImovel) {
  const { error } = await supabase
    .from('imoveis')
    .update({ status: 'disponivel' })
    .eq('id_imovel', idImovel)
    .eq('status', 'alugado')

  if (error) throw error
}

export async function criarLocacao({
  id_imovel,
  user_id,
  data_inicio,
  data_fim,
  valor_mensal,
  status,
}) {
  const imovelId = Number(id_imovel)

  const { data, error } = await supabase
    .from('locacoes')
    .insert({
      id_imovel: imovelId,
      user_id,
      data_inicio,
      data_fim: data_fim || null,
      valor_mensal: Number(valor_mensal),
      status,
    })
    .select()
    .single()

  if (error) throw error

  // Mantém coerência: se a locação nasceu 'ativa', o imóvel passa para 'alugado'.
  if (status === 'ativa') {
    const { error: erroImovel } = await supabase
      .from('imoveis')
      .update({ status: 'alugado' })
      .eq('id_imovel', imovelId)

    if (erroImovel) throw erroImovel
  }

  return data
}

export async function atualizarLocacao(id, dados, locacaoAnterior) {
  const novoImovelId = Number(dados.id_imovel)

  const { data, error } = await supabase
    .from('locacoes')
    .update({
      id_imovel: novoImovelId,
      user_id: dados.user_id,
      data_inicio: dados.data_inicio,
      data_fim: dados.data_fim || null,
      valor_mensal: Number(dados.valor_mensal),
      status: dados.status,
    })
    .eq('id_locacao', id)
    .select()
    .single()

  if (error) throw error

  const imovelAnteriorId = locacaoAnterior?.id_imovel
  const estavaAtiva = locacaoAnterior?.status === 'ativa'
  const agoraAtiva = dados.status === 'ativa'

  if (agoraAtiva) {
    const { error: erroImovel } = await supabase
      .from('imoveis')
      .update({ status: 'alugado' })
      .eq('id_imovel', novoImovelId)

    if (erroImovel) throw erroImovel

    // Se trocou de imóvel mantendo a locação ativa, libera o imóvel anterior caso estivesse alugado
    if (imovelAnteriorId && imovelAnteriorId !== novoImovelId) {
      await liberarImovelSeAlugado(imovelAnteriorId)
    }
  } else if (estavaAtiva && imovelAnteriorId) {
    // Se encerrou ou cancelou uma locação ativa, devolve o imóvel para 'disponivel' se estava 'alugado'
    await liberarImovelSeAlugado(imovelAnteriorId)
  }

  return data
}

export async function excluirLocacao(id, locacao) {
  const { error } = await supabase
    .from('locacoes')
    .delete()
    .eq('id_locacao', id)

  if (error) throw error

  if (locacao?.status === 'ativa' && locacao?.id_imovel) {
    await liberarImovelSeAlugado(locacao.id_imovel)
  }
}
