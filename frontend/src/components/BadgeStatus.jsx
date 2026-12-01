// Componente reutilizável de selo (pill) semântico.
// Recebe `status` via props e aplica rótulo e contraste padronizados conforme docs/design.md.

const ESTILOS_STATUS = {
  // Positivos (verde-floresta claro)
  disponivel: {
    rotulo: 'Disponível',
    classe: 'border-[#BFE3D3] bg-[#E7F4EE] text-[#165943]',
  },
  ativa: {
    rotulo: 'Ativa',
    classe: 'border-[#BFE3D3] bg-[#E7F4EE] text-[#165943]',
  },
  pago: {
    rotulo: 'Pago',
    classe: 'border-[#BFE3D3] bg-[#E7F4EE] text-[#165943]',
  },
  ativo: {
    rotulo: 'Ativo',
    classe: 'border-[#BFE3D3] bg-[#E7F4EE] text-[#165943]',
  },

  // Atenção (âmbar quente)
  alugado: {
    rotulo: 'Alugado',
    classe: 'border-[#F5D9A6] bg-[#FEF5E6] text-[#92530E]',
  },
  pendente: {
    rotulo: 'Pendente',
    classe: 'border-[#F5D9A6] bg-[#FEF5E6] text-[#92530E]',
  },
  admin: {
    rotulo: 'Administrador',
    classe: 'border-[#F5D9A6] bg-[#FEF5E6] text-[#92530E]',
  },

  // Neutros (pedra suave)
  inativo: {
    rotulo: 'Inativo',
    classe: 'border-[#DDD7CC] bg-[#EFECE6] text-[#4F5753]',
  },
  inativo_tipo: {
    rotulo: 'Inativo',
    classe: 'border-[#DDD7CC] bg-[#EFECE6] text-[#4F5753]',
  },
  encerrada: {
    rotulo: 'Encerrada',
    classe: 'border-[#DDD7CC] bg-[#EFECE6] text-[#4F5753]',
  },
  usuario: {
    rotulo: 'Usuário',
    classe: 'border-[#DDD7CC] bg-[#EFECE6] text-[#4F5753]',
  },

  // Críticos (vermelho terroso)
  cancelada: {
    rotulo: 'Cancelada',
    classe: 'border-[#F4C4C2] bg-[#FDECEB] text-[#9E2A2B]',
  },
  atrasado: {
    rotulo: 'Atrasado',
    classe: 'border-[#F4C4C2] bg-[#FDECEB] text-[#9E2A2B]',
  },
}

export default function BadgeStatus({ status }) {
  const config = ESTILOS_STATUS[status] || {
    rotulo: status || '—',
    classe: 'border-[#DDD7CC] bg-[#EFECE6] text-[#4F5753]',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.classe}`}
    >
      {config.rotulo}
    </span>
  )
}
