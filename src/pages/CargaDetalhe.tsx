import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import type { StatusCarga } from '../api/tipos'
import { StatusBadge } from '../components/StatusBadge'
import { NOME_STATUS, PROXIMOS_STATUS } from '../dominio/regras'
import { useCarregar } from '../hooks/useCarregar'
import { formatarData, formatarDataHora, formatarPeso } from '../utils/datas'

export function CargaDetalhe() {
  const { codigo = '' } = useParams()
  const carga = useCarregar(() => api.buscarCarga(codigo), [codigo])
  const eventos = useCarregar(() => api.historico(codigo), [codigo])

  if (carga.carregando && !carga.dados) return <p>Carregando...</p>
  if (carga.erro || !carga.dados) return <p className="erro">{carga.erro}</p>

  const c = carga.dados
  const proximos = PROXIMOS_STATUS[c.status]

  function atualizar() {
    carga.recarregar()
    eventos.recarregar()
  }

  return (
    <>
      <Link to="/cargas" className="voltar">← Voltar para cargas</Link>
      <div className="titulo-pagina">
        <h1>{c.codigo}</h1>
        <StatusBadge status={c.status} atrasada={c.atrasada} />
      </div>

      <div className="detalhe">
        <div className="cartao">
          <h2>Dados da carga</h2>
          <dl className="dados">
            <dt>Origem</dt><dd>{c.origem}</dd>
            <dt>Destino</dt><dd>{c.destino}</dd>
            <dt>Transportadora</dt><dd>{c.transportadora}</dd>
            <dt>Peso</dt><dd>{formatarPeso(c.pesoKg)}</dd>
            <dt>Previsão de entrega</dt><dd>{formatarData(c.previsaoEntrega)}</dd>
            <dt>Coleta</dt><dd>{c.dataColeta ? formatarDataHora(c.dataColeta) : '-'}</dd>
            <dt>Entrega</dt><dd>{c.dataEntrega ? formatarDataHora(c.dataEntrega) : '-'}</dd>
          </dl>

          {proximos.length > 0
            // key = status: quando o status muda o formulário recomeça com as opções novas
            ? <FormMovimentacao key={c.status} codigo={c.codigo} opcoes={proximos} aoSalvar={atualizar} />
            : <p className="texto-suave">Essa carga já foi finalizada e não recebe mais movimentações.</p>}
        </div>

        <div className="cartao">
          <h2>Histórico de rastreio</h2>
          {eventos.dados?.length === 0 && <p className="texto-suave">Ainda não houve movimentação.</p>}
          <ol className="linha-tempo">
            {[...(eventos.dados ?? [])].reverse().map((ev, i) => (
              <li key={i}>
                <strong>{NOME_STATUS[ev.status]}</strong>
                {ev.local && <span> · {ev.local}</span>}
                <div className="texto-suave pequeno">{formatarDataHora(ev.dataHora)}</div>
                {ev.observacao && <div>{ev.observacao}</div>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  )
}

function FormMovimentacao({ codigo, opcoes, aoSalvar }: { codigo: string; opcoes: StatusCarga[]; aoSalvar: () => void }) {
  const [status, setStatus] = useState<StatusCarga>(opcoes[0])
  const [local, setLocal] = useState('')
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setSalvando(true)
    try {
      await api.movimentar(codigo, { status, local, observacao })
      setLocal('')
      setObservacao('')
      aoSalvar()
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form className="form-movimentacao" onSubmit={enviar}>
      <h3>Registrar movimentação</h3>
      <select value={status} onChange={(e) => setStatus(e.target.value as StatusCarga)}>
        {opcoes.map((s) => <option key={s} value={s}>{NOME_STATUS[s]}</option>)}
      </select>
      <input placeholder="Local (ex: Registro/SP)" value={local} onChange={(e) => setLocal(e.target.value)} maxLength={100} />
      <input placeholder="Observação" value={observacao} onChange={(e) => setObservacao(e.target.value)} maxLength={255} />
      {erro && <p className="erro">{erro}</p>}
      <button className="botao" disabled={salvando}>{salvando ? 'Salvando...' : 'Registrar'}</button>
    </form>
  )
}
