import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { ErroApi } from '../api/tipos'
import { dataIso, somarDias } from '../utils/datas'

const VAZIO = {
  origem: '',
  destino: '',
  pesoKg: '',
  transportadora: '',
  previsaoEntrega: dataIso(somarDias(new Date(), 3)),
}

export function NovaCarga() {
  const navigate = useNavigate()
  const [form, setForm] = useState(VAZIO)
  const [erro, setErro] = useState<string | null>(null)
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({})
  const [salvando, setSalvando] = useState(false)

  function alterar(campo: keyof typeof VAZIO, valor: string) {
    setForm({ ...form, [campo]: valor })
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setErrosCampos({})
    setSalvando(true)
    try {
      const criada = await api.cadastrarCarga({ ...form, pesoKg: Number(form.pesoKg.replace(',', '.')) })
      navigate(`/cargas/${criada.codigo}`)
    } catch (err) {
      setErro((err as Error).message)
      if (err instanceof ErroApi && err.campos) setErrosCampos(err.campos)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <>
      <div className="titulo-pagina">
        <h1>Nova carga</h1>
      </div>

      <form className="cartao formulario" onSubmit={enviar}>
        <div className="linha">
          <Campo rotulo="Origem" erro={errosCampos.origem}>
            <input value={form.origem} onChange={(e) => alterar('origem', e.target.value)} placeholder="Campinas/SP" required />
          </Campo>
          <Campo rotulo="Destino" erro={errosCampos.destino}>
            <input value={form.destino} onChange={(e) => alterar('destino', e.target.value)} placeholder="Curitiba/PR" required />
          </Campo>
        </div>
        <div className="linha">
          <Campo rotulo="Transportadora" erro={errosCampos.transportadora}>
            <input value={form.transportadora} onChange={(e) => alterar('transportadora', e.target.value)} required />
          </Campo>
          <Campo rotulo="Peso (kg)" erro={errosCampos.pesoKg}>
            <input value={form.pesoKg} onChange={(e) => alterar('pesoKg', e.target.value)} inputMode="decimal" placeholder="850,5" required />
          </Campo>
          <Campo rotulo="Previsão de entrega" erro={errosCampos.previsaoEntrega}>
            <input type="date" value={form.previsaoEntrega} onChange={(e) => alterar('previsaoEntrega', e.target.value)} required />
          </Campo>
        </div>

        {erro && <p className="erro">{erro}</p>}

        <div className="acoes">
          <button type="button" className="botao-secundario" onClick={() => navigate('/cargas')}>Cancelar</button>
          <button className="botao" disabled={salvando}>{salvando ? 'Salvando...' : 'Cadastrar carga'}</button>
        </div>
      </form>
    </>
  )
}

function Campo({ rotulo, erro, children }: { rotulo: string; erro?: string; children: React.ReactNode }) {
  return (
    <label className="campo">
      {rotulo}
      {children}
      {erro && <span className="erro pequeno">{erro}</span>}
    </label>
  )
}
