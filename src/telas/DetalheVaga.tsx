import { useState } from 'react';
import { api, dinheiro, ErroApi, quando } from '../api.ts';
import type { Operador, Vaga } from '../api.ts';
import { usarPoll } from '../usarPoll.ts';

export function DetalheVaga({
  vagaId,
  operador,
  aoVoltar,
}: {
  vagaId: string;
  operador: Operador;
  aoVoltar: () => void;
}) {
  const { dados: vaga, erro, recarregar } = usarPoll<Vaga>(() => api.vaga(vagaId), 8000, vagaId);
  const [aviso, setAviso] = useState<string | null>(null);

  async function aceitar() {
    try {
      await api.aceitar(vagaId, operador.id);
      setAviso('Vaga confirmada com voce.');
    } catch (e) {
      setAviso(e instanceof ErroApi ? e.message : String(e));
    } finally {
      recarregar();
    }
  }

  if (erro) return <p className="erro">{erro}</p>;
  if (!vaga) return <p className="dica">carregando...</p>;

  const podeAceitar = vaga.status === 'aberta';

  return (
    <div className="detalhe">
      <button className="voltar" onClick={aoVoltar}>
        ← voltar
      </button>
      <h2>
        {vaga.local_nome} {vaga.urgente && <span className="etiqueta urgente">urgente</span>}
      </h2>
      <p className="endereco">{vaga.endereco}</p>
      <dl className="grande">
        <div>
          <dt>valor</dt>
          <dd>{dinheiro(vaga.valor_centavos)}</dd>
        </div>
        <div>
          <dt>inicio</dt>
          <dd>{quando(vaga.data_inicio)}</dd>
        </div>
        <div>
          <dt>duracao</dt>
          <dd>{vaga.duracao_minutos / 60}h</dd>
        </div>
        <div>
          <dt>especialidade</dt>
          <dd>{vaga.especialidade}</dd>
        </div>
        <div>
          <dt>status</dt>
          <dd>{vaga.status}</dd>
        </div>
        <div>
          <dt>versao</dt>
          <dd>{vaga.versao}</dd>
        </div>
      </dl>
      {aviso && <p className="aviso">{aviso}</p>}
      <button disabled={!podeAceitar} onClick={aceitar}>
        {podeAceitar ? 'Aceitar vaga' : `vaga ${vaga.status}`}
      </button>
    </div>
  );
}
