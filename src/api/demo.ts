import { ErroApi } from './tipos'
import type { Carga, Evento, LogiTrackApi, StatusCarga } from './tipos'
import { calcularKpis, estaAtrasada, podeMudar } from '../dominio/regras'
import { dataIso, somarDias } from '../utils/datas'

/**
 * API de mentira que roda no navegador.
 * Serve pra o painel publicado no GitHub Pages funcionar mesmo sem a API Java no ar.
 * Os dados são os mesmos de DadosDeExemplo.java e somem ao recarregar a página.
 */

interface CargaInterna extends Omit<Carga, 'atrasada'> {
  eventos: Evento[]
}

function horaLocal(data: Date): string {
  const h = String(data.getHours()).padStart(2, '0')
  const m = String(data.getMinutes()).padStart(2, '0')
  return `${dataIso(data)}T${h}:${m}:00`
}

function montarDados(): CargaInterna[] {
  const agora = new Date()
  const dia = (n: number) => dataIso(somarDias(agora, n))
  const momento = (dias: number, horas = 0) => {
    const d = somarDias(agora, dias)
    d.setHours(d.getHours() + horas)
    return horaLocal(d)
  }
  let seq = 0
  const cargas: CargaInterna[] = []

  const nova = (origem: string, destino: string, pesoKg: number, transportadora: string, previsao: string) => {
    seq++
    const carga: CargaInterna = {
      codigo: `LT-${String(seq).padStart(5, '0')}`,
      origem, destino, pesoKg, transportadora,
      status: 'AGUARDANDO_COLETA',
      previsaoEntrega: previsao,
      dataColeta: null,
      dataEntrega: null,
      eventos: [],
    }
    cargas.push(carga)
    return carga
  }

  const mover = (c: CargaInterna, status: StatusCarga, local: string | null, obs: string | null, quando: string) => {
    if (status === 'EM_TRANSITO' && !c.dataColeta) c.dataColeta = quando
    if (status === 'ENTREGUE') c.dataEntrega = quando
    c.status = status
    c.eventos.push({ status, local, observacao: obs, dataHora: quando })
  }

  const entregue = (o: string, d: string, peso: number, t: string, prev: number, coleta: number, entrega: number) => {
    const c = nova(o, d, peso, t, dia(prev))
    mover(c, 'EM_TRANSITO', o, 'Coletada', momento(coleta))
    mover(c, 'SAIU_PARA_ENTREGA', d, null, momento(entrega, -5))
    mover(c, 'ENTREGUE', d, 'Recebido na portaria', momento(entrega))
  }

  entregue('Campinas/SP', 'Curitiba/PR', 820.5, 'Rota Sul Cargas', -20, -24, -21)
  entregue('São Paulo/SP', 'Belo Horizonte/MG', 1340, 'Expresso Ipê', -15, -18, -16)
  entregue('Jundiaí/SP', 'Rio de Janeiro/RJ', 455.8, 'Transportes Vale Verde', -10, -12, -10)
  entregue('Sorocaba/SP', 'Londrina/PR', 2100, 'Rota Sul Cargas', -6, -9, -7)
  entregue('Guarulhos/SP', 'Uberlândia/MG', 760.3, 'Expresso Ipê', -3, -6, -4)
  entregue('São Paulo/SP', 'Porto Alegre/RS', 3050, 'Transportes Vale Verde', -12, -16, -9)
  entregue('Ribeirão Preto/SP', 'Goiânia/GO', 980, 'Expresso Ipê', -8, -11, -5)

  const c1 = nova('Campinas/SP', 'Florianópolis/SC', 1500, 'Rota Sul Cargas', dia(2))
  mover(c1, 'EM_TRANSITO', 'Campinas/SP', 'Coletada no CD', momento(-1))

  const c2 = nova('Santos/SP', 'Salvador/BA', 4200, 'Transportes Vale Verde', dia(-1))
  mover(c2, 'EM_TRANSITO', 'Santos/SP', 'Saiu do porto', momento(-5))
  mover(c2, 'EM_TRANSITO', 'Vitória da Conquista/BA', 'Parada para descanso do motorista', momento(-2))

  const c3 = nova('São José dos Campos/SP', 'Belo Horizonte/MG', 610, 'Expresso Ipê', dia(0))
  mover(c3, 'EM_TRANSITO', 'São José dos Campos/SP', null, momento(-2))
  mover(c3, 'SAIU_PARA_ENTREGA', 'Belo Horizonte/MG', 'Rota da manhã', momento(0, -3))

  nova('Osasco/SP', 'Campo Grande/MS', 890, 'Rota Sul Cargas', dia(5))
  nova('Barueri/SP', 'Recife/PE', 2750, 'Expresso Ipê', dia(9))

  const cancelada = nova('Limeira/SP', 'Cuiabá/MT', 1200, 'Transportes Vale Verde', dia(4))
  mover(cancelada, 'CANCELADA', null, 'Cliente cancelou o pedido', momento(-1))

  return cargas
}

