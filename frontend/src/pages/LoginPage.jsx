import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import FundoLogin from '../components/FundoLogin'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

function traduzirErroLogin(erro) {
  const mensagem = erro?.message || ''
  if (mensagem.includes('Invalid login credentials')) {
    return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.'
  }
  if (mensagem.includes('Email not confirmed')) {
    return 'Seu e-mail ainda não foi confirmado. Desative "Confirm email" em Authentication > Providers > Email no Supabase.'
  }
  return mensagem || 'Não foi possível entrar no momento. Tente novamente.'
}

// Página de autenticação usando formulário controlado (useState + onChange + onSubmit).
export default function LoginPage() {
  const { entrar } = useAuth()
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')

    if (!email.trim() || !password) {
      setErro('Informe seu e-mail e sua senha para entrar.')
      return
    }

    setEnviando(true)
    try {
      await entrar({ email, password })
      toast.sucesso('Login efetuado', 'Que bom ter você de volta ao ImobGest.')
      // Após entrar, o AuthContext atualiza sessão + perfil e a RotaPublica redireciona automaticamente.
    } catch (err) {
      setErro(traduzirErroLogin(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout
      fundo={<FundoLogin />}
      titulo="Entrar no ImobGest"
      subtitulo="Acesse com sua conta para acompanhar imóveis, locações e pagamentos."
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

        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-ink"
          >
            E-mail
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-placeholder"
          />
        </div>

        <div>
          <label
            htmlFor="login-senha"
            className="block text-sm font-medium text-ink"
          >
            Senha
          </label>
          <input
            id="login-senha"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha"
            className="imob-input mt-1.5 block w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-placeholder"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="vidro vidro-botao vidro-primario mt-2 flex w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Ainda não tem conta?{' '}
        <Link
          to="/cadastro"
          className="font-semibold text-accent hover:underline"
        >
          Criar conta gratuita
        </Link>
      </p>
    </AuthLayout>
  )
}
