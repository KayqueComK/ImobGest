import { useTema } from '../contexts/TemaContext'

// Alterna entre modo claro e escuro. O texto diz para qual modo o clique leva.
// Com `compacto`, mostra só o ícone (o texto continua disponível para leitores de tela).
export default function BotaoTema({ compacto = false }) {
  const { tema, alternarTema } = useTema()
  const escuro = tema === 'escuro'
  const texto = escuro ? 'Modo claro' : 'Modo escuro'

  return (
    <button
      type="button"
      onClick={alternarTema}
      title={compacto ? texto : undefined}
      className="vidro vidro-botao mt-3 flex w-full items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 shrink-0"
      >
        {escuro ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        )}
      </svg>
      <span className={compacto ? 'sr-only' : 'whitespace-nowrap'}>{texto}</span>
    </button>
  )
}
