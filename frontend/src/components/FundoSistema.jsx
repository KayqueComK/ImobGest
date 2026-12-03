import { useTema } from '../contexts/TemaContext'
import Particles from './Particles'

// No claro, só tons de roxo: branco e lima sumiriam sobre o fundo.
const CORES = {
  escuro: ['#FEFFFC', '#B36BF5', '#D0FF00'],
  claro: ['#8116E0', '#B36BF5', '#9A4DE8'],
}

// Fundo animado da área logada (componente Particles, do React Bits).
export default function FundoSistema() {
  const { tema } = useTema()

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <Particles
        particleColors={CORES[tema]}
        particleCount={200}
        particleSpread={10}
        speed={0.1}
        particleBaseSize={100}
        glow={0.5}
        twinkle={0.3}
        moveParticlesOnHover
        hoverEffect="parallax"
      />
    </div>
  )
}
