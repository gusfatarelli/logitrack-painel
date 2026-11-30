// Tipos espelhando o que a LogiTrack API devolve

export type StatusCarga =
  | 'AGUARDANDO_COLETA'
  | 'EM_TRANSITO'
  | 'SAIU_PARA_ENTREGA'
  | 'ENTREGUE'
  | 'CANCELADA'

export interface Carga {
  codigo: string
  origem: string
  destino: string
  pesoKg: number
  transportadora: string
  status: StatusCarga
  previsaoEntrega: string // aaaa-mm-dd
  dataColeta: string | null
  dataEntrega: string | null
  atrasada: boolean
}

export interface Evento {
  status: StatusCarga
  local: string | null
  observacao: string | null
  dataHora: string
}

export interface Pagina<T> {
  content: T[]
  page: {
    size: number
    number: number
    totalElements: number
    totalPages: number
  }
}

export interface DesempenhoTransportadora {
  transportadora: string
  totalCargas: number
  entregues: number
  taxaNoPrazo: number
}

export interface Kpis {
  inicio: string
  fim: string
  totalCargas: number
  cargasPorStatus: Record<StatusCarga, number>
  entregues: number
  entreguesNoPrazo: number
  taxaEntregaNoPrazo: number
  atrasadasEmAberto: number
  tempoMedioTransitoHoras: number | null
  porTransportadora: DesempenhoTransportadora[]
}

export interface Sessao {
  token: string
  nome: string
  expiraEm: string
}

export interface NovaCarga {
  origem: string
  destino: string
  pesoKg: number
  transportadora: string
  previsaoEntrega: string
}

export interface Movimentacao {
  status: StatusCarga
  local?: string
  observacao?: string
}

export interface FiltroCargas {
  status?: StatusCarga | ''
  transportadora?: string
  pagina?: number
}

// O que o painel precisa da API. Existem duas implementações:
// a real (http.ts) e a de demonstração (demo.ts), usada quando não há API configurada.
export interface LogiTrackApi {
  login(email: string, senha: string): Promise<Sessao>
  listarCargas(filtro: FiltroCargas): Promise<Pagina<Carga>>
  buscarCarga(codigo: string): Promise<Carga>
  historico(codigo: string): Promise<Evento[]>
  cadastrarCarga(dados: NovaCarga): Promise<Carga>
  movimentar(codigo: string, dados: Movimentacao): Promise<Evento>
  kpis(): Promise<Kpis>
}

export class ErroApi extends Error {
  status: number
  campos?: Record<string, string>

  constructor(status: number, mensagem: string, campos?: Record<string, string>) {
    super(mensagem)
    this.status = status
    this.campos = campos
  }
}
