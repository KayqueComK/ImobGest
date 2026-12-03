import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)
const MAXIMO_VISIVEL = 4
const DURACAO_MS = { sucesso: 5000, info: 5000, erro: 8000 }
const TEMPO_SAIDA_MS = 200

const ICONES = {
  sucesso: <path d="m6 12.5 4 4 8-9" />,
  info: (
    <>
      <path d="M12 11v6" />
      <path d="M12 7.5h.01" />
    </>
  ),
  erro: (
    <>
      <path d="M12 6.5v7" />
      <path d="M12 17h.01" />
    </>
  ),
}

const COR_ICONE = {
  sucesso: 'text-success',
  info: 'text-warning',
  erro: 'text-danger',
}

// Lente usada pelo Liquid Glass para distorcer levemente o que está atrás do toast.
function LenteLiquida() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter id="lente-liquida" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="1" seed="4" result="onda" />
        <feGaussianBlur in="onda" stdDeviation="3" result="ondaSuave" />
        <feDisplacementMap in="SourceGraphic" in2="ondaSuave" scale="60" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

function Toast({ toast, aoFechar, aoRemover }) {
  const { id, tipo, titulo, descricao, saindo } = toast
  const [pausado, setPausado] = useState(false)

  useEffect(() => {
    if (pausado || saindo) return undefined
    const timer = setTimeout(() => aoFechar(id), DURACAO_MS[tipo])
    return () => clearTimeout(timer)
  }, [id, tipo, pausado, saindo, aoFechar])

  useEffect(() => {
    if (!saindo) return undefined
    const timer = setTimeout(() => aoRemover(id), TEMPO_SAIDA_MS)
    return () => clearTimeout(timer)
  }, [id, saindo, aoRemover])

  return (
    <li
      role={tipo === 'erro' ? 'alert' : 'status'}
      data-saindo={Boolean(saindo)}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      className={`vidro toast pointer-events-auto flex items-start gap-3 rounded-2xl p-3.5 text-ink`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`mt-px h-5 w-5 shrink-0 ${COR_ICONE[tipo]}`}
      >
        {ICONES[tipo]}
      </svg>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{titulo}</p>
        {descricao && <p className="mt-0.5 text-sm leading-snug break-words">{descricao}</p>}
      </div>
      <button
        type="button"
        onClick={() => aoFechar(id)}
        aria-label="Fechar notificação"
        className="-m-1 shrink-0 rounded-full p-2 text-ink-muted transition-colors hover:bg-ink/10 hover:text-ink"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4">
          <path d="M6 6l12 12" />
          <path d="M18 6 6 18" />
        </svg>
      </button>
    </li>
  )
}

// Notificações rápidas disponíveis em toda a aplicação: toast.sucesso / toast.info / toast.erro.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const proximoId = useRef(1)

  useEffect(() => {
    const ehChromium = /Chrome\//.test(navigator.userAgent)
    document.documentElement.classList.toggle('refrata', ehChromium)
  }, [])

  const fechar = useCallback((id) => {
    setToasts((lista) => lista.map((t) => (t.id === id ? { ...t, saindo: true } : t)))
  }, [])

  const remover = useCallback((id) => {
    setToasts((lista) => lista.filter((t) => t.id !== id))
  }, [])

  const toast = useMemo(() => {
    function mostrar(tipo, titulo, descricao) {
      const novo = { id: proximoId.current++, tipo, titulo, descricao }
      setToasts((lista) => [...lista, novo].slice(-MAXIMO_VISIVEL))
    }
    return {
      sucesso: (titulo, descricao) => mostrar('sucesso', titulo, descricao),
      info: (titulo, descricao) => mostrar('info', titulo, descricao),
      erro: (titulo, descricao) => mostrar('erro', titulo, descricao),
    }
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <LenteLiquida />
      <section aria-label="Notificações" className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] sm:left-auto sm:w-96">
        <ul aria-live="polite" className="space-y-2.5">
          {toasts.map((t) => (
            <Toast key={t.id} toast={t} aoFechar={fechar} aoRemover={remover} />
          ))}
        </ul>
      </section>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const contexto = useContext(ToastContext)
  if (!contexto) {
    throw new Error('useToast deve ser utilizado dentro de um ToastProvider.')
  }
  return contexto
}
