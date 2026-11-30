import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from '../api'
import type { Sessao } from '../api/tipos'
import { lerSessao, limparSessao, salvarSessao } from './sessao'

interface AuthContextValor {
  sessao: Sessao | null
  entrar: (email: string, senha: string) => Promise<void>
  sair: () => void
}

const AuthContext = createContext<AuthContextValor | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(() => lerSessao())

  async function entrar(email: string, senha: string) {
    const nova = await api.login(email, senha)
    salvarSessao(nova)
    setSessao(nova)
  }

  function sair() {
    limparSessao()
    setSessao(null)
  }

  return <AuthContext.Provider value={{ sessao, entrar, sair }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa estar dentro do AuthProvider')
  return contexto
}
