import { useState } from "react";
import { MessageCircle, Plus, Search } from "lucide-react";
import type { EtapaId, Lead } from "../lib/tipos";
import { ETAPAS, ativo, botaoPrincipal, brl, campo, dataBR, hojeISO, linkWpp } from "../lib/util";

type Props = { leads: Lead[]; onAbrir: (id: string) => void; onNovo: () => void; onMover: (id: string, e: EtapaId) => void };

export default function Funil({ leads, onAbrir, onNovo, onMover }: Props) {
  const [busca, setBusca] = useState("");
  const hoje = hojeISO();
  const q = busca.trim().toLowerCase();
  const filtrados = leads.filter((l) => !q || l.nome.toLowerCase().includes(q) || l.telefone.includes(q));

  return (
    <section>
      <div className="mb-4 flex gap-2 lg:max-w-xl">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="absolute left-3 top-3.5 text-neutral-500" />
          <input className={`${campo} pl-9`} placeholder="Buscar nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <button onClick={onNovo} className={botaoPrincipal}><Plus size={18} /> Novo</button>
      </div>

      {leads.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-700 p-8 text-center text-sm text-neutral-400">
          Nenhum contato ainda. Toque em Novo para cadastrar o primeiro.
        </div>
      )}

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:overflow-visible lg:px-0 xl:grid-cols-6">
        {ETAPAS.map((et) => {
          const lista = filtrados.filter((l) => l.etapa === et.id);
          const total = lista.reduce((s, l) => s + (l.valor ?? 0), 0);
          return (
            <div key={et.id} className="w-[82%] max-w-xs shrink-0 snap-start rounded-xl bg-neutral-900/60 p-2 sm:w-72 lg:w-auto lg:max-w-none lg:min-w-0">
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${et.ponto}`} /> {et.nome}
                </span>
                <span className="text-xs text-neutral-500">{lista.length} · {brl(total)}</span>
              </div>
              <div className="space-y-2">
                {lista.length === 0 && <p className="px-1 py-4 text-center text-xs text-neutral-600">Vazio</p>}
                {lista.map((l) => {
                  const atrasado = ativo(l) && l.proximo_followup && l.proximo_followup < hoje;
                  return (
                    <div key={l.id} className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
                      <button onClick={() => onAbrir(l.id)} className="block min-h-11 w-full text-left">
                        <p className="font-medium text-neutral-100">{l.nome}</p>
                        <p className="text-xs text-neutral-400">{l.origem} · {brl(l.valor)}</p>
                        {ativo(l) && l.proximo_followup && (
                          <p className={`mt-1 text-xs ${atrasado ? "text-red-400" : "text-lime-300"}`}>
                            {atrasado ? "Atrasado: " : "Follow-up: "}{dataBR(l.proximo_followup)}
                          </p>
                        )}
                      </button>
                      <div className="mt-2 flex gap-2">
                        <select
                          aria-label="Mover para"
                          className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-2 text-xs text-neutral-300"
                          value={l.etapa}
                          onChange={(e) => onMover(l.id, e.target.value as EtapaId)}
                        >
                          {ETAPAS.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
                        </select>
                        <a href={linkWpp(l.telefone, "")} target="_blank" rel="noreferrer" aria-label="Chamar no WhatsApp"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-lime-300 text-neutral-950">
                          <MessageCircle size={18} />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
