import { useTema } from '../contexts/TemaContext'
import Heatwave from './Heatwave'

// Da borda fria ao centro quente da onda: roxo da marca até o lima.
const CORES = {
  escuro: ['#1B0533', '#4A0C82', '#8116E0', '#B36BF5', '#D0FF00'],
  claro: ['#F6ECFF', '#E3C8FB', '#B983F0', '#E9FF8A', '#D0FF00'],
}

// Fundo animado da tela de login (componente Heatwave, do React Bits).
export default function FundoLogin() {
  const { tema } = useTema()

  return (
    <div aria-hidden="true" className="fixed inset-0">
      <Heatwave
        colors={CORES[tema]}
        source="bottom"
        spacing={1}
        spread={1}
        heat={1}
        speed={1}
        grain={0.12}
        mouseInteraction
        clickWave
      />
    </div>
  )
}
