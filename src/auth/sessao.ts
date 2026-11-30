import type { Sessao } from '../api/tipos'

const CHAVE = 'logitrack.sessao'

export function salvarSessao(sessao: Sessao) {
  localStorage.setItem(CHAVE, JSON.stringify(sessao))
}

export function lerSessao(): Sessao | null {
  try {
    const salva = localStorage.getItem(CHAVE)
    if (!salva) return null
    const sessao = JSON.parse(salva) as Sessao
    if (new Date(sessao.expiraEm) <= new Date()) {
      limparSessao()
      return null
    }
    return sessao
  } catch {
    return null
  }
}

export function lerToken(): string | null {
  return lerSessao()?.token ?? null
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE)
  } catch {
    // navegador sem localStorage (aba anônima bloqueada etc.)
  }
}
