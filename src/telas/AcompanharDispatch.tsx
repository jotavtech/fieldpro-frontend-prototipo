// §8.4 (stretch do PRD): da pra ver o RF1 e o RF5 acontecendo — qual onda esta ativa,
// quantos operadores cada uma alcancou e com que versao da vaga ela foi agendada.
import { api, quando } from '../api.ts';
import type { Onda, Vaga } from '../api.ts';
import { usarPoll } from '../usarPoll.ts';

export function AcompanharDispatch({ vagaId, aoVoltar }: { vagaId: string; aoVoltar: () => void }) {
  const { dados: ondas } = usarPoll<Onda[]>(() => api.dispatch(vagaId), 3000, vagaId);
  const { dados: vaga } = usarPoll<Vaga>(() => api.vaga(vagaId), 3000, vagaId);

  return (
    <div>
      <button className="voltar" onClick={aoVoltar}>
        ← voltar
      </button>
      <h2>
        Dispatch da vaga{' '}
        {vaga && (
          <>
            <span className={`etiqueta ${vaga.status}`}>{vaga.status}</span>{' '}
            <span className="dica">versao {vaga.versao}</span>
          </>
        )}
      </h2>
      {ondas?.length === 0 && (
        <p className="dica">
          Sem ondas: a vaga foi publicada com mais de 24h de antecedencia, entao nao entra no
          dispatch em ondas.
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th>onda</th>
            <th>quem recebe</th>
            <th>status</th>
            <th>versao agendada</th>
            <th>disparar em</th>
            <th>notificados</th>
            <th>entregues</th>
            <th>falhas</th>
          </tr>
        </thead>
        <tbody>
          {(ondas ?? []).map((o) => (
            <tr key={o.numero_onda}>
              <td>{o.numero_onda}</td>
              <td className="dica">
                {o.numero_onda === 1
                  ? 'favoritos do local'
                  : o.numero_onda === 2
                    ? 'ja trabalharam aqui (12 meses)'
                    : 'elegiveis no raio'}
              </td>
              <td>
                <span className={`etiqueta ${o.status}`}>{o.status}</span>
              </td>
              <td>{o.versao_vaga_no_agendamento}</td>
              <td>{quando(o.disparada_em ?? o.disparar_em)}</td>
              <td>{o.notificados}</td>
              <td>{o.entregues}</td>
              <td>{o.falhas}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="dica">atualiza a cada 3s</p>
    </div>
  );
}
