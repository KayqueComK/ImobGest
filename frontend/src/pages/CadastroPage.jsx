import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../contexts/AuthContext'

function traduzirErroCadastro(erro) {
  const mensagem = erro?.message || ''
  if (mensagem.includes('User already registered')) {
    return 'Este e-mail já está cadastrado. Tente entrar na sua conta.'
  }
  if (mensagem.includes('Password should be at least')) {
    return 'A senha precisa ter pelo menos 6 caracteres.'
  }
  if (mensagem.includes('rate limit')) {
    return 'Limite de envios atingido. Confira se a confirmação de e-mail está desativada no Supabase.'
  }
  return mensagem || 'Não foi possível concluir o cadastro. Tente novamente.'
}

// Página de cadastro público: todo usuário cadastrado nasce como 'usuario'
// via trigger automático no banco de dados (handle_new_user).
export default function CadastroPage() {
  const { cadastrar } = useAuth()

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')

    if (!nome.trim() || !email.trim() || !password) {
      setErro('Preencha nome, e-mail e senha para se cadastrar.')
      return
    }

    if (password.length < 6) {
      setErro('A senha deve ter no mínimo 6 caracteres.')
      return
    }

    if (password !== confirmarSenha) {
      setErro('As duas senhas digitadas não coincidem.')
      return
    }

    setEnviando(true)
    try {
      const resultado = await cadastrar({ nome, email, password })

      // Se a confirmação de e-mail estiver desativada (recomendado em sala),
      // o Supabase já retorna uma sessão ativa e a RotaPublica redireciona para /minha-area.
      if (!resultado?.session) {
        setSucesso(
          'Conta criada! Caso a confirmação de e-mail esteja ativa no projeto, verifique sua caixa de entrada antes de entrar.'
        )
      }
    } catch (err) {
      setErro(traduzirErroCadastro(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout
      titulo="Criar conta"
      subtitulo="Todo novo cadastro inicia automaticamente com o perfil de usuário comum."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {erro && (
          <div
            role="alert"
            className="rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-sm text-danger-text"
          >
            {erro}
          </div>
        )}

        {sucesso && (
          <div
            role="status"
            className="rounded-xl border border-success-border bg-success-bg px-3.5 py-2.5 text-sm text-success-text"
          >
            {sucesso}
          </div>
        )}

        <div>
          <label
            htmlFor="cadastro-nome"
            className="block text-sm font-medium text-ink"
          >
            Nome completo
          </label>
          <input
            id="cadastro-nome"
            type="text"
            autoComplete="name"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Maria Oliveira"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>

        <div>
          <label
            htmlFor="cadastro-email"
            className="block text-sm font-medium text-ink"
          >
            E-mail
          </label>
          <input
            id="cadastro-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="maria@exemplo.com"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>

        <div>
          <label
            htmlFor="cadastro-senha"
            className="block text-sm font-medium text-ink"
          >
            Senha (mínimo 6 caracteres)
          </label>
          <input
            id="cadastro-senha"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Crie uma senha"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>

        <div>
          <label
            htmlFor="cadastro-confirmar-senha"
            className="block text-sm font-medium text-ink"
          >
            Confirmar senha
          </label>
          <input
            id="cadastro-confirmar-senha"
            type="password"
            autoComplete="new-password"
            required
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            placeholder="Repita a senha"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(27,36,32,0.03)] placeholder:text-[#8A9490]"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="mt-2 flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(20,38,32,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? 'Criando conta...' : 'Cadastrar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Já possui uma conta?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Entrar agora
        </Link>
      </p>
    </AuthLayout>
  )
}
