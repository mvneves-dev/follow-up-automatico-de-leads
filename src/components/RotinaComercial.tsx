import type { Lead } from "../lib/tipos";
import { ativo, brl, hojeISO } from "../lib/util";

export default function RotinaComercial({ leads, onAbrir }: { leads: Lead[]; onAbrir: (id: string) => void }) {
  const hoje = hojeISO();
  const abertos = leads.filter(ativo);
  const pendentes = abertos.filter((l) => l.proximo_followup && l.proximo_followup <= hoje)
    .sort((a, b) => a.proximo_followup!.localeCompare(b.proximo_followup!));
  const semData = abertos.filter((l) => !l.proximo_followup);
  const fila = [...pendentes, ...semData].slice(0, 3);
  return (
    <section className="mb-6 border-b border-neutral-800 pb-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Sua próxima conversa</h2>
          <p className="mt-1 text-sm text-neutral-400">
            {pendentes.length} retornos até hoje · {semData.length} negociações sem próxima data{leads.some((l) => l.exemplo) ? " · inclui exemplos" : ""}
          </p>
        </div>
        <p className="text-xs text-neutral-500">Toque em um contato para abrir o WhatsApp com mensagem pronta.</p>
      </div>
      <ul className="mt-3 divide-y divide-neutral-800">
        {fila.map((l) => (
          <li key={l.id}>
            <button onClick={() => onAbrir(l.id)} className="flex min-h-12 w-full flex-wrap items-center justify-between gap-2 py-2 text-left text-sm hover:text-lime-300">
              <span className="min-w-0 break-words font-medium">{l.nome}{l.exemplo && " · exemplo"}</span>
              <span className="text-neutral-400">
                {l.proximo_followup ? (l.proximo_followup < hoje ? "Retorno atrasado" : "Retorno hoje") : "Definir próxima ação"} · {brl(l.valor ?? 0)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!fila.length && <p className="mt-3 text-sm text-neutral-400">Retornos em dia. Use o funil abaixo para registrar a próxima negociação.</p>}
    </section>
  );
}
