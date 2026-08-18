import { useEffect, useState } from 'react';
import { api } from './api.ts';
import type { Local, Operador } from './api.ts';
import { BuscaVagas } from './telas/BuscaVagas.tsx';
import { DetalheVaga } from './telas/DetalheVaga.tsx';
import { PainelLocal } from './telas/PainelLocal.tsx';
import { AcompanharDispatch } from './telas/AcompanharDispatch.tsx';

// ponytail: sem react-router. Sao 4 telas e o estado e quase todo do servidor —
// um switch de string faz o mesmo trabalho que uma dependencia de roteamento.
type Tela =
  | { nome: 'busca' }
  | { nome: 'detalhe'; vagaId: string }
  | { nome: 'local' }
  | { nome: 'dispatch'; vagaId: string };

export function App() {
  const [operadores, setOperadores] = useState<Operador[]>([]);
  const [locais, setLocais] = useState<Local[]>([]);
  const [operadorId, setOperadorId] = useState('');
  const [tela, setTela] = useState<Tela>({ nome: 'busca' });

  useEffect(() => {
    api.operadores().then((lista) => {
      setOperadores(lista);
      setOperadorId((atual) => atual || lista[0]?.id || '');
    });
    api.locais().then(setLocais);
  }, []);

  const operador = operadores.find((o) => o.id === operadorId);

  return (
    <div className="app">
      <header className="topo">
        <h1>FieldPro</h1>
        <nav>
          <button
            className={tela.nome === 'busca' || tela.nome === 'detalhe' ? 'ativo' : ''}
            onClick={() => setTela({ nome: 'busca' })}
          >
            Sou operador
          </button>
          <button
            className={tela.nome === 'local' || tela.nome === 'dispatch' ? 'ativo' : ''}
            onClick={() => setTela({ nome: 'local' })}
          >
            Sou local
          </button>
        </nav>
        {(tela.nome === 'busca' || tela.nome === 'detalhe') && (
          <label className="linha">
            {/* Autenticacao esta fora do escopo (§3): o usuario e escolhido na mao. */}
            Operador
            <select value={operadorId} onChange={(e) => setOperadorId(e.target.value)}>
              {operadores.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome} — {o.especialidades.join(', ')}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>

      <main>
        {tela.nome === 'busca' && operador && (
          <BuscaVagas operador={operador} aoAbrir={(vagaId) => setTela({ nome: 'detalhe', vagaId })} />
        )}
        {tela.nome === 'detalhe' && operador && (
          <DetalheVaga
            vagaId={tela.vagaId}
            operador={operador}
            aoVoltar={() => setTela({ nome: 'busca' })}
          />
        )}
        {tela.nome === 'local' && locais.length > 0 && (
          <PainelLocal locais={locais} aoAcompanhar={(vagaId) => setTela({ nome: 'dispatch', vagaId })} />
        )}
        {tela.nome === 'dispatch' && (
          <AcompanharDispatch vagaId={tela.vagaId} aoVoltar={() => setTela({ nome: 'local' })} />
        )}
      </main>
    </div>
  );
}
