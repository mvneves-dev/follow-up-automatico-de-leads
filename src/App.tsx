import RotinaComercial from "./components/RotinaComercial";
import { useEffect, useRef, useState } from "react";
import { BellRing, Filter, Info, LayoutDashboard, MessageSquareText } from "lucide-react";
import Modal from "./components/Modal";
import LeadForm from "./components/LeadForm";
import LeadDetalhe from "./components/LeadDetalhe";
import Funil from "./telas/Funil";
import FollowUps from "./telas/FollowUps";
import Painel from "./telas/Painel";
import Modelos from "./telas/Modelos";
import Ajuda from "./telas/Ajuda";
import { useColecao } from "./lib/useColecao";
import { LEADS_EXEMPLO, MODELOS_EXEMPLO } from "./lib/exemplos";
import { botaoSecundario, hojeISO, somarDias } from "./lib/util";
import type { Config, DadosLead, EtapaId, Lead, Modelo } from "./lib/tipos";

type Aba = "funil" | "followup" | "painel" | "modelos" | "ajuda";
type Janela = null | { t: "novo" } | { t: "ver" | "editar"; id: string };

const ABAS: { id: Aba; nome: string; Icone: typeof Info }[] = [
  { id: "funil", nome: "Funil", Icone: Filter },
  { id: "followup", nome: "Follow-up", Icone: BellRing },
  { id: "painel", nome: "Painel", Icone: LayoutDashboard },
  { id: "modelos", nome: "Mensagens", Icone: MessageSquareText },
  { id: "ajuda", nome: "Ajuda", Icone: Info },
];

