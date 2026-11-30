import { ErroApi } from './tipos'
import type { Carga, Evento, FiltroCargas, Kpis, LogiTrackApi, Movimentacao, NovaCarga, Pagina, Sessao } from './tipos'
import { lerToken, limparSessao } from '../auth/sessao'

export function criarApiHttp(baseUrl: string): LogiTrackApi {
  async function requisicao<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
    const token = lerToken()
    const resposta = await fetch(baseUrl + caminho, {
      ...opcoes,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opcoes.headers,
      },
    })

    if (resposta.status === 401 && token) {
      // token venceu: limpa a sessão e manda pro login
      limparSessao()
      window.location.hash = '#/login'
      throw new ErroApi(401, 'Sua sessão expirou, faça login de novo')
    }

    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => null)
      throw new ErroApi(resposta.status, corpo?.mensagem ?? 'Erro ao falar com a API', corpo?.campos)
    }

    return resposta.json() as Promise<T>
  }

  return {
    login: (email, senha) =>
      requisicao<Sessao>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),

    listarCargas: (filtro: FiltroCargas) => {
      const params = new URLSearchParams({ page: String(filtro.pagina ?? 0), size: '10' })
      if (filtro.status) params.set('status', filtro.status)
      if (filtro.transportadora) params.set('transportadora', filtro.transportadora)
      return requisicao<Pagina<Carga>>(`/api/cargas?${params}`)
    },

    buscarCarga: (codigo) => requisicao<Carga>(`/api/cargas/${codigo}`),

    historico: (codigo) => requisicao<Evento[]>(`/api/cargas/${codigo}/eventos`),

    cadastrarCarga: (dados: NovaCarga) =>
      requisicao<Carga>('/api/cargas', { method: 'POST', body: JSON.stringify(dados) }),

    movimentar: (codigo, dados: Movimentacao) =>
      requisicao<Evento>(`/api/cargas/${codigo}/status`, { method: 'PATCH', body: JSON.stringify(dados) }),

    kpis: () => requisicao<Kpis>('/api/kpis'),
  }
}
