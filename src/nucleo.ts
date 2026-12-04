const PREFIXO = "app:follow-up-leads:";
const agora = () => new Date().toISOString();
const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12));

type Registro = { id: string; criado_em: string; atualizado_em: string };

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return !!valor && typeof valor === "object" && !Array.isArray(valor);
}

function conferir(colecao: string) {
  if (!/^[a-z0-9_]{1,40}$/.test(colecao)) throw new Error('Nome de coleção inválido: "' + colecao + '".');
}

function ler<T extends Registro>(colecao: string): T[] {
  try {
    const salvo = localStorage.getItem(PREFIXO + colecao);
    if (salvo === null) return [];
    const lista: unknown = JSON.parse(salvo);
    if (!Array.isArray(lista) || lista.some((item) => !ehObjeto(item) || typeof item.id !== "string" || !item.id)) {
      throw new Error("Formato inválido");
    }
    return lista as T[];
  } catch {
    throw new Error("Não foi possível ler os dados locais. Os registros existentes foram preservados; confira o armazenamento do navegador antes de tentar novamente.");
  }
}

function gravar<T extends Registro>(colecao: string, lista: T[]) {
  try {
    localStorage.setItem(PREFIXO + colecao, JSON.stringify(lista));
  } catch {
    throw new Error("O navegador não tem mais espaço para guardar os dados deste sistema.");
  }
}

export const db = {
  observar(callback: () => void, colecao?: string) {
    const mudou = (ev: StorageEvent) => {
      if (ev.key === null || (colecao ? ev.key === PREFIXO + colecao : ev.key.startsWith(PREFIXO))) callback();
    };
    addEventListener("storage", mudou);
    return () => removeEventListener("storage", mudou);
  },
  colecao<T extends Registro>(nome: string) {
    return {
      listar: async (): Promise<T[]> => { conferir(nome); return ler<T>(nome); },
      obter: async (id: string): Promise<T | null> => { conferir(nome); return ler<T>(nome).find((x) => x.id === id) ?? null; },
      criar: async (dados: Omit<T, keyof Registro>): Promise<T> => {
        conferir(nome);
        const lista = ler<T>(nome);
        const item = { ...dados, id: novoId(), criado_em: agora(), atualizado_em: agora() } as T;
        lista.unshift(item);
        gravar(nome, lista);
        return item;
      },
      atualizar: async (id: string, dados: Partial<T>): Promise<T> => {
        conferir(nome);
        const lista = ler<T>(nome);
        const i = lista.findIndex((x) => x.id === id);
        if (i < 0) throw new Error("Esse item não existe mais.");
        lista[i] = { ...lista[i], ...dados, id: lista[i].id, criado_em: lista[i].criado_em, atualizado_em: agora() };
        gravar(nome, lista);
        return lista[i];
      },
      remover: async (id: string): Promise<void> => {
        conferir(nome);
        const lista = ler<T>(nome);
        const i = lista.findIndex((x) => x.id === id);
        if (i < 0) throw new Error("Esse item não existe mais.");
        lista.splice(i, 1);
        gravar(nome, lista);
      },
    };
  },
};

export const compartilhados = { colecao: db.colecao, observar: db.observar };

export const arquivos = {
  async enviar(arquivo: Blob): Promise<{ id: string; url: string }> {
    if (!arquivo || String(arquivo.type || "").indexOf("image/") !== 0 || arquivo.type.indexOf("svg") >= 0) {
      throw new Error("Só é possível guardar imagens JPG, PNG, WebP ou GIF.");
    }
    const url = await new Promise<string>((pronto, falhou) => {
      const leitor = new FileReader();
      leitor.onload = () => pronto(String(leitor.result));
      leitor.onerror = () => falhou(new Error("Não foi possível abrir esta imagem."));
      leitor.onabort = () => falhou(new Error("A leitura da imagem foi interrompida."));
      leitor.readAsDataURL(arquivo);
    });
    const id = novoId();
    try { localStorage.setItem(PREFIXO + "arquivo:" + id, url); } catch {
      throw new Error("O navegador não tem mais espaço para guardar esta imagem.");
    }
    return { id, url };
  },
  async obter(id: string): Promise<string | null> {
    try { return localStorage.getItem(PREFIXO + "arquivo:" + id); } catch {
      throw new Error("Não foi possível ler esta imagem do navegador.");
    }
  },
  async apagar(id: string): Promise<void> {
    try { localStorage.removeItem(PREFIXO + "arquivo:" + id); } catch {
      throw new Error("Não foi possível remover esta imagem do navegador.");
    }
  },
};
