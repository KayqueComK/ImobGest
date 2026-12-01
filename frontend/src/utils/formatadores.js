// Funções utilitárias de formatação e tradução de erros do PostgreSQL/Supabase.

const formatadorBRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function formatarMoeda(valor) {
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return 'R$ 0,00'
  return formatadorBRL.format(numero)
}

export function formatarData(valor) {
  if (!valor) return '—'

  // Trata datas no formato YYYY-MM-DD sem deslocamento de fuso horário UTC
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [ano, mes, dia] = valor.split('-')
    return `${dia}/${mes}/${ano}`
  }

  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return '—'
  return data.toLocaleDateString('pt-BR')
}

export function dataHojeIso() {
  const agora = new Date()
  const ano = agora.getFullYear()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

export function traduzirErroBanco(erro) {
  if (!erro) return 'Ocorreu um erro inesperado.'

  const codigo = erro.code || ''
  const mensagem = erro.message || ''

  // 23505 = violação de unicidade (UNIQUE ou índice único parcial)
  if (codigo === '23505') {
    if (mensagem.includes('idx_locacoes_uma_ativa_por_imovel')) {
      return 'Este imóvel já possui uma locação ativa. Encerre ou cancele o contrato atual antes de ativar outro.'
    }
    if (mensagem.includes('tipos_imoveis_nome_key')) {
      return 'Já existe um tipo de imóvel cadastrado com esse nome.'
    }
    return 'Já existe um registro com esses dados únicos.'
  }

  // 23503 = violação de chave estrangeira (ON DELETE RESTRICT / FK inexistente)
  if (codigo === '23503') {
    return 'Não é possível excluir este registro porque existem outros itens vinculados a ele.'
  }

  // 23514 = violação de restrição CHECK
  if (codigo === '23514') {
    if (mensagem.includes('chk_locacoes_datas')) {
      return 'A data de término não pode ser anterior à data de início.'
    }
    if (mensagem.includes('chk_pagamentos_data_pagamento')) {
      return 'Pagamentos com status "Pago" exigem a data de pagamento; nos demais status ela deve ficar em branco.'
    }
    return 'Os valores informados não atendem às regras de validação do banco.'
  }

  // 42501 = bloqueio por Row Level Security (RLS)
  if (codigo === '42501' || mensagem.toLowerCase().includes('row-level security')) {
    return 'Permissão negada pelo banco de dados (RLS) para esta operação.'
  }

  return mensagem || 'Não foi possível concluir a operação no servidor.'
}
