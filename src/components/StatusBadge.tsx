import type { StatusCarga } from '../api/tipos'
import { NOME_STATUS } from '../dominio/regras'

export function StatusBadge({ status, atrasada }: { status: StatusCarga; atrasada?: boolean }) {
  return (
    <span className="badges">
      <span className={`badge badge-${status.toLowerCase()}`}>{NOME_STATUS[status]}</span>
      {atrasada && <span className="badge badge-atraso">Atrasada</span>}
    </span>
  )
}