export function criarApiDemo(): LogiTrackApi {
  const cargas = montarDados()
  const esperar = () => new Promise((r) => setTimeout(r, 250)) // simula a rede
  const hoje = () => dataIso(new Date())

  const publica = (c: CargaInterna): Carga => {
    const { eventos, ...dados } = c
    void eventos // o histórico não vai na resposta da carga, igual na API
    return { ...dados, atrasada: estaAtrasada({ ...dados, atrasada: false }, hoje()) }
  }

  const encontrar = (codigo: string) => {
    const carga = cargas.find((c) => c.codigo === codigo.toUpperCase())
    if (!carga) throw new ErroApi(404, `Carga ${codigo} não encontrada`)
    return carga
  }

  return {
    async login(email, senha) {
      await esperar()
      if (email !== 'operador@logitrack.dev' || senha !== 'logitrack123') {
        throw new ErroApi(401, 'E-mail ou senha incorretos')
      }
      const expira = somarDias(new Date(), 1).toISOString()
      return { token: 'demo', nome: 'Operador Demo', expiraEm: expira }
    },

    async listarCargas(filtro) {
      await esperar()
      const termo = (filtro.transportadora ?? '').toLowerCase()
      const filtradas = cargas
        .filter((c) => !filtro.status || c.status === filtro.status)
        .filter((c) => c.transportadora.toLowerCase().includes(termo))
        .sort((a, b) => a.previsaoEntrega.localeCompare(b.previsaoEntrega))
      const tamanho = 10
      const pagina = filtro.pagina ?? 0
      return {
        content: filtradas.slice(pagina * tamanho, (pagina + 1) * tamanho).map(publica),
        page: {
          size: tamanho,
          number: pagina,
          totalElements: filtradas.length,
          totalPages: Math.ceil(filtradas.length / tamanho),
        },
      }
    },

    async buscarCarga(codigo) {
      await esperar()
      return publica(encontrar(codigo))
    },

    async historico(codigo) {
      await esperar()
      return [...encontrar(codigo).eventos]
    },

    async cadastrarCarga(dados) {
      await esperar()
      if (dados.previsaoEntrega < hoje()) {
        throw new ErroApi(422, 'A previsão de entrega não pode ser uma data que já passou')
      }
      const nova: CargaInterna = {
        ...dados,
        codigo: `LT-${String(cargas.length + 1).padStart(5, '0')}`,
        status: 'AGUARDANDO_COLETA',
        dataColeta: null,
        dataEntrega: null,
        eventos: [],
      }
      cargas.push(nova)
      return publica(nova)
    },

    async movimentar(codigo, dados) {
      await esperar()
      const carga = encontrar(codigo)
      if (!podeMudar(carga.status, dados.status)) {
        throw new ErroApi(422, `Não dá pra mudar a carga de ${carga.status} para ${dados.status}`)
      }
      const quando = horaLocal(new Date())
      if (dados.status === 'EM_TRANSITO' && !carga.dataColeta) carga.dataColeta = quando
      if (dados.status === 'ENTREGUE') carga.dataEntrega = quando
      carga.status = dados.status
      const evento: Evento = {
        status: dados.status,
        local: dados.local || null,
        observacao: dados.observacao || null,
        dataHora: quando,
      }
      carga.eventos.push(evento)
      return evento
    },

    async kpis() {
      await esperar()
      const agora = new Date()
      return calcularKpis(cargas.map(publica), hoje(), dataIso(somarDias(agora, -30)), dataIso(somarDias(agora, 30)))
    },
  }
}
