import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { StatusCarga } from '../api/tipos'
import { StatusBadge } from '../components/StatusBadge'
import { NOME_STATUS } from '../dominio/regras'
import { useCarregar } from '../hooks/useCarregar'
import { formatarData, formatarPeso } from '../utils/datas'

export function Cargas() {
  const [status, setStatus] = useState<StatusCarga | ''>('')
  const [transportadora, setTransportadora] = useState('')
  const [pagina, setPagina] = useState(0)

  const { dados, carregando, erro } = useCarregar(
    () => api.listarCargas({ status, transportadora, pagina }),
    [status, transportadora, pagina],
  )

  return (
    <>
      <div className="titulo-pagina">
        <h1>Cargas</h1>
        <Link to="/cargas/nova" className="botao">Nova carga</Link>
      </div>

      <div className="filtros">
        <select value={status} onChange={(e) => { setStatus(e.target.value as StatusCarga | ''); setPagina(0) }}>
          <option value="">Todas as situações</option>
          {(Object.keys(NOME_STATUS) as StatusCarga[]).map((s) => (
            <option key={s} value={s}>{NOME_STATUS[s]}</option>
          ))}
        </select>
        <input
          placeholder="Filtrar por transportadora"
          value={transportadora}
          onChange={(e) => { setTransportadora(e.target.value); setPagina(0) }}
        />
      </div>

      {erro && <p className="erro">{erro}</p>}

      <div className="cartao tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Rota</th>
              <th>Transportadora</th>
              <th>Peso</th>
              <th>Previsão</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            {dados?.content.map((carga) => (
              <tr key={carga.codigo}>
                <td><Link to={`/cargas/${carga.codigo}`}>{carga.codigo}</Link></td>
                <td>{carga.origem} → {carga.destino}</td>
                <td>{carga.transportadora}</td>
                <td>{formatarPeso(carga.pesoKg)}</td>
                <td>{formatarData(carga.previsaoEntrega)}</td>
                <td><StatusBadge status={carga.status} atrasada={carga.atrasada} /></td>
              </tr>
            ))}
            {!carregando && dados?.content.length === 0 && (
              <tr><td colSpan={6} className="vazio">Nenhuma carga encontrada com esses filtros.</td></tr>
            )}
          </tbody>
        </table>
        {carregando && <p className="texto-suave">Carregando...</p>}
      </div>

      {dados && dados.page.totalPages > 1 && (
        <div className="paginacao">
          <button className="botao-secundario" disabled={pagina === 0} onClick={() => setPagina(pagina - 1)}>Anterior</button>
          <span>Página {pagina + 1} de {dados.page.totalPages}</span>
          <button className="botao-secundario" disabled={pagina + 1 >= dados.page.totalPages} onClick={() => setPagina(pagina + 1)}>Próxima</button>
        </div>
      )}
    </>
  )
}
