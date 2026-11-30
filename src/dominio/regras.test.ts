import { describe, expect, it } from 'vitest'
import type { Carga } from '../api/tipos'
import { calcularKpis, estaAtrasada, podeMudar } from './regras'

function carga(dados: Partial<Carga>): Carga {
  return {
    codigo: 'LT-00001',
    origem: 'A',
    destino: 'B',
    pesoKg: 100,
    transportadora: 'Rota Sul',
    status: 'AGUARDANDO_COLETA',
    previsaoEntrega: '2026-03-10',
    dataColeta: null,
    dataEntrega: null,
    atrasada: false,
    ...dados,
  }
}

describe('transições de status', () => {
  it('não deixa pular etapa', () => {
    expect(podeMudar('AGUARDANDO_COLETA', 'ENTREGUE')).toBe(false)
    expect(podeMudar('SAIU_PARA_ENTREGA', 'ENTREGUE')).toBe(true)
  })

  it('carga entregue não muda mais', () => {
    expect(podeMudar('ENTREGUE', 'EM_TRANSITO')).toBe(false)
  })
})

describe('atraso', () => {
  it('em aberto depois da previsão está atrasada', () => {
    expect(estaAtrasada(carga({ status: 'EM_TRANSITO' }), '2026-03-11')).toBe(true)
    expect(estaAtrasada(carga({ status: 'EM_TRANSITO' }), '2026-03-10')).toBe(false)
  })

  it('cancelada nunca conta como atrasada', () => {
    expect(estaAtrasada(carga({ status: 'CANCELADA' }), '2026-04-01')).toBe(false)
  })
})

describe('calcularKpis', () => {
  it('calcula taxa no prazo e tempo médio igual à API', () => {
    const cargas = [
      carga({ status: 'ENTREGUE', transportadora: 'Rota Sul', previsaoEntrega: '2026-03-10', dataColeta: '2026-03-08T10:00:00', dataEntrega: '2026-03-09T10:00:00' }),
      carga({ status: 'ENTREGUE', transportadora: 'Rota Sul', previsaoEntrega: '2026-03-12', dataColeta: '2026-03-09T10:00:00', dataEntrega: '2026-03-11T10:00:00' }),
      carga({ status: 'ENTREGUE', transportadora: 'Expresso Ipê', previsaoEntrega: '2026-03-05', dataColeta: '2026-03-04T10:00:00', dataEntrega: '2026-03-07T10:00:00' }),
      carga({ status: 'AGUARDANDO_COLETA', transportadora: 'Expresso Ipê', previsaoEntrega: '2026-03-14' }),
    ]

    const kpi = calcularKpis(cargas, '2026-03-15', '2026-02-01', '2026-04-01')

    expect(kpi.totalCargas).toBe(4)
    expect(kpi.taxaEntregaNoPrazo).toBe(66.7)
    expect(kpi.atrasadasEmAberto).toBe(1)
    expect(kpi.tempoMedioTransitoHoras).toBe(48)
    expect(kpi.porTransportadora[0].transportadora).toBe('Rota Sul')
  })
})
