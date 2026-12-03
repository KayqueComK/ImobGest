import { createContext, useContext, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

const TemaContext = createContext(null)
const CHAVE = 'imobgest-tema'
const consultaEscuro = window.matchMedia('(prefers-color-scheme: dark)')

function temaDoSistema() {
  return consultaEscuro.matches ? 'escuro' : 'claro'
}

function lerEscolha() {
  try {
    const salvo = localStorage.getItem(CHAVE)
    return salvo === 'claro' || salvo === 'escuro' ? salvo : null
  } catch {
    return null
  }
}

function salvarEscolha(escolha) {
  try {
    if (escolha) localStorage.setItem(CHAVE, escolha)
    else localStorage.removeItem(CHAVE)
  } catch {
    // Sem armazenamento disponível, a escolha vale só até fechar a página.
  }
}

// Deve repetir a regra do script em index.html, que evita a piscada de cor ao abrir.
function aplicar(tema) {
  document.documentElement.dataset.tema = tema
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', tema === 'escuro' ? '#000000' : '#FEFFFC')
}

// Sem escolha manual, o tema acompanha o navegador/Windows, mesmo com a página aberta.
export function TemaProvider({ children }) {
  const [sistema, setSistema] = useState(temaDoSistema)
  const [escolha, setEscolha] = useState(lerEscolha)
  const tema = escolha ?? sistema

  useEffect(() => {
    aplicar(tema)
  }, [tema])

  useEffect(() => {
    function aoMudarSistema() {
      setSistema(temaDoSistema())
    }
    // Mantém abas abertas com o mesmo tema.
    function aoMudarOutraAba(evento) {
      if (evento.key === CHAVE || evento.key === null) setEscolha(lerEscolha())
    }
    consultaEscuro.addEventListener('change', aoMudarSistema)
    window.addEventListener('storage', aoMudarOutraAba)
    return () => {
      consultaEscuro.removeEventListener('change', aoMudarSistema)
      window.removeEventListener('storage', aoMudarOutraAba)
    }
  }, [])

  function alternarTema() {
    const novo = tema === 'escuro' ? 'claro' : 'escuro'
    // Se voltou ao tema do sistema, apaga a escolha e segue o sistema de novo.
    const novaEscolha = novo === sistema ? null : novo
    salvarEscolha(novaEscolha)

    function trocar() {
      flushSync(() => setEscolha(novaEscolha))
      aplicar(novo)
    }

    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !semMovimento) {
      // Se a transição for interrompida, o tema muda mesmo assim.
      document.startViewTransition(trocar).ready.catch(() => {})
    } else {
      trocar()
    }
  }

  return <TemaContext.Provider value={{ tema, alternarTema }}>{children}</TemaContext.Provider>
}

export function useTema() {
  const contexto = useContext(TemaContext)
  if (!contexto) {
    throw new Error('useTema deve ser utilizado dentro de um TemaProvider.')
  }
  return contexto
}
