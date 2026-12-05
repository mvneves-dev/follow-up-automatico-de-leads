# Q7 Pipeline — Gestão de Follow-up e Funil de Leads

> **Aplicação online:** [https://mvneves-dev.github.io/follow-up-automatico-de-leads/](https://mvneves-dev.github.io/follow-up-automatico-de-leads/)

CRM local-first para controle de pipeline comercial em 6 etapas, priorização diária de follow-ups e disparo assistido de mensagens via WhatsApp sem perda de histórico.

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-2.15.4-22B5BF)](https://recharts.org/)

## O problema e a solução

Em operações comerciais que atendem pelo WhatsApp, a principal perda de receita não vem da falta de leads, mas do esquecimento de retornos: orçamentos enviados ficam sem acompanhamento, negociações perdem o timing e o vendedor não sabe rapidamente quem está atrasado ou quanto dinheiro está parado em cada etapa do funil. Planilhas comuns até listam nomes, mas não organizam uma rotina diária acionável nem calculam conversão real por estágio.

O **Q7 Pipeline** resolve esse gargalo combinando um funil Kanban de 6 etapas com uma fila de follow-up orientada a datas (`Atrasados`, `Hoje`, `Próximos` e `Sem data marcada`). O usuário cadastra oportunidades, define prazos de retorno e utiliza modelos parametrizáveis com `{nome}` para abrir a conversa diretamente no WhatsApp (`wa.me`) com um clique. A execução e o envio são assistidos — o sistema organiza a prioridade, prepara o texto e atualiza o próximo agendamento (`followups_feitos`, `ultimo_contato` e `proximo_followup`) quando o contato é marcado como feito, mantendo o humano no controle de cada interação.

## Arquitetura e decisões técnicas

- **Persistência Local-First e Reatividade entre Abas:** o módulo `src/nucleo.ts` isola o acesso ao `localStorage` sob o namespace `app:follow-up-leads:`, validando nomes de coleções e integridade estrutural na leitura para nunca sobrescrever dados em caso de falha de parse. O hook genérico `useColecao<T>` (`src/lib/useColecao.ts`) assina alterações externas via `StorageEvent` (`db.observar`), garantindo sincronização automática entre múltiplas abas abertas na mesma origem.
- **Domínio Desacoplado da Camada Visual:** contratos de entidades (`Lead`, `Modelo`, `Config`, `EtapaId`), constantes de funil, formatação monetária/telefônica (`brl`, `formatarTel`, `linkWpp`) e interpolação de templates (`preencher`) residem exclusivamente em `src/lib/`. As telas em `src/telas/` e modais em `src/components/` consomem apenas funções puras e callbacks do estado central.
- **Modelagem Estrita com TypeScript:** `src/lib/tipos.ts` define `Base`, `EtapaId` como união literal (`"novo" | "conversando" | "orcamento" | "negociacao" | "ganho" | "perdido"`), `Lead`, `Modelo` e `DadosLead`, assegurando consistência entre criação, atualização parcial e renderização de colunas do funil.
- **Semeadura Idempotente e Limpeza Seletiva:** na inicialização em `src/App.tsx`, a coleção `config` recebe o marcador `exemplos_criados` antes de popular `LEADS_EXEMPLO` e `MODELOS_EXEMPLO`, evitando recriar dados demonstrativos se o usuário apagá-los posteriormente. Registros editados têm `exemplo: false` automaticamente aplicado.
- **Transparência Operacional (Sem Envio Cego):** não há integração com APIs de envio em massa, webhooks de recebimento ou LLM nesta versão. A tela `Ajuda.tsx` documenta explicitamente o limite entre o que é automatizado na interface (fila, cálculo de métricas, interpolação de texto e reagendamento) e o que é operado manualmente no WhatsApp.

```mermaid
flowchart LR
    U[Operador Comercial] --> Funil[Funil Kanban 6 Etapas]
    U --> FollowUp[Fila de Follow-up por Data]
    U --> Modelos[Editor de Mensagens com {nome}]
    Funil --> Detalhe[Detalhe do Lead e Edição]
    FollowUp --> Detalhe
    Detalhe -->|preencher + linkWpp| WPP[WhatsApp via wa.me]
    FollowUp -->|marcar feito + N dias| Hook[useColecao&lt;T&gt;]
    Detalhe -->|atualizar / mover| Hook
    Modelos --> Hook
    Hook --> Nucleo[nucleo.ts]
    Nucleo --> Store[(localStorage)]
    Store -->|StorageEvent| Hook
    Hook --> Painel[Painel Analítico e Recharts]
```

## Funcionalidades e fluxos principais

| Módulo / Arquivo | Responsabilidade e Entrega Prática |
| --- | --- |
| **Rotina Comercial (`components/RotinaComercial.tsx`)** | Exibe no topo do funil um resumo rápido dos retornos atrasados/de hoje, negociações sem data e os 3 próximos leads prioritários para ação imediata. |
| **Funil de Vendas (`telas/Funil.tsx`)** | Quadro com 6 etapas (`Novo contato`, `Em conversa`, `Orçamento enviado`, `Negociação`, `Fechado`, `Perdido`), contagem e soma de valor por coluna, busca instantânea por nome/telefone, destaque de atrasos, troca rápida de etapa e atalho direto para WhatsApp. |
| **Fila de Follow-up (`telas/FollowUps.tsx`)** | Agrupa leads ativos (`etapa !== "ganho" && etapa !== "perdido"`) em `Atrasados`, `Hoje`, `Próximos` e `Sem data marcada`; permite selecionar um modelo pronto e a janela de retorno (`1` a `15` dias), abrir a conversa já preenchida e registrar `Contato feito` em um clique. |
| **Painel Analítico (`telas/Painel.tsx`)** | Calcula valor em aberto no funil, receita fechada, taxa de fechamento (`ganhos / (ganhos + perdidos)`), pendências do dia, gráfico de barras por etapa (`Recharts`) e ranking de leads por origem. |
| **Mensagens Prontas (`telas/Modelos.tsx`)** | CRUD completo de templates de WhatsApp com suporte à variável `{nome}` (substituída pelo primeiro nome do lead) e confirmação segura de exclusão. |
| **Detalhe e Cadastro (`LeadDetalhe.tsx`, `LeadForm.tsx`)** | Validação de telefone brasileiro com DDD (10 ou 11 dígitos), normalização de valores monetários em `R$`, edição completa de anotações/etapa/data, prévia editável da mensagem antes de abrir o WhatsApp e exclusão confirmada. |
| **Ajuda e Limpeza (`telas/Ajuda.tsx`)** | Documenta o escopo funcional da ferramenta, sugere uma rotina diária de operação e oferece remoção em lote apenas dos dados marcados como `exemplo`. |

## Stack tecnológica

| Tecnologia | Versão / Papel | Justificativa Técnica |
| --- | --- | --- |
| React | 18.3.1 | Interface reativa baseada em componentes e hooks, com gerenciamento de modais e abas sem sobrecarga de estado global complexo. |
| TypeScript | 5.6.3 | Segurança de tipos em tempo de compilação para contratos de coleções, etapas do funil e manipulação de datas/valores. |
| Vite | 5.4.19 | Dev server com HMR instantâneo e empacotamento otimizado para produção estática. |
| Tailwind CSS | CDN | Estilização utilitária responsiva (mobile bottom bar + desktop sidebar) em tema escuro de alto contraste. |
| Recharts | 2.15.4 | Renderização responsiva do gráfico de distribuição de leads por etapa do funil no painel. |
| date-fns | 3.6.0 | Manipulação previsível de datas ISO (`yyyy-MM-dd`), soma de dias para próximo follow-up e formatação `dd/MM/yyyy`. |
| lucide-react | 0.462.0 | Conjunto consistente de ícones vetoriais para ações de funil, follow-up e navegação. |
| localStorage + StorageEvent | Web API | Armazenamento local zero-backend com sincronização reativa entre abas do navegador. |

## Estrutura do projeto

```text
src/
├── components/
│   ├── LeadDetalhe.tsx      # Visão detalhada do lead, seleção de template e link wa.me
│   ├── LeadForm.tsx         # Formulário de cadastro/edição com validação de DDD e valor BRL
│   ├── Modal.tsx            # Modal acessível com suporte à tecla Escape e mobile bottom-sheet
│   └── RotinaComercial.tsx  # Bloco de prioridades imediatas (atrasados, hoje e sem data)
├── lib/
│   ├── exemplos.ts          # Leads e templates iniciais para demonstração
│   ├── tipos.ts             # Definições TypeScript de Lead, Modelo, Config e EtapaId
│   ├── useColecao.ts        # Hook genérico CRUD com observação reativa de StorageEvent
│   └── util.ts              # Etapas, formatação BR, normalização de telefone e link wa.me
├── telas/
│   ├── Ajuda.tsx            # Escopo transparente da ferramenta, rotina e remoção de exemplos
│   ├── FollowUps.tsx        # Fila diária agrupada por vencimento e registro rápido de contato
│   ├── Funil.tsx            # Board Kanban responsivo em 6 etapas com busca e soma financeira
│   ├── Modelos.tsx          # Gestão de templates de mensagem com placeholder {nome}
│   └── Painel.tsx           # KPIs de conversão, gráfico de etapas e origem dos leads
├── App.tsx                  # Navegação principal, seed idempotente e orquestração de modais
├── main.tsx                 # Ponto de entrada React (createRoot)
└── nucleo.ts                # Camada de persistência tipada em localStorage e utilitário de arquivos
```

## Como executar localmente

Requisitos: Node.js (v18+) e npm.

```powershell
git clone <URL_DO_REPOSITORIO>
Set-Location follow-up-automatico-de-leads
npm install
npm run dev
```

Este projeto opera 100% no navegador e **não exige** arquivo `.env` nem chaves de API externas. O arquivo `.env.example` documenta essa característica.

Para validar a tipagem e gerar o build de produção:

```powershell
npx tsc --noEmit
npm run build
```

## Evolução & Escalabilidade (Roadmap)

1. **Testes unitários e de fluxo com Vitest:** validar funções críticas de `src/lib/util.ts` (normalização de telefones com/sem DDI `55`, cálculo de dias e substituição de placeholders) e regras de agrupamento da fila de follow-up.
2. **Migração da camada de dados para backend multiusuário:** substituir as operações de `db.colecao` em `src/nucleo.ts` por chamadas ao Supabase/PostgreSQL com autenticação por vendedor, preservando a interface atual dos componentes graças ao desacoplamento do hook `useColecao`.
3. **Histórico cronológico de interações:** expandir o contador numérico `followups_feitos` para uma coleção `interacoes` vinculada ao `lead_id`, registrando data, modelo utilizado, canal e resumo da resposta obtida.
4. **Importação/Exportação CSV e Pipeline de CI/CD:** adicionar importação em lote com deduplicação por telefone e configurar GitHub Actions executando `npx tsc --noEmit`, testes e `npm run build` automaticamente a cada pull request.
