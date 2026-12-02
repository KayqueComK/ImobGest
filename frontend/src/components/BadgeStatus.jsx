// Componente reutilizável de selo (pill) semântico.
// Recebe `status` via props e aplica tokens semânticos definidos em src/index.css.

const ESTILOS_STATUS = {
  // Positivos (verde-floresta claro)
  disponivel: {
    rotulo: 'Disponível',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success-text',
  },
  ativa: {
    rotulo: 'Ativa',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success-text',
  },
  pago: {
    rotulo: 'Pago',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success-text',
  },
  ativo: {
    rotulo: 'Ativo',
    classe: 'border-success-border bg-success-bg text-success-text',
    dot: 'bg-success-text',
  },

  // Atenção (âmbar quente)
  alugado: {
    rotulo: 'Alugado',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
    dot: 'bg-warning-text',
  },
  pendente: {
    rotulo: 'Pendente',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
    dot: 'bg-warning-text',
  },
  admin: {
    rotulo: 'Administrador',
    classe: 'border-warning-border bg-warning-bg text-warning-text',
    dot: 'bg-warning-text',
  },

  // Neutros (pedra suave)
  inativo: {
    rotulo: 'Inativo',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral-text',
  },
  inativo_tipo: {
    rotulo: 'Inativo',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral-text',
  },
  encerrada: {
    rotulo: 'Encerrada',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral-text',
  },
  usuario: {
    rotulo: 'Usuário',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral-text',
  },

  // Críticos (vermelho terroso)
  cancelada: {
    rotulo: 'Cancelada',
    classe: 'border-danger-border bg-danger-bg text-danger-text',
    dot: 'bg-danger-text',
  },
  atrasado: {
    rotulo: 'Atrasado',
    classe: 'border-danger-border bg-danger-bg text-danger-text',
    dot: 'bg-danger-text',
  },
}

export default function BadgeStatus({ status }) {
  const config = ESTILOS_STATUS[status] || {
    rotulo: status || '—',
    classe: 'border-neutral-border bg-neutral-bg text-neutral-text',
    dot: 'bg-neutral-text',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] ${config.classe}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dot}`}
      />
      <span>{config.rotulo}</span>
    </span>
  )
}
