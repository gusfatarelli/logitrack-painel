import { useCallback, useEffect, useState } from 'react'

/**
 * Pequeno hook pra buscar dados da API com estado de carregando/erro.
 * `deps` funciona igual ao array do useEffect: quando muda, busca de novo.
 */
export function useCarregar<T>(buscar: () => Promise<T>, deps: unknown[]) {
  const [dados, setDados] = useState<T | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const executar = useCallback(buscar, deps)

  const recarregar = useCallback(() => {
    setCarregando(true)
    setErro(null)
    executar()
      .then(setDados)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [executar])

  useEffect(() => {
    recarregar()
  }, [recarregar])

  return { dados, carregando, erro, recarregar }
}
