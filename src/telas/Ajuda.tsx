import { useState } from "react";
import { CheckCircle2, Hand } from "lucide-react";
import { botaoSecundario } from "../lib/util";

type Props = { temExemplos: boolean; onApagarExemplos: () => Promise<void> };

const funciona = [
  "Funil com 6 etapas: mova cada contato pelo seletor do cartão.",
  "Fila de follow-up: atrasados, de hoje e próximos, sem limite de voltas.",
  "Botão que abre o WhatsApp com a mensagem pronta e o nome do contato.",
  "Mensagens prontas que você mesmo edita.",
  "Painel com valores, taxa de fechamento e origem dos contatos.",
];

const manual = [
  "Resposta automática com I.A no WhatsApp: aqui não existe. Você responde pelo seu WhatsApp.",
  "Envio automático de follow-up: o sistema avisa quem chamar, e você aperta enviar.",
  "Entrada automática de contatos: cadastre pelo botão Novo.",
  "Recebimento das conversas dentro do painel: não existe. As conversas ficam no seu WhatsApp.",
];

export default function Ajuda({ temExemplos, onApagarExemplos }: Props) {
  const [confirmar, setConfirmar] = useState(false);
  const [apagando, setApagando] = useState(false);

  return (
    <section className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
      <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
        <h3 className="mb-2 flex items-center gap-2 font-semibold text-lime-300"><CheckCircle2 size={18} /> O que já funciona</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-300">{funciona.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>

      <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 p-4">
        <h3 className="mb-2 flex items-center gap-2 font-semibold text-amber-300"><Hand size={18} /> O que é feito à mão</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-300">{manual.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>

      <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
        <h3 className="mb-2 font-semibold text-neutral-100">Rotina sugerida</h3>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-neutral-300">
          <li>Cadastre cada pessoa que chamar, com a data do primeiro follow-up.</li>
          <li>Todo dia, abra a aba Follow-up e chame quem estiver atrasado ou for de hoje.</li>
          <li>Depois de chamar, toque em feito. O contato volta para a fila na data escolhida.</li>
          <li>Quando fechar ou perder, mova para a etapa final e ele sai da fila.</li>
        </ol>
      </div>

      {temExemplos && (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
          <h3 className="mb-1 font-semibold text-neutral-100">Dados de exemplo</h3>
          <p className="mb-3 text-sm text-neutral-400">Os contatos e mensagens de exemplo servem só para você ver o sistema funcionando. Os telefones são falsos.</p>
          {confirmar ? (
            <button
              disabled={apagando}
              onClick={async () => { setApagando(true); await onApagarExemplos(); setApagando(false); setConfirmar(false); }}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-red-500 px-4 text-sm font-semibold text-white"
            >
              {apagando ? "Apagando..." : "Confirmar: apagar todos os exemplos"}
            </button>
          ) : (
            <button onClick={() => setConfirmar(true)} className={`${botaoSecundario} w-full`}>Apagar exemplos</button>
          )}
        </div>
      )}
    </section>
  );
}
