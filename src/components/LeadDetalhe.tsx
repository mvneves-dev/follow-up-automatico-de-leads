import { useState } from "react";
import { MessageCircle, Pencil, Trash2, CheckCheck } from "lucide-react";
import type { EtapaId, Lead, Modelo } from "../lib/tipos";
import { ETAPAS, botaoPrincipal, botaoSecundario, brl, campo, dataBR, formatarTel, linkWpp, preencher } from "../lib/util";

type Props = {
  lead: Lead;
  modelos: Modelo[];
  onEditar: () => void;
  onMover: (e: EtapaId) => void;
  onRegistrar: (dias: number) => void;
  onApagar: () => void;
};

export default function LeadDetalhe({ lead, modelos, onEditar, onMover, onRegistrar, onApagar }: Props) {
  const [texto, setTexto] = useState(modelos[0] ? preencher(modelos[0].texto, lead) : `Oi ${lead.nome.split(" ")[0]}, tudo bem?`);
  const [dias, setDias] = useState(3);
  const [confirmar, setConfirmar] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-neutral-900 p-3 text-sm">
        <p className="font-medium text-neutral-100">{formatarTel(lead.telefone)} · {lead.origem}</p>
        <p className="mt-1 text-neutral-400">Valor: {brl(lead.valor)}</p>
        <p className="text-neutral-400">
          Follow-ups feitos: {lead.followups_feitos ?? 0}
          {lead.ultimo_contato ? ` · último contato ${dataBR(lead.ultimo_contato)}` : ""}
        </p>
        <p className="text-neutral-400">Próximo follow-up: {lead.proximo_followup ? dataBR(lead.proximo_followup) : "não marcado"}</p>
        {lead.observacoes && <p className="mt-2 text-neutral-300">{lead.observacoes}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-400">Etapa do funil</label>
        <select className={campo} value={lead.etapa} onChange={(e) => onMover(e.target.value as EtapaId)}>
          {ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-neutral-400">Mensagem para o WhatsApp</label>
        {modelos.length > 0 && (
          <select className={campo} defaultValue="" onChange={(e) => {
            const m = modelos.find((x) => x.id === e.target.value);
            if (m) setTexto(preencher(m.texto, lead));
          }}>
            <option value="" disabled>Escolher mensagem pronta</option>
            {modelos.map((m) => <option key={m.id} value={m.id}>{m.titulo}</option>)}
          </select>
        )}
        <textarea className={`${campo} py-2`} rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} />
        <a href={linkWpp(lead.telefone, texto)} target="_blank" rel="noreferrer" className={`${botaoPrincipal} w-full`}>
          <MessageCircle size={18} /> Abrir no WhatsApp
        </a>
        <p className="text-xs text-neutral-500">A conversa abre com o texto pronto. Você aperta enviar.</p>
      </div>

      <div className="flex items-center gap-2">
        <select className={`${campo} flex-1`} value={dias} onChange={(e) => setDias(Number(e.target.value))}>
          {[1, 2, 3, 5, 7, 15].map((d) => <option key={d} value={d}>Voltar em {d} {d === 1 ? "dia" : "dias"}</option>)}
        </select>
        <button onClick={() => onRegistrar(dias)} className={botaoSecundario}>
          <CheckCheck size={18} /> Contato feito
        </button>
      </div>

      <div className="flex gap-2 border-t border-neutral-800 pt-3">
        <button onClick={onEditar} className={`${botaoSecundario} flex-1`}><Pencil size={16} /> Editar</button>
        {confirmar ? (
          <button onClick={onApagar} className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-red-500 px-4 text-sm font-semibold text-white">
            Confirmar exclusão
          </button>
        ) : (
          <button onClick={() => setConfirmar(true)} className={`${botaoSecundario} flex-1 text-red-300`}><Trash2 size={16} /> Apagar</button>
        )}
      </div>
    </div>
  );
}
