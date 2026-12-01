import { supabase } from './supabase'
import { dataHojeIso } from '../utils/formatadores'

// Lista pagamentos com dados da locação, imóvel e nome do inquilino.
// Para o usuário comum, o RLS retorna apenas os pagamentos vinculados às suas locações.
export async function listarPagamentos() {
  const { data, error } = await supabase
    .from('pagamentos_alugueis')
    .select(`
      id_pagamento_aluguel,
      id_locacao,
      valor,
      data_vencimento,
      data_pagamento,
      status,
      created_at,
      locacoes (
        id_locacao,
        valor_mensal,
        status,
        imoveis ( id_imovel, endereco ),
        inquilino:perfis!locacoes_user_id_fkey ( nome )
      )
    `)
    .order('data_vencimento', { ascending: false })

  if (error) throw error
  return data
}

export async function criarPagamento({
  id_locacao,
  valor,
  data_vencimento,
  data_pagamento,
  status,
}) {
  const { data, error } = await supabase
    .from('pagamentos_alugueis')
    .insert({
      id_locacao: Number(id_locacao),
      valor: Number(valor),
      data_vencimento,
      data_pagamento: status === 'pago' ? data_pagamento || dataHojeIso() : null,
      status,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function atualizarPagamento(
  id,
  { id_locacao, valor, data_vencimento, data_pagamento, status }
) {
  const { data, error } = await supabase
    .from('pagamentos_alugueis')
    .update({
      id_locacao: Number(id_locacao),
      valor: Number(valor),
      data_vencimento,
      data_pagamento: status === 'pago' ? data_pagamento || dataHojeIso() : null,
      status,
    })
    .eq('id_pagamento_aluguel', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function marcarPagamentoComoPago(id, dataPagamento) {
  const { data, error } = await supabase
    .from('pagamentos_alugueis')
    .update({
      status: 'pago',
      data_pagamento: dataPagamento || dataHojeIso(),
    })
    .eq('id_pagamento_aluguel', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirPagamento(id) {
  const { error } = await supabase
    .from('pagamentos_alugueis')
    .delete()
    .eq('id_pagamento_aluguel', id)

  if (error) throw error
}
