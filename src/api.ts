export type Operador = {
  id: string;
  nome: string;
  especialidades: string[];
  latitude: number;
  longitude: number;
};
export type Local = { id: string; nome: string; timezone: string };
export type VagaBusca = {
  id: string;
  local_nome: string;
  especialidade: string;
  endereco: string;
  data_inicio: number;
  duracao_minutos: number;
  valor_centavos: number;
  distancia_km: number;
  urgente: boolean;
};
export type Vaga = {
  id: string;
  status: string;
  especialidade: string;
  endereco: string;
  data_inicio: string;
  duracao_minutos: number;
  valor_centavos: number;
  versao: number;
  operador_id: string | null;
  local_nome?: string;
  urgente?: boolean;
};
export type Onda = {
  numero_onda: number;
  status: string;
  disparar_em: string;
  disparada_em: string | null;
  versao_vaga_no_agendamento: number;
  notificados: string;
  entregues: string;
  falhas: string;
};

export class ErroApi extends Error {
  status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

async function pedir<T>(caminho: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`/api${caminho}`, {
    ...init,
    headers: init?.body ? { 'content-type': 'application/json' } : undefined,
  });
  if (!r.ok) {
    const corpo = await r.json().catch(() => ({}));
    throw new ErroApi(r.status, corpo.erro ?? r.statusText);
  }
  return r.json();
}

export const api = {
  operadores: () => pedir<Operador[]>('/operadores'),
  locais: () => pedir<Local[]>('/locais'),
  buscar: (params: Record<string, string>) =>
    pedir<VagaBusca[]>(`/vagas/perto-de-mim?${new URLSearchParams(params)}`),
  vaga: (id: string) => pedir<Vaga>(`/vagas/${id}`),
  vagasDoLocal: (id: string) => pedir<Vaga[]>(`/locais/${id}/vagas`),
  dispatch: (id: string) => pedir<Onda[]>(`/vagas/${id}/dispatch`),
  aceitar: (id: string, operador_id: string) =>
    pedir<Vaga>(`/vagas/${id}/aceitar`, { method: 'POST', body: JSON.stringify({ operador_id }) }),
  publicar: (dados: unknown) => pedir<Vaga>('/vagas', { method: 'POST', body: JSON.stringify(dados) }),
  editar: (id: string, dados: unknown) =>
    pedir<Vaga>(`/vagas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
  // local_id vai no corpo porque nao ha login de verdade (§3): e ele que o backend usa
  // para garantir que um local so edita/cancela as proprias vagas.
  cancelar: (id: string, local_id: string) =>
    pedir<Vaga>(`/vagas/${id}/cancelar`, { method: 'POST', body: JSON.stringify({ local_id }) }),
};

export const dinheiro = (centavos: number) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const quando = (data: string | number) =>
  new Date(data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
