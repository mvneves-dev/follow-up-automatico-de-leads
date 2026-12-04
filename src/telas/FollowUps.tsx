import { useState } from "react";
import { CheckCheck, MessageCircle } from "lucide-react";
import type { Lead, Modelo } from "../lib/tipos";
import { ativo, campo, dataBR, hojeISO, linkWpp, nomeEtapa, preencher } from "../lib/util";

type Props = { leads: Lead[]; modelos: Modelo[]; onAbrir: (id: string) => void; onFeito: (l: Lead, dias: number) => void };

export default function FollowUps({ leads, modelos, onAbrir, onFeito }: Props) {
  const [modeloId, setModeloId] = useState(modelos[0]?.id ?? "");
  const [dias, setDias] = useState(3);
  const hoje = hojeISO();
  const modelo = modelos.find((m) => m.id === modeloId) ?? modelos[0];

  const fila = leads.filter((l) => ativo(l) && l.proximo_followup).sort((a, b) => a.proximo_followup!.localeCompare(b.proximo_followup!));
  const grupos = [
    { titulo: "Atrasados", cor: "text-red-400", lista: fila.filter((l) => l.proximo_followup! < hoje) },
    { titulo: "Hoje", cor: "text-lime-300", lista: fila.filter((l) => l.proximo_followup === hoje) },
    { titulo: "Próximos", cor: "text-neutral-400", lista: fila.filter((l) => l.proximo_followup! > hoje) },
  ];
  const semData = leads.filter((l) => ativo(l) && !l.proximo_followup);

  const linha = (l: Lead) => (
    <div key={l.id} className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 p-3">
      <button onClick={() => onAbrir(l.id)} className="min-h-11 min-w-0 flex-1 text-left">
        <p className="truncate font-medium text-neutral-100">{l.nome}</p>
        <p className="truncate text-xs text-neutral-400">
          {nomeEtapa(l.etapa)}{l.proximo_followup ? ` · ${dataBR(l.proximo_followup)}` : ""} · {l.followups_feitos ?? 0} follow-ups
        </p>
      </button>
      <a href={linkWpp(l.telefone, modelo ? preencher(modelo.texto, l) : "")} target="_blank" rel="noreferrer" aria-label="WhatsApp"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-lime-300 text-neutral-950">
        <MessageCircle size={18} />
      </a>
      <button onClick={() => onFeito(l, dias)} aria-label="Marcar como feito" title={`Feito, volta em ${dias} dias`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-neutral-700 text-neutral-200 hover:bg-neutral-800">
        <CheckCheck size={18} />
      </button>
    </div>
  );

  const bloco = (titulo: string, cor: string, lista: Lead[]) => (
    <div key={titulo} className="space-y-2">
      <h3 className={`text-sm font-semibold ${cor}`}>{titulo} ({lista.length})</h3>
      <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 2xl:grid-cols-3">{lista.map(linha)}</div>
    </div>
  );

  return (
    <section className="space-y-5">
      <div className="rounded-xl bg-neutral-900 p-3 lg:flex lg:items-center lg:gap-6 lg:p-4">
        <div className="lg:flex-1">
          <p className="mb-2 text-sm text-neutral-300 lg:mb-1">Escolha a mensagem e depois toque no botão verde de cada contato. Ao terminar, toque em feito e ele volta para a fila sozinho.</p>
          <p className="mb-2 hidden text-xs text-neutral-500 lg:mb-0 lg:block">O sistema não envia nada sozinho: o WhatsApp abre com o texto pronto e você aperta enviar.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 lg:w-[28rem] lg:shrink-0">
          <select className={campo} value={modelo?.id ?? ""} onChange={(e) => setModeloId(e.target.value)}>
            {modelos.length === 0 && <option value="">Sem mensagens</option>}
            {modelos.map((m) => <option key={m.id} value={m.id}>{m.titulo}</option>)}
          </select>
          <select className={campo} value={dias} onChange={(e) => setDias(Number(e.target.value))}>
            {[1, 2, 3, 5, 7, 15].map((d) => <option key={d} value={d}>Voltar em {d} {d === 1 ? "dia" : "dias"}</option>)}
          </select>
        </div>
        <p className="mt-2 text-xs text-neutral-500 lg:hidden">O sistema não envia nada sozinho: o WhatsApp abre com o texto pronto e você aperta enviar.</p>
      </div>

      {fila.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-700 p-8 text-center text-sm text-neutral-400">
          Nenhum follow-up marcado. Abra um contato e defina a data do próximo.
        </div>
      )}

      {grupos.map((g) => g.lista.length > 0 && bloco(g.titulo, g.cor, g.lista))}

      {semData.length > 0 && bloco("Sem data marcada", "text-neutral-400", semData)}
    </section>
  );
}
