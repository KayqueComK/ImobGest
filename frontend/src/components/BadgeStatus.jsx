// Componente reutilizável de selo (pill) semântico.
// Recebe `status` via props e aplica tokens semânticos definidos em src/index.css.

const ESTILOS_STATUS = {
  // Positivos (verde-floresta claro)
  disponivel: {
    rotulo: 'Disponível',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success',
  },
  ativa: {
    rotulo: 'Ativa',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success',
  },
  pago: {
    rotulo: 'Pago',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success',
  },
  ativo: {
    rotulo: 'Ativo',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success',
  },

  // Atenção (âmbar quente)
  alugado: {
    rotulo: 'Alugado',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
    dot: 'bg-warning',
  },
  pendente: {
    rotulo: 'Pendente',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
    dot: 'bg-warning',
  },
  admin: {
    rotulo: 'Administrador',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
    dot: 'bg-warning',
  },

  // Neutros (pedra suave)
  inativo: {
    rotulo: 'Inativo',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral',
  },
  inativo_tipo: {
    rotulo: 'Inativo',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral',
  },
  encerrada: {
    rotulo: 'Encerrada',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral',
  },
  usuario: {
    rotulo: 'Usuário',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral',
  },

  // Críticos (vermelho terroso)
  cancelada: {
    rotulo: 'Cancelada',
    classe: 'border-danger-border bg-danger-bg text-danger-text',
    dot: 'bg-danger',
  },
  atrasado: {
    rotulo: 'Atrasado',
    classe: 'border-danger-border bg-danger-bg text-danger-text',
    dot: 'bg-danger',
  },
}

export default function BadgeStatus({ status }) {
  const config = ESTILOS_STATUS[status] || {
    rotulo: status || '—',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.classe}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dot}`}
      />
      <span>{config.rotulo}</span>
    </span>
  )
}
