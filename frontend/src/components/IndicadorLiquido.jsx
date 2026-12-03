import { useLayoutEffect, useRef, useState } from 'react'

// Gota de vidro que desliza até a opção ativa do container pai (position: relative).
// `seletor` localiza a opção ativa e `chave` muda sempre que a seleção muda.
export default function IndicadorLiquido({ seletor, chave, className = '' }) {
  const ref = useRef(null)
  const anterior = useRef(null)
  const [estado, setEstado] = useState(null)

  useLayoutEffect(() => {
    const container = ref.current?.parentElement
    if (!container) return undefined

    function medir(animar) {
      const ativo = container.querySelector(seletor)
      if (!ativo) {
        anterior.current = null
        setEstado(null)
        return
      }
      const { offsetTop: topo, offsetLeft: esq, offsetWidth: larg, offsetHeight: alt } = ativo
      const antes = anterior.current
      const frente = antes ? topo > antes.topo || (topo === antes.topo && esq > antes.esq) : true
      anterior.current = { topo, esq }
      setEstado({
        // Na primeira medição a gota já nasce no lugar, sem deslizar.
        animar: animar && Boolean(antes),
        sentido: frente ? 'frente' : 'tras',
        posicao: {
          top: topo,
          left: esq,
          right: container.clientWidth - esq - larg,
          bottom: container.clientHeight - topo - alt,
        },
      })
    }

    medir(true)

    // O observador avisa uma vez ao iniciar; essa chamada não pode cortar a animação.
    let primeiroAviso = true
    const observador = new ResizeObserver(() => {
      if (primeiroAviso) {
        primeiroAviso = false
        return
      }
      medir(false)
    })
    observador.observe(container)
    return () => observador.disconnect()
  }, [seletor, chave])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      hidden={!estado}
      data-animar={estado?.animar ?? false}
      data-sentido={estado?.sentido}
      style={estado?.posicao}
      className={`vidro gota ${className}`}
    />
  )
}
