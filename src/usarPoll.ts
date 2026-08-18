import { useCallback, useEffect, useState } from 'react';

/**
 * §8.1: "polling curto ou refetch on focus e suficiente para o escopo do desafio —
 * websocket e overkill aqui". Isto e o suficiente.
 */
export function usarPoll<T>(carregar: () => Promise<T>, intervaloMs: number, chave: string) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // chave: string que identifica a consulta (filtros serializados, id da vaga...).
  const recarregar = useCallback(() => {
    return carregar()
      .then((d) => {
        setDados(d);
        setErro(null);
      })
      .catch((e: Error) => setErro(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  useEffect(() => {
    recarregar();
    const timer = setInterval(recarregar, intervaloMs);
    window.addEventListener('focus', recarregar);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', recarregar);
    };
  }, [recarregar, intervaloMs]);

  return { dados, erro, recarregar };
}
