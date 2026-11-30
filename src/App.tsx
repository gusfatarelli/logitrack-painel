import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { Layout } from './components/Layout'
import { CargaDetalhe } from './pages/CargaDetalhe'
import { Cargas } from './pages/Cargas'
import { Login } from './pages/Login'
import { NovaCarga } from './pages/NovaCarga'
import { VisaoGeral } from './pages/VisaoGeral'

// HashRouter (#/cargas) porque o GitHub Pages não sabe redirecionar
// rotas do React pro index.html; com hash o F5 funciona em qualquer tela
export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<VisaoGeral />} />
            <Route path="/cargas" element={<Cargas />} />
            <Route path="/cargas/nova" element={<NovaCarga />} />
            <Route path="/cargas/:codigo" element={<CargaDetalhe />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
