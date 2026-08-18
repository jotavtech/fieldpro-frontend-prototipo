import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, dinheiro, quando } from '../api.ts';
import type { Local, Vaga } from '../api.ts';
import { usarPoll } from '../usarPoll.ts';

const ESPECIALIDADES = ['limpeza', 'garcom', 'seguranca', 'cozinha', 'recepcao'];

export function PainelLocal({
  locais,
  aoAcompanhar,
}: {
  locais: Local[];
  aoAcompanhar: (id: string) => void;
}) {
  const [localId, setLocalId] = useState(locais[0]?.id ?? '');
  const local = locais.find((l) => l.id === localId);
  const [aviso, setAviso] = useState<string | null>(null);

  const { dados: vagas, recarregar } = usarPoll<Vaga[]>(
    () => (localId ? api.vagasDoLocal(localId) : Promise.resolve([])),
    5000,
    localId,
  );

  async function publicar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const elemento = evento.currentTarget; // guardado antes do await: o React zera currentTarget
    const form = new FormData(elemento);
    try {
      const vaga = await api.publicar({
        local_id: localId,
        especialidade: form.get('especialidade'),
        endereco: form.get('endereco'),
        latitude: Number(form.get('latitude')),
        longitude: Number(form.get('longitude')),
        // <input type="datetime-local"> ja entrega horario de parede ("2026-08-18T08:00"),
        // que e exatamente o que a API espera converter com o timezone do local (§7.6).
        data_inicio_local: form.get('data_inicio_local'),
        timezone: local?.timezone,
        duracao_minutos: Number(form.get('duracao_minutos')),
        valor_centavos: Math.round(Number(form.get('valor')) * 100),
      });
      setAviso(
        (vaga as Vaga & { urgente: boolean }).urgente
          ? 'Vaga urgente publicada — dispatch em ondas iniciado.'
          : 'Vaga publicada (com mais de 24h de antecedencia, sem dispatch em ondas).',
      );
      elemento.reset();
    } catch (e) {
      setAviso(String(e));
    } finally {
      recarregar();
    }
  }

  async function editarValor(vaga: Vaga) {
    const novo = prompt(
      'Novo valor em R$.\nAviso: as ondas ja disparadas nao serao reenviadas com o novo valor — ' +
        'so as ondas ainda pendentes passam a usar a versao nova.',
      String(vaga.valor_centavos / 100),
    );
    if (!novo) return;
    try {
      const atualizada = await api.editar(vaga.id, {
        local_id: localId,
        valor_centavos: Math.round(Number(novo) * 100),
      });
      setAviso(`Vaga atualizada para a versao ${atualizada.versao}. Ondas pendentes replanejadas.`);
    } catch (e) {
      setAviso(String(e));
    } finally {
      recarregar();
    }
  }

  async function cancelar(vaga: Vaga) {
    if (!confirm('Cancelar esta vaga? As ondas pendentes serao interrompidas.')) return;
    try {
      await api.cancelar(vaga.id, localId);
      setAviso('Vaga cancelada e removida da busca.');
    } catch (e) {
      setAviso(String(e));
    } finally {
      recarregar();
    }
  }

  return (
    <div>
      <label className="linha">
        Local
        <select value={localId} onChange={(e) => setLocalId(e.target.value)}>
          {locais.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nome} ({l.timezone})
            </option>
          ))}
        </select>
      </label>

      <form className="formulario" onSubmit={publicar}>
        <label>
          Endereco
          <input name="endereco" required defaultValue="Av. Paulista, 1000" />
        </label>
        <label>
          Especialidade
          <select name="especialidade">
            {ESPECIALIDADES.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </label>
        <label>
          Inicio ({local?.timezone})
          <input type="datetime-local" name="data_inicio_local" required />
        </label>
        <label>
          Duracao (min)
          <input type="number" name="duracao_minutos" defaultValue={240} required />
        </label>
        <label>
          Valor (R$)
          <input type="number" name="valor" step="0.01" defaultValue={150} required />
        </label>
        <label>
          Latitude
          <input name="latitude" defaultValue={-23.5614} required />
        </label>
        <label>
          Longitude
          <input name="longitude" defaultValue={-46.6559} required />
        </label>
        <button type="submit">Publicar vaga</button>
      </form>

      {aviso && (
        <p className="aviso" onClick={() => setAviso(null)}>
          {aviso} <span className="dica">(clique para fechar)</span>
        </p>
      )}

      <table>
        <thead>
          <tr>
            <th>inicio</th>
            <th>especialidade</th>
            <th>valor</th>
            <th>status</th>
            <th>versao</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {(vagas ?? []).map((v) => (
            <tr key={v.id}>
              <td>{quando(v.data_inicio)}</td>
              <td>{v.especialidade}</td>
              <td>{dinheiro(v.valor_centavos)}</td>
              <td>
                <span className={`etiqueta ${v.status}`}>{v.status}</span>
              </td>
              <td>{v.versao}</td>
              <td className="acoes">
                <button onClick={() => aoAcompanhar(v.id)}>ondas</button>
                <button disabled={v.status !== 'aberta'} onClick={() => editarValor(v)}>
                  editar
                </button>
                <button disabled={v.status !== 'aberta'} onClick={() => cancelar(v)}>
                  cancelar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
