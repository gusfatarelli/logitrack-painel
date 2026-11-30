import { criarApiDemo } from './demo'
import { criarApiHttp } from './http'

const urlApi = import.meta.env.VITE_API_URL as string | undefined

// Sem VITE_API_URL o painel usa os dados de demonstração
export const modoDemo = !urlApi
export const api = urlApi ? criarApiHttp(urlApi.replace(/\/$/, '')) : criarApiDemo()
