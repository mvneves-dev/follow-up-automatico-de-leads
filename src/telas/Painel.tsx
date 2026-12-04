import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Lead } from "../lib/tipos";
import { ETAPAS, ativo, brl, hojeISO } from "../lib/util";

export default function Painel({ leads }: { leads: Lead[] }) {
  const hoje = hojeISO();
  const abertos = leads.filter(ativo);
  const ganhos = leads.filter((l) => l.etapa === "ganho");
  const perdidos = leads.filter((l) => l.etapa === "perdido");
  const decididos = ganhos.length + perdidos.length;
  const taxa = decididos ? Math.round((ganhos.length / decididos) * 100) : 0;
  const atrasados = abertos.filter((l) => l.proximo_followup && l.proximo_followup < hoje).length;
  const deHoje = abertos.filter((l) => l.proximo_followup === hoje).length;
  const soma = (a: Lead[]) => a.reduce((s, l) => s + (l.valor ?? 0), 0);

  const cartoes = [
    { t: "Em aberto no funil", v: brl(soma(abertos)), s: `${abertos.length} contatos` },
    { t: "Fechado", v: brl(soma(ganhos)), s: `${ganhos.length} vendas` },
    { t: "Taxa de fechamento", v: `${taxa}%`, s: "fechados entre decididos" },
    { t: "Follow-ups", v: `${atrasados + deHoje}`, s: `${atrasados} atrasados, ${deHoje} hoje` },
  ];

  const dados = ETAPAS.map((e) => ({ nome: e.nome.split(" ")[0], qtd: leads.filter((l) => l.etapa === e.id).length }));
  const origens = Object.entries(
    leads.reduce<Record<string, number>>((m, l) => ({ ...m, [l.origem]: (m[l.origem] ?? 0) + 1 }), {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <section className="space-y-5 lg:space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
        {cartoes.map((c) => (
          <div key={c.t} className="rounded-xl border border-neutral-800 bg-neutral-900 p-3 lg:p-4">
            <p className="text-xs text-neutral-400">{c.t}</p>
            <p className="mt-1 text-xl font-semibold text-lime-300 lg:text-2xl">{c.v}</p>
            <p className="text-xs text-neutral-500">{c.s}</p>
          </div>
        ))}
      </div>

      <div className="space-y-5 lg:grid lg:grid-cols-3 lg:gap-4 lg:space-y-0">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3 lg:col-span-2 lg:p-4">
          <h3 className="mb-2 text-sm font-semibold text-neutral-100">Contatos por etapa</h3>
          <div className="h-56 lg:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dados}>
                <CartesianGrid stroke="#262626" vertical={false} />
                <XAxis dataKey="nome" stroke="#737373" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#737373" fontSize={11} width={24} />
                <Tooltip contentStyle={{ background: "#171717", border: "1px solid #404040", borderRadius: 8 }} cursor={{ fill: "#262626" }} />
                <Bar dataKey="qtd" name="Contatos" fill="#bef264" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3 lg:p-4">
          <h3 className="mb-2 text-sm font-semibold text-neutral-100">De onde vêm os contatos</h3>
          {origens.length === 0 && <p className="text-sm text-neutral-500">Sem dados ainda.</p>}
          <ul className="space-y-1 text-sm text-neutral-300">
            {origens.map(([o, n]) => (
              <li key={o} className="flex justify-between"><span>{o}</span><span className="text-neutral-400">{n}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