export default function App() {
  const leads = useColecao<Lead>("leads");
  const modelos = useColecao<Modelo>("modelos");
  const config = useColecao<Config>("config");
  const [aba, setAba] = useState<Aba>("funil");
  const [janela, setJanela] = useState<Janela>(null);
  const [aviso, setAviso] = useState("");
  const semeado = useRef(false);

  const pronto = !leads.carregando && !modelos.carregando && !config.carregando;
  const falhou = leads.erro || modelos.erro || config.erro;

  useEffect(() => {
    if (!pronto || falhou || semeado.current) return;
    semeado.current = true;
    if (leads.itens.length || modelos.itens.length || config.itens.length) return;
    (async () => {
      try {
        await config.criar({ chave: "exemplos_criados" });
        for (const m of [...MODELOS_EXEMPLO].reverse()) await modelos.criar(m);
        for (const l of [...LEADS_EXEMPLO].reverse()) await leads.criar(l);
      } catch {
        setAviso("Não consegui criar os exemplos.");
      }
    })();
  }, [pronto, falhou]); // eslint-disable-line react-hooks/exhaustive-deps

  const tentar = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      setAviso("");
    } catch {
      setAviso("Não deu certo salvar. Verifique a conexão e tente de novo.");
    }
  };

  const mover = (id: string, etapa: EtapaId) => tentar(() => leads.atualizar(id, { etapa, exemplo: false }));
  const feito = (l: Lead, dias: number) =>
    tentar(() => leads.atualizar(l.id, {
      followups_feitos: (l.followups_feitos ?? 0) + 1,
      ultimo_contato: hojeISO(),
      proximo_followup: somarDias(dias),
      exemplo: false,
    }));

  const salvarLead = async (id: string | null, d: DadosLead) => {
    if (id) await leads.atualizar(id, { ...d, exemplo: false });
    else await leads.criar(d);
    setJanela(null);
  };

  const apagarExemplos = () =>
    tentar(async () => {
      for (const l of leads.itens.filter((x) => x.exemplo)) await leads.remover(l.id);
      for (const m of modelos.itens.filter((x) => x.exemplo)) await modelos.remover(m.id);
    });

  const salvarModelo = async (id: string | null, titulo: string, texto: string) => {
    if (id) await modelos.atualizar(id, { titulo, texto, exemplo: false });
    else await modelos.criar({ titulo, texto });
  };

  const atual = janela && janela.t !== "novo" ? leads.itens.find((l) => l.id === janela.id) : undefined;
  const temExemplos = leads.itens.some((l) => l.exemplo) || modelos.itens.some((m) => m.exemplo);

  const recarregar = () => { leads.recarregar(); modelos.recarregar(); config.recarregar(); };

  return (
    <div className="min-h-screen bg-neutral-950 pb-[calc(6rem+env(safe-area-inset-bottom))] text-neutral-100 lg:pb-0 lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-neutral-800 bg-neutral-950 lg:flex">
        <div className="border-b border-neutral-800 px-5 py-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-lime-300">Q7 Pipeline</p>
          <p className="mt-1 text-xs text-neutral-400">Seu CRM de WhatsApp</p>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {ABAS.map(({ id, nome, Icone }) => (
            <button key={id} onClick={() => setAba(id)}
              className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium ${aba === id ? "bg-neutral-900 text-lime-300" : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100"}`}>
              <Icone size={20} />
              {nome}
            </button>
          ))}
        </nav>
      </aside>

      <header className="border-b border-neutral-800 px-4 py-3 lg:hidden">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-medium uppercase tracking-widest text-lime-300">Q7 Pipeline</p>
          <h1 className="text-lg font-semibold">Seu CRM de WhatsApp</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4 lg:max-w-none lg:px-8 lg:py-6">
        {aviso && <p className="mb-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{aviso}</p>}

        {!pronto && !falhou && <p className="py-16 text-center text-sm text-neutral-400">Carregando seu CRM...</p>}

        {falhou && (
          <div className="py-16 text-center">
            <p className="mb-3 text-sm text-red-300">Não consegui carregar os dados agora.</p>
            <button onClick={recarregar} className={botaoSecundario}>Tentar de novo</button>
          </div>
        )}

        {pronto && !falhou && (
          <>
            {aba === "funil" && <RotinaComercial leads={leads.itens} onAbrir={(id) => setJanela({ t: "ver", id })} />}
            {aba === "funil" && <Funil leads={leads.itens} onAbrir={(id) => setJanela({ t: "ver", id })} onNovo={() => setJanela({ t: "novo" })} onMover={mover} />}
            {aba === "followup" && <FollowUps leads={leads.itens} modelos={modelos.itens} onAbrir={(id) => setJanela({ t: "ver", id })} onFeito={feito} />}
            {aba === "painel" && <Painel leads={leads.itens} />}
            {aba === "modelos" && <Modelos modelos={modelos.itens} onSalvar={salvarModelo} onApagar={modelos.remover} />}
            {aba === "ajuda" && <Ajuda temExemplos={temExemplos} onApagarExemplos={apagarExemplos} />}
          </>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] z-40 border-t border-neutral-800 bg-neutral-950/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-5xl">
          {ABAS.map(({ id, nome, Icone }) => (
            <button key={id} onClick={() => setAba(id)}
              className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${aba === id ? "text-lime-300" : "text-neutral-500"}`}>
              <Icone size={20} />
              {nome}
            </button>
          ))}
        </div>
      </nav>

      {janela?.t === "novo" && (
        <Modal titulo="Novo contato" onFechar={() => setJanela(null)}>
          <LeadForm onSalvar={(d) => salvarLead(null, d)} onCancelar={() => setJanela(null)} />
        </Modal>
      )}

      {janela?.t === "editar" && atual && (
        <Modal titulo="Editar contato" onFechar={() => setJanela(null)}>
          <LeadForm inicial={atual} onSalvar={(d) => salvarLead(atual.id, d)} onCancelar={() => setJanela({ t: "ver", id: atual.id })} />
        </Modal>
      )}

      {janela?.t === "ver" && atual && (
        <Modal titulo={atual.nome} onFechar={() => setJanela(null)}>
          <LeadDetalhe
            lead={atual}
            modelos={modelos.itens}
            onEditar={() => setJanela({ t: "editar", id: atual.id })}
            onMover={(e) => mover(atual.id, e)}
            onRegistrar={(dias) => { feito(atual, dias); setJanela(null); }}
            onApagar={() => { tentar(() => leads.remover(atual.id)); setJanela(null); }}
          />
        </Modal>
      )}
    </div>
  );
}
