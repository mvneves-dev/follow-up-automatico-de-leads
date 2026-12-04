import { useState } from "react";
import type { DadosLead, EtapaId, Lead } from "../lib/tipos";
import { ETAPAS, ORIGENS, botaoPrincipal, botaoSecundario, campo, soDigitos } from "../lib/util";

type Props = { inicial?: Lead; onSalvar: (d: DadosLead) => Promise<void>; onCancelar: () => void };

export default function LeadForm({ inicial, onSalvar, onCancelar }: Props) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [telefone, setTelefone] = useState(inicial?.telefone ?? "");
  const [origem, setOrigem] = useState(inicial?.origem ?? "WhatsApp");
  const [etapa, setEtapa] = useState<EtapaId>(inicial?.etapa ?? "novo");
  const [valor, setValor] = useState(inicial?.valor ? String(inicial.valor) : "");
  const [follow, setFollow] = useState(inicial?.proximo_followup ?? "");
  const [obs, setObs] = useState(inicial?.observacoes ?? "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const completo = soDigitos(telefone);
    const d = /^55\d{10,11}$/.test(completo) ? completo.slice(2) : completo;
    if (nome.trim().length < 2) return setErro("Escreva o nome do contato.");
    if (d.length < 10 || d.length > 11) return setErro("Telefone com DDD, 10 ou 11 números.");
    const limpo = valor.trim().replace(/R\$|\s/g, "");
    const texto = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
    const v = texto ? Number(texto) : 0;
    if (texto && (!/^\d+(?:\.\d{1,2})?$/.test(texto) || !Number.isFinite(v))) return setErro("O valor precisa ser um número.");
    setSalvando(true);
    try {
      await onSalvar({
        ...(inicial ? { followups_feitos: inicial.followups_feitos, ultimo_contato: inicial.ultimo_contato } : { followups_feitos: 0 }),
        exemplo: false,
        nome: nome.trim(),
        telefone: d,
        origem,
        etapa,
        valor: valor ? v : 0,
        proximo_followup: follow,
        observacoes: obs.trim(),
      });
    } catch {
      setErro("Não deu para salvar. Tente de novo.");
      setSalvando(false);
    }
  };

  const rotulo = "mb-1 block text-xs font-medium text-neutral-400";

  return (
    <form onSubmit={enviar} className="space-y-3">
      <div>
        <label className={rotulo}>Nome</label>
        <input className={campo} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Maria Silva" />
      </div>
      <div>
        <label className={rotulo}>WhatsApp com DDD</label>
        <input className={campo} inputMode="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(11) 99999-9999" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={rotulo}>Origem</label>
          <select className={campo} value={origem} onChange={(e) => setOrigem(e.target.value)}>
            {ORIGENS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className={rotulo}>Etapa</label>
          <select className={campo} value={etapa} onChange={(e) => setEtapa(e.target.value as EtapaId)}>
            {ETAPAS.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={rotulo}>Valor (R$)</label>
          <input className={campo} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
        </div>
        <div>
          <label className={rotulo}>Próximo follow-up</label>
          <input type="date" className={campo} value={follow} onChange={(e) => setFollow(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={rotulo}>Anotações</label>
        <textarea className={`${campo} py-2`} rows={3} value={obs} onChange={(e) => setObs(e.target.value)} />
      </div>
      {erro && <p className="text-sm text-red-400">{erro}</p>}
      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onCancelar} className={`${botaoSecundario} flex-1`}>Cancelar</button>
        <button type="submit" disabled={salvando} className={`${botaoPrincipal} flex-1`}>{salvando ? "Salvando..." : "Salvar"}</button>
      </div>
    </form>
  );
}
