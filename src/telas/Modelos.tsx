import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Modal from "../components/Modal";
import type { Modelo } from "../lib/tipos";
import { botaoPrincipal, botaoSecundario, campo } from "../lib/util";

type Props = {
  modelos: Modelo[];
  onSalvar: (id: string | null, titulo: string, texto: string) => Promise<void>;
  onApagar: (id: string) => Promise<void>;
};

export default function Modelos({ modelos, onSalvar, onApagar }: Props) {
  const [editando, setEditando] = useState<Modelo | "novo" | null>(null);
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [apagar, setApagar] = useState<string | null>(null);

  const abrir = (m: Modelo | "novo") => {
    setEditando(m);
    setTitulo(m === "novo" ? "" : m.titulo);
    setTexto(m === "novo" ? "" : m.texto);
    setErro("");
  };

  const salvar = async () => {
    if (!titulo.trim() || !texto.trim()) return setErro("Preencha o título e a mensagem.");
    try {
      await onSalvar(editando === "novo" || !editando ? null : editando.id, titulo.trim(), texto.trim());
      setEditando(null);
    } catch {
      setErro("Não deu para salvar. Tente de novo.");
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-neutral-400">Use <b className="text-neutral-200">{"{nome}"}</b> no texto para entrar o primeiro nome do contato.</p>
        <button onClick={() => abrir("novo")} className={botaoPrincipal}><Plus size={18} /> Nova</button>
      </div>

      {modelos.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-700 p-8 text-center text-sm text-neutral-400">
          Nenhuma mensagem pronta. Crie a primeira para agilizar os follow-ups.
        </div>
      )}

      <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0 2xl:grid-cols-3">
        {modelos.map((m) => (
          <div key={m.id} className="flex flex-col rounded-xl border border-neutral-800 bg-neutral-900 p-3 lg:p-4">
            <p className="font-medium text-neutral-100">{m.titulo}</p>
            <p className="mt-1 flex-1 whitespace-pre-wrap text-sm text-neutral-400">{m.texto}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => abrir(m)} className={`${botaoSecundario} flex-1`}><Pencil size={16} /> Editar</button>
              {apagar === m.id ? (
                <button onClick={async () => { await onApagar(m.id); setApagar(null); }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-red-500 text-sm font-semibold text-white">
                  Confirmar
                </button>
              ) : (
                <button onClick={() => setApagar(m.id)} className={`${botaoSecundario} flex-1 text-red-300`}><Trash2 size={16} /> Apagar</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {editando && (
        <Modal titulo={editando === "novo" ? "Nova mensagem" : "Editar mensagem"} onFechar={() => setEditando(null)}>
          <div className="space-y-3">
            <input className={campo} placeholder="Título (ex.: Primeiro follow-up)" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            <textarea className={`${campo} py-2`} rows={5} placeholder="Oi {nome}, tudo bem?" value={texto} onChange={(e) => setTexto(e.target.value)} />
            {erro && <p className="text-sm text-red-400">{erro}</p>}
            <div className="flex gap-2">
              <button onClick={() => setEditando(null)} className={`${botaoSecundario} flex-1`}>Cancelar</button>
              <button onClick={salvar} className={`${botaoPrincipal} flex-1`}>Salvar</button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
