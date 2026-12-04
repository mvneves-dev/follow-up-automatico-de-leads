import { somarDias } from "./util";
import type { DadosLead, Modelo, Base } from "./tipos";

export const MODELOS_EXEMPLO: Omit<Modelo, keyof Base>[] = [
  {
    titulo: "Primeiro follow-up",
    texto: "Oi {nome}, tudo bem? Passando para saber se você conseguiu ver o orçamento. Posso tirar alguma dúvida?",
    exemplo: true,
  },
  {
    titulo: "Retomar conversa",
    texto: "Oi {nome}! Faz uns dias que não nos falamos. Ainda faz sentido pra você? Se quiser, ajusto a proposta.",
    exemplo: true,
  },
  {
    titulo: "Última tentativa",
    texto: "Oi {nome}, vou encerrar seu atendimento por aqui para não te incomodar. Se precisar depois, é só me chamar.",
    exemplo: true,
  },
];

export const LEADS_EXEMPLO: DadosLead[] = (
  [
    { nome: "Mariana Costa", telefone: "11900000001", origem: "Instagram", etapa: "novo", valor: 1200, observacoes: "Pediu preço pelo direct.", proximo_followup: somarDias(0), followups_feitos: 0 },
    { nome: "Carlos Almeida", telefone: "11900000002", origem: "WhatsApp", etapa: "conversando", valor: 2500, observacoes: "Quer começar mês que vem.", proximo_followup: somarDias(-2), followups_feitos: 1 },
    { nome: "Padaria Bom Pão", telefone: "11900000003", origem: "Indicação", etapa: "orcamento", valor: 4800, observacoes: "Orçamento enviado na segunda.", proximo_followup: somarDias(-1), followups_feitos: 2 },
    { nome: "Juliana Prado", telefone: "11900000004", origem: "Site", etapa: "orcamento", valor: 1900, proximo_followup: somarDias(2), followups_feitos: 1 },
    { nome: "Roberto Nunes", telefone: "11900000005", origem: "Google", etapa: "negociacao", valor: 7300, observacoes: "Pediu desconto à vista.", proximo_followup: somarDias(0), followups_feitos: 3 },
    { nome: "Studio Bela Forma", telefone: "11900000006", origem: "Indicação", etapa: "ganho", valor: 3500, followups_feitos: 2 },
    { nome: "Fernando Dias", telefone: "11900000007", origem: "WhatsApp", etapa: "perdido", valor: 900, observacoes: "Fechou com outro.", followups_feitos: 4 },
  ] satisfies DadosLead[]
).map((l) => ({ ...l, exemplo: true }));
