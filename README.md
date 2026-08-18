# FieldPro — protótipo do dispatch em ondas

Protótipo completo do **dispatch em ondas para vagas urgentes**: vaga publicada com menos de 24h de
antecedência deixa de ser um push simultâneo para todo mundo e vira três ondas progressivas que
param assim que alguém aceita.

Vive separado da entrega do desafio técnico de propósito. O enunciado pede que **apenas** o núcleo
da aceitação de vaga seja entregue em código ("não queremos ver ondas, push, filtros geográficos ou
autenticação em código"), então o sistema inteiro ficou aqui, como protótipo — foi ele que produziu
os números medidos que a entrega cita.

Entrega do desafio: **[jotavtech/fieldprochallenge](https://github.com/jotavtech/fieldprochallenge)**
(endpoint de aceitação + prova de concorrência, `DECISOES.md`, `PERGUNTAS-E-PREMISSAS.md`, `IA.md`).

| | |
|---|---|
| **raiz** | frontend: React 18 + Vite 6 + TypeScript, 4 telas |
| **[`api/`](./api)** | backend: Express + Postgres + Redis/BullMQ — ondas, push com rate limit global, busca geoespacial ([README próprio](./api/README.md)) |

## Rodar de ponta a ponta

Terminal 1 — API (precisa de Docker e Node ≥ 22.18):

```bash
cd api
cp .env.example .env
docker compose up -d
npm install && npm run db:migrate && npm run seed
npm start                     # porta 3000
```

Terminal 2 — front:

```bash
npm install
npm run dev                   # http://localhost:5173
```

O `vite.config.ts` faz proxy de `/api/*` para a porta 3000. Sem a API no ar, as telas sobem vazias.

Para ver o dispatch acontecendo sem clicar em nada: `cd api && npm run seed && ./demo.sh` exercita
publicação, ondas, edição com versionamento, 20 aceites simultâneos e o cap diário em ~20 segundos.

## Telas

| Tela | O que mostra |
|---|---|
| **Vagas perto de mim** (operador) | lista com filtros de raio, data, especialidade e faixa de valor; cada card tem distância, indicador de urgente e botão aceitar |
| **Detalhe da vaga** (operador) | valor, horário, duração, especialidade, status e versão, com o mesmo tratamento de conflito |
| **Painel do local** | publicar (horário local + fuso do local), editar valor e cancelar, com o aviso de que ondas já disparadas não são reenviadas |
| **Acompanhamento do dispatch** | por vaga: qual onda está ativa, com que versão foi agendada, e quantos operadores cada onda notificou/entregou |

O comportamento que a interface existe para mostrar: quando duas pessoas tentam aceitar a mesma
vaga, quem perde recebe `409` e o card **some da lista sem refresh manual**. O backend é a
autoridade; a UI só reage.

## Simplificações deliberadas no front

- **Sem react-router.** São 4 telas e o estado é quase todo do servidor; um switch de string faz o
  mesmo trabalho que uma dependência de roteamento.
- **Sem state manager.** `fetch` + `useState`, mais um hook de polling de ~15 linhas
  (`src/usarPoll.ts`) que recarrega por intervalo e ao voltar o foco para a aba. WebSocket seria
  overkill para o escopo.
- **Sem autenticação.** Operador e local são escolhidos num seletor — autenticação está fora do
  escopo, e o `local_id` que vai no corpo de editar/cancelar viria de um middleware num sistema
  real.
- **CSS escrito à mão** (~150 linhas, tema escuro), sem framework.

Bundle de produção: 156 kB (50 kB gzip).
