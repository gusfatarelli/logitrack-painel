import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'
import type { StatusCarga } from '../api/tipos'
import { NOME_STATUS } from '../dominio/regras'
import { useCarregar } from '../hooks/useCarregar'
import { formatarData } from '../utils/datas'

const CORES_STATUS: Record<StatusCarga, string> = {
  AGUARDANDO_COLETA: '#94a3b8',
  EM_TRANSITO: '#3b82f6',
  SAIU_PARA_ENTREGA: '#f59e0b',
  ENTREGUE: '#16a34a',
  CANCELADA: '#dc2626',
}

export function VisaoGeral() {
  const { dados: kpi, carregando, erro } = useCarregar(() => api.kpis(), [])

  if (carregando) return <p>Carregando indicadores...</p>
  if (erro || !kpi) return <p className="erro">{erro}</p>

  const porStatus = (Object.keys(kpi.cargasPorStatus) as StatusCarga[])
    .map((status) => ({ status, nome: NOME_STATUS[status], quantidade: kpi.cargasPorStatus[status] }))
    .filter((item) => item.quantidade > 0)

  return (
    <>
      <div className="titulo-pagina">
        <h1>Visão geral</h1>
        <span className="texto-suave">
          Cargas com previsão entre {formatarData(kpi.inicio)} e {formatarData(kpi.fim)}
        </span>
      </div>

      <section className="indicadores">
        <Indicador titulo="Entregas no prazo" valor={`${kpi.taxaEntregaNoPrazo.toLocaleString('pt-BR')}%`}
                   detalhe={`${kpi.entreguesNoPrazo} de ${kpi.entregues} entregues`} />
        <Indicador titulo="Atrasadas em aberto" valor={String(kpi.atrasadasEmAberto)}
                   detalhe="passaram da previsão e não foram entregues" destaque={kpi.atrasadasEmAberto > 0} />
        <Indicador titulo="Tempo médio de trânsito"
                   valor={kpi.tempoMedioTransitoHoras === null ? '-' : `${Math.round(kpi.tempoMedioTransitoHoras)} h`}
                   detalhe="da coleta até a entrega" />
        <Indicador titulo="Cargas no período" valor={String(kpi.totalCargas)} detalhe="todas as situações" />
      </section>

      <section className="graficos">
        <div className="cartao">
          <h2>Entregas no prazo por transportadora</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={kpi.porTransportadora} layout="vertical" margin={{ left: 40, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} unit="%" />
              <YAxis type="category" dataKey="transportadora" width={150} />
              <Tooltip formatter={(valor) => [`${valor}%`, 'No prazo']} />
              <Bar dataKey="taxaNoPrazo" fill="#2563eb" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="cartao">
          <h2>Cargas por situação</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={porStatus} dataKey="quantidade" nameKey="nome" innerRadius={60} outerRadius={95} paddingAngle={2}>
                {porStatus.map((item) => (
                  <Cell key={item.status} fill={CORES_STATUS[item.status]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <ul className="legenda">
            {porStatus.map((item) => (
              <li key={item.status}>
                <span className="bolinha" style={{ background: CORES_STATUS[item.status] }} />
                {item.nome}: <strong>{item.quantidade}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function Indicador({ titulo, valor, detalhe, destaque }: { titulo: string; valor: string; detalhe: string; destaque?: boolean }) {
  return (
    <div className={`cartao indicador ${destaque ? 'indicador-alerta' : ''}`}>
      <span className="indicador-titulo">{titulo}</span>
      <strong className="indicador-valor">{valor}</strong>
      <span className="texto-suave pequeno">{detalhe}</span>
    </div>
  )
}
