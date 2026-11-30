import type { Carga, Kpis, StatusCarga } from '../api/tipos'

// Mesmas regras de transição da API (StatusCarga.java).
// O painel usa pra mostrar só os botões que fazem sentido.
export const PROXIMOS_STATUS: Record<StatusCarga, StatusCarga[]> = {
  AGUARDANDO_COLETA: ['EM_TRANSITO', 'CANCELADA'],
  EM_TRANSITO: ['EM_TRANSITO', 'SAIU_PARA_ENTREGA', 'CANCELADA'],
  SAIU_PARA_ENTREGA: ['ENTREGUE', 'EM_TRANSITO'],
  ENTREGUE: [],
  CANCELADA: [],
}

export const NOME_STATUS: Record<StatusCarga, string> = {
  AGUARDANDO_COLETA: 'Aguardando coleta',
  EM_TRANSITO: 'Em trânsito',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  ENTREGUE: 'Entregue',
  CANCELADA: 'Cancelada',
}

export function podeMudar(atual: StatusCarga, novo: StatusCarga): boolean {
  return PROXIMOS_STATUS[atual].includes(novo)
}

export function entregueNoPrazo(carga: Carga): boolean {
  return carga.dataEntrega !== null && carga.dataEntrega.slice(0, 10) <= carga.previsaoEntrega
}

export function estaAtrasada(carga: Carga, hoje: string): boolean {
  if (carga.status === 'CANCELADA') return false
  if (carga.status === 'ENTREGUE') return !entregueNoPrazo(carga)
  return hoje > carga.previsaoEntrega
}

function arredondar(valor: number): number {
  return Math.round(valor * 10) / 10
}

/**
 * Versão em TypeScript do KpiService da API, usada no modo demonstração.
 */
export function calcularKpis(cargas: Carga[], hoje: string, inicio: string, fim: string): Kpis {
  const doPeriodo = cargas.filter((c) => c.previsaoEntrega >= inicio && c.previsaoEntrega <= fim)

  const porStatus = {
    AGUARDANDO_COLETA: 0, EM_TRANSITO: 0, SAIU_PARA_ENTREGA: 0, ENTREGUE: 0, CANCELADA: 0,
  } as Record<StatusCarga, number>
  doPeriodo.forEach((c) => porStatus[c.status]++)

  const entregues = doPeriodo.filter((c) => c.status === 'ENTREGUE')
  const noPrazo = entregues.filter(entregueNoPrazo).length

  const atrasadasEmAberto = doPeriodo.filter(
    (c) => c.status !== 'ENTREGUE' && c.status !== 'CANCELADA' && hoje > c.previsaoEntrega,
  ).length

  const horas = entregues
    .filter((c) => c.dataColeta)
    .map((c) => (new Date(c.dataEntrega!).getTime() - new Date(c.dataColeta!).getTime()) / 3_600_000)
  const tempoMedio = horas.length ? arredondar(horas.reduce((a, b) => a + b, 0) / horas.length) : null

  const nomes = [...new Set(doPeriodo.map((c) => c.transportadora))].sort()
  const porTransportadora = nomes
    .map((nome) => {
      const daTransportadora = doPeriodo.filter((c) => c.transportadora === nome)
      const ent = daTransportadora.filter((c) => c.status === 'ENTREGUE')
      return {
        transportadora: nome,
        totalCargas: daTransportadora.length,
        entregues: ent.length,
        taxaNoPrazo: ent.length ? arredondar((ent.filter(entregueNoPrazo).length * 100) / ent.length) : 0,
      }
    })
    .sort((a, b) => b.taxaNoPrazo - a.taxaNoPrazo)

  return {
    inicio,
    fim,
    totalCargas: doPeriodo.length,
    cargasPorStatus: porStatus,
    entregues: entregues.length,
    entreguesNoPrazo: noPrazo,
    taxaEntregaNoPrazo: entregues.length ? arredondar((noPrazo * 100) / entregues.length) : 0,
    atrasadasEmAberto,
    tempoMedioTransitoHoras: tempoMedio,
    porTransportadora,
  }
}
