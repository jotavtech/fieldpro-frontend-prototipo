# FieldPro — protótipo de frontend (dispatch em ondas)

Interface do protótipo de **dispatch em ondas para vagas urgentes**. Vive num repositório
separado de propósito: o enunciado do desafio técnico pede que **apenas** o núcleo da aceitação
de vaga seja entregue em código ("não queremos ver ondas, push, filtros geográficos ou
autenticação em código"), então o front saiu da entrega e ficou aqui, como protótipo.

A entrega do desafio está em
[jotavtech/fieldprochallenge](https://github.com/jotavtech/fieldprochallenge).

## Telas

| Tela | O que mostra |
|---|---|
| **Vagas perto de mim** (operador) | lista com filtros de raio, data, especialidade e faixa de valor; cada card tem distância, indicador de urgente e botão aceitar |
| **Detalhe da vaga** (operador) | valor, horário, duração, especialidade, status e versão, com o mesmo tratamento de conflito |
| **Painel do local** | publicar (com horário local + fuso do local), editar valor e cancelar, com o aviso de que ondas já disparadas não são reenviadas |
| **Acompanhamento do dispatch** | por vaga: qual onda está ativa, com que versão foi agendada, e quantos operadores cada onda notificou/entregou |

O ponto que a interface existe para mostrar: quando duas pessoas tentam aceitar a mesma vaga, quem
perde recebe `409` e o card **some da lista sem refresh manual**. O backend é a autoridade; a UI só
reage.

## Rodar

```bash
npm install
npm run dev     # http://localhost:5173
```

**A API não está neste repositório.** O `vite.config.ts` faz proxy de `/api/*` para
`http://localhost:3000`, então é preciso ter a API do protótipo rodando nessa porta. Sem ela as
telas sobem, mas ficam vazias.

## Contrato que a interface espera

| Método | Rota | Uso |
|---|---|---|
| `GET` | `/vagas/perto-de-mim?latitude&longitude&raio_km&data&especialidade&valor_min&valor_max&limite` | lista da tela de busca (retorna `distancia_km` e `urgente`) |
| `GET` | `/vagas/:id` | detalhe |
| `POST` | `/vagas/:id/aceitar` | corpo `{ operador_id }` — `200` ou `409` |
| `POST` | `/vagas` | publicar: `data_inicio_local` (horário de parede) + `timezone` do local |
| `PATCH` | `/vagas/:id` | editar (exige `local_id`) |
| `POST` | `/vagas/:id/cancelar` | cancelar (exige `local_id`) |
| `GET` | `/locais` · `/locais/:id/vagas` · `/operadores?especialidade&limite` | catálogos |
| `GET` | `/vagas/:id/dispatch` | ondas da vaga, para a tela de acompanhamento |

## Simplificações deliberadas

- **Sem react-router.** São 4 telas e o estado é quase todo do servidor; um switch de string faz o
  mesmo trabalho que uma dependência de roteamento.
- **Sem state manager.** `fetch` + `useState`, mais um hook de polling de ~15 linhas
  (`src/usarPoll.ts`) que recarrega por intervalo e ao voltar o foco para a aba. WebSocket seria
  overkill para o escopo.
- **Sem autenticação.** O operador e o local são escolhidos num seletor — autenticação está fora do
  escopo do desafio, e o `local_id` que vai no corpo de editar/cancelar viria de um middleware num
  sistema real.
- **CSS escrito à mão** (~150 linhas, tema escuro), sem framework.

Stack: React 18 + Vite 6 + TypeScript. Bundle de produção: 156 kB (50 kB gzip).
