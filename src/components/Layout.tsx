import { NavLink, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { modoDemo } from '../api'

export function Layout() {
  const { sessao, sair } = useAuth()

  // rota protegida: sem login volta pra tela de entrada
  if (!sessao) return <Navigate to="/login" replace />

  return (
    <div className="app">
      <header className="topo">
        <div className="marca">
          <span className="marca-icone">LT</span>
          LogiTrack
        </div>
        <nav>
          <NavLink to="/" end>Visão geral</NavLink>
          <NavLink to="/cargas">Cargas</NavLink>
          <NavLink to="/cargas/nova">Nova carga</NavLink>
        </nav>
        <div className="usuario">
          <span>{sessao.nome}</span>
          <button className="botao-link" onClick={sair}>Sair</button>
        </div>
      </header>

      {modoDemo && (
        <div className="aviso-demo">
          Modo demonstração: os dados ficam só no seu navegador e voltam ao original quando a página é recarregada.
        </div>
      )}

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  )
}
