import { useCallback, useEffect, useMemo, useState } from "react";
import { db } from "../nucleo";
import type { Base } from "./tipos";

export function useColecao<T extends Base>(nome: string) {
  const col = useMemo(() => db.colecao<T>(nome), [nome]);
  const [itens, setItens] = useState<T[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      setItens(await col.listar());
      setErro(null);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível carregar os dados locais.");
    } finally {
      setCarregando(false);
    }
  }, [col]);

  useEffect(() => {
    void recarregar();
    return db.observar(() => { void recarregar(); }, nome);
  }, [recarregar, nome]);

  const criar = async (dados: Omit<T, keyof Base>) => {
    const novo = await col.criar(dados);
    setItens((p) => [novo, ...p]);
    return novo;
  };

  const atualizar = async (id: string, dados: Partial<Omit<T, keyof Base>>) => {
    const novo = await col.atualizar(id, dados as Partial<T>);
    setItens((p) => p.map((i) => (i.id === id ? novo : i)));
    return novo;
  };

  const remover = async (id: string) => {
    await col.remover(id);
    setItens((p) => p.filter((i) => i.id !== id));
  };

  return { itens, carregando, erro, recarregar, criar, atualizar, remover };
}
