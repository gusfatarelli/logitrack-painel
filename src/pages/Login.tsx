import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { modoDemo } from '../api'

export function Login() {
  const { sessao, entrar } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState(modoDemo ? 'operador@logitrack.dev' : '')
  const [senha, setSenha] = useState(modoDemo ? 'logitrack123' : '')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (sessao) return <Navigate to="/" replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      await entrar(email, senha)
      navigate('/')
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="tela-login">
      <form className="cartao login" onSubmit={enviar}>
        <div className="marca marca-grande">
          <span className="marca-icone">LT</span>
          LogiTrack
        </div>
        <p className="texto-suave">Acompanhamento de cargas e entregas</p>

        <label>
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label>
          Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        </label>

        {erro && <p className="erro">{erro}</p>}

        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>

        {modoDemo && (
          <p className="texto-suave pequeno">
            Usuário de teste já preenchido: operador@logitrack.dev / logitrack123
          </p>
        )}
      </form>
    </div>
  )
}
