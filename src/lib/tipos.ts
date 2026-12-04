export type Base = { id: string; criado_em: string; atualizado_em: string };

export type EtapaId = "novo" | "conversando" | "orcamento" | "negociacao" | "ganho" | "perdido";

export type Lead = Base & {
  nome: string;
  telefone: string;
  origem: string;
  etapa: EtapaId;
  valor?: number;
  observacoes?: string;
  proximo_followup?: string;
  followups_feitos?: number;
  ultimo_contato?: string;
  exemplo?: boolean;
};

export type Modelo = Base & {
  titulo: string;
  texto: string;
  exemplo?: boolean;
};

export type Config = Base & { chave: string };

export type DadosLead = Omit<Lead, keyof Base>;
