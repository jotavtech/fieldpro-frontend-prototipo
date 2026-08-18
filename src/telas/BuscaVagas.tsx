import { useState } from 'react';
import { api, dinheiro, ErroApi, quando } from '../api.ts';
import type { Operador, VagaBusca } from '../api.ts';
import { usarPoll } from '../usarPoll.ts';

const ESPECIALIDADES = ['limpeza', 'garcom', 'seguranca', 'cozinha', 'recepcao'];

export function BuscaVagas({
  operador,
  aoAbrir,
}: {
  operador: Operador;
  aoAbrir: (id: string) => void;
}) {
  const [raio, setRaio] = useState('15');
  const [data, setData] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  const [valorMin, setValorMin] = useState('');
  const [valorMax, setValorMax] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocultas, setOcultas] = useState<string[]>([]);

  const filtros: Record<string, string> = {
    latitude: String(operador.latitude),
    longitude: String(operador.longitude),
    raio_km: raio,
    limite: '30',
    ...(data ? { data } : {}),
    ...(especialidade ? { especialidade } : {}),
    ...(valorMin ? { valor_min: String(Number(valorMin) * 100) } : {}),
    ...(valorMax ? { valor_max: String(Number(valorMax) * 100) } : {}),
  };

  const { dados, erro, recarregar } = usarPoll<VagaBusca[]>(
    () => api.buscar(filtros),
    8000,
    JSON.stringify(filtros),
  );

  async function aceitar(vaga: VagaBusca) {
    try {
      await api.aceitar(vaga.id, operador.id);
      setAviso(`Vaga confirmada com voce: ${vaga.local_nome}`);
      setOcultas((o) => [...o, vaga.id]);
    } catch (e) {
      // RF4/RF2: o backend e quem manda. 409 = alguem chegou antes; o card sai da lista
      // sem refresh manual, exatamente como pede o §8.1.
      const msg = e instanceof ErroApi && e.status === 409 ? e.message : String(e);
      setAviso(msg);
      setOcultas((o) => [...o, vaga.id]);
    } finally {
      recarregar();
    }
  }

  const lista = (dados ?? []).filter((v) => !ocultas.includes(v.id));

  return (
    <div>
      <div className="filtros">
        <label>
          Raio (km)
          <input type="number" min="1" max="100" value={raio} onChange={(e) => setRaio(e.target.value)} />
        </label>
        <label>
          Data
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <label>
          Especialidade
          <select value={especialidade} onChange={(e) => setEspecialidade(e.target.value)}>
            <option value="">todas</option>
            {ESPECIALIDADES.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </label>
        <label>
          Valor min (R$)
          <input type="number" value={valorMin} onChange={(e) => setValorMin(e.target.value)} />
        </label>
        <label>
          Valor max (R$)
          <input type="number" value={valorMax} onChange={(e) => setValorMax(e.target.value)} />
        </label>
      </div>

      {aviso && (
        <p className="aviso" onClick={() => setAviso(null)}>
          {aviso} <span className="dica">(clique para fechar)</span>
        </p>
      )}
      {erro && <p className="erro">{erro}</p>}

      <p className="dica">
        {lista.length} vaga(s) — atualiza sozinho a cada 8s e ao voltar para a aba
      </p>

      <div className="cards">
        {lista.map((v) => (
          <article key={v.id} className="card">
            <header>
              <h3 onClick={() => aoAbrir(v.id)}>{v.local_nome}</h3>
              {v.urgente && <span className="etiqueta urgente">urgente</span>}
            </header>
            <p className="endereco">{v.endereco}</p>
            <dl>
              <div>
                <dt>valor</dt>
                <dd>{dinheiro(v.valor_centavos)}</dd>
              </div>
              <div>
                <dt>inicio</dt>
                <dd>{quando(v.data_inicio)}</dd>
              </div>
              <div>
                <dt>duracao</dt>
                <dd>{v.duracao_minutos / 60}h</dd>
              </div>
              <div>
                <dt>distancia</dt>
                <dd>{v.distancia_km.toFixed(1)} km</dd>
              </div>
            </dl>
            <footer>
              <span className="etiqueta">{v.especialidade}</span>
              <button onClick={() => aceitar(v)}>Aceitar</button>
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}
