// Componente reutilizável de selo (pill) semântico.
// Recebe `status` via props e aplica tokens semânticos definidos em src/index.css.

const ESTILOS_STATUS = {
  // Positivos (verde-floresta claro)
  disponivel: {
    rotulo: 'Disponível',
    classe: 'border-success-border bg-success-bg text-success-text',
  },
  ativa: {
    rotulo: 'Ativa',
    classe: 'border-success-border bg-success-bg text-success-text',
  },
  pago: {
    rotulo: 'Pago',
    classe: 'border-success-border bg-success-bg text-success-text',
  },
  ativo: {
    rotulo: 'Ativo',
    classe: 'border-success-border bg-success-bg text-success-text',
  },

  // Atenção (âmbar quente)
  alugado: {
    rotulo: 'Alugado',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
  },
  pendente: {
    rotulo: 'Pendente',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
  },
  admin: {
    rotulo: 'Administrador',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
  },

  // Neutros (pedra suave)
  inativo: {
    rotulo: 'Inativo',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
  },
  inativo_tipo: {
    rotulo: 'Inativo',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
  },
  encerrada: {
    rotulo: 'Encerrada',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
  },
  usuario: {
    rotulo: 'Usuário',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
  },

  // Críticos (vermelho terroso)
  cancelada: {
    rotulo: 'Cancelada',
    classe: 'border-danger-border bg-danger-bg text-danger-text',
  },
  atrasado: {
    rotulo: 'Atrasado',
    classe: 'border-danger-border bg-danger-bg text-danger-text',
  },
}

export default function BadgeStatus({ status }) {
  const config = ESTILOS_STATUS[status] || {
    rotulo: status || '—',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
  }

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.classe}`}
    >
      {config.rotulo}
    </span>
  )
}
