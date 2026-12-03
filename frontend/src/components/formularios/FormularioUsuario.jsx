import { useEffect, useState } from 'react'

// Formulário controlado para o administrador editar nome e perfil de outro usuário.
export default function FormularioUsuario({
  itemEmEdicao = null,
  aoSalvar,
  aoCancelar,
  enviando = false,
  erroExterno = '',
}) {
  const [nome, setNome] = useState('')
  const [perfil, setPerfil] = useState('usuario')
  const [erroLocal, setErroLocal] = useState('')

  useEffect(() => {
    if (itemEmEdicao) {
      setNome(itemEmEdicao.nome || '')
      setPerfil(itemEmEdicao.perfil || 'usuario')
    } else {
      setNome('')
      setPerfil('usuario')
    }
    setErroLocal('')
  }, [itemEmEdicao])

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErroLocal('')

    if (!nome.trim()) {
      setErroLocal('Informe o nome do usuário.')
      return
    }

    await aoSalvar({
      nome: nome.trim(),
      perfil,
    })
  }

  const erroExibido = erroLocal || erroExterno

  return (
    <form
      onSubmit={handleSubmit}
      className="vidro-painel imob-animate-in rounded-2xl p-6"
      noValidate
    >
      <div className="flex items-center justify-between gap-4 border-b border-border/80 pb-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Editar usuário #{itemEmEdicao?.id_perfil}
        </h2>
        <button
          type="button"
          onClick={aoCancelar}
          className="rounded-lg px-2.5 py-1 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          Fechar
        </button>
      </div>

      {erroExibido && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-text"
        >
          {erroExibido}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="usuario-nome"
            className="block text-sm font-medium text-ink"
          >
            Nome de exibição *
          </label>
          <input
            id="usuario-nome"
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome do usuário"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-placeholder"
          />
        </div>

        <div>
          <label
            htmlFor="usuario-perfil"
            className="block text-sm font-medium text-ink"
          >
            Perfil de acesso *
          </label>
          <select
            id="usuario-perfil"
            required
            value={perfil}
            onChange={(e) => setPerfil(e.target.value)}
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink"
          >
            <option value="usuario">Usuário comum</option>
            <option value="admin">Administrador</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-border/80 pt-4">
        <button
          type="button"
          onClick={aoCancelar}
          disabled={enviando}
          className="vidro vidro-botao rounded-full px-4 py-2 text-sm font-semibold"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="vidro vidro-botao vidro-primario rounded-full px-5 py-2 text-sm font-semibold"
        >
          {enviando ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  )
}
