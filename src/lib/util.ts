import { addDays, format, parseISO } from "date-fns";
import type { EtapaId, Lead } from "./tipos";

export const ETAPAS: { id: EtapaId; nome: string; ponto: string }[] = [
  { id: "novo", nome: "Novo contato", ponto: "bg-sky-400" },
  { id: "conversando", nome: "Em conversa", ponto: "bg-violet-400" },
  { id: "orcamento", nome: "Orçamento enviado", ponto: "bg-amber-400" },
  { id: "negociacao", nome: "Negociação", ponto: "bg-orange-400" },
  { id: "ganho", nome: "Fechado", ponto: "bg-lime-400" },
  { id: "perdido", nome: "Perdido", ponto: "bg-neutral-500" },
];

export const ORIGENS = ["WhatsApp", "Instagram", "Indicação", "Site", "Google", "Outro"];

export const campo =
  "w-full min-h-[44px] rounded-lg border border-neutral-700 bg-neutral-900 px-3 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-lime-300 focus:outline-none";

export const botaoPrincipal =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-lime-300 px-4 text-sm font-semibold text-neutral-950 hover:bg-lime-200 disabled:opacity-50";

export const botaoSecundario =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-neutral-700 px-4 text-sm font-medium text-neutral-200 hover:bg-neutral-800";

export const ativo = (l: Lead) => l.etapa !== "ganho" && l.etapa !== "perdido";

export const brl = (n?: number) =>
  (n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const hojeISO = () => format(new Date(), "yyyy-MM-dd");

export const somarDias = (n: number) => format(addDays(new Date(), n), "yyyy-MM-dd");

export const dataBR = (iso?: string) => {
  if (!iso) return "";
  try {
    return format(parseISO(iso), "dd/MM/yyyy");
  } catch {
    return iso;
  }
};

export const soDigitos = (t: string) => t.replace(/\D/g, "");

export const formatarTel = (t: string) => {
  const d = soDigitos(t);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return t;
};

export const linkWpp = (tel: string, msg: string) => {
  let d = soDigitos(tel);
  if (d.length <= 11) d = "55" + d;
  return `https://wa.me/${d}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;
};

export const preencher = (texto: string, lead: Lead) =>
  texto.replace(/\{nome\}/gi, lead.nome.trim().split(" ")[0]);

export const nomeEtapa = (id: EtapaId) => ETAPAS.find((e) => e.id === id)?.nome ?? id;
