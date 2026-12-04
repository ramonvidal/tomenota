# Tome Nota!

Notas rápidas + bullet journal. Simples, rápido, privado.

## Como usar

Escolha o tipo nos botões abaixo da entrada (**• Tarefa · ○ Evento · – Nota**, ou `Alt+1…3`), digite e aperte **Enter**.

| Você digita | Vira |
|---|---|
| `comprar pão` | • tarefa |
| `o dentista 14h` | ○ evento |
| `- Reunião com X: decidimos adiar` | – nota → vai para o caderno de **Notas** (título "Reunião com X") e aparece no dia |
| `* pagar imposto` | `*` importante. Depois de criada: ação **"* importante"** na linha (no celular, toque na entrada), clique na margem à esquerda, ou edite começando com `* ` |
| `#casa` | tag / coleção (`#nota` = vira Nota) |
| `@amanhã` `@sex` `@25/12` | anota em outro dia |
| `@dez` `@março` `@12/2027` | **Future Log**: agendado só para o mês, sem dia |

### Bullets e sinalizadores
`•` tarefa · `/` fazendo agora · `×` feita · `>` migrada (outro dia) · `<` agendada (foi para o Futuro) · `○` evento · `–` nota · `*` importante

No dia de origem, a **feita** fica riscada; a **movida** (`>`) e a **adiada** (`<`) ficam só em cinza, com a etiqueta de destino ("→ qui., 03/12", "→ fevereiro"); toque nela para ir até lá.

- Clique no `•` para concluir. Toque no texto para editar (clicar fora salva, Esc cancela). Clique na margem à esquerda para marcar `*`.
- Toque na data (▾) para ir a hoje, escolher uma data ou marcar dia não útil. Pontinho na semana = dia com tarefas abertas.
- Apagar não pergunta: o aviso traz **desfazer**.
- Menu **⋯** de cada linha (no celular, sobe da parte de baixo): **→ hoje**, **→ amanhã** (próximo dia útil), **Agendar…** (um dia ou um mês), importante, tipo, editar, apagar. A original fica `>` (ou `<` se foi para um mês futuro) e uma cópia vai para o destino.
- Tarefas abertas de dias (ou meses) anteriores aparecem num aviso em "hoje", com um botão para migrar todas.

### Fazendo agora
No menu **⋯** de uma tarefa: **Começar agora**. O bullet vira `/` e aparece no topo de todas as abas a faixa **Agora: tarefa · há 25 min**, com **✓ concluir** e **pausar**. Uma tarefa por vez: começar outra pausa a atual (o banco também garante). Em **Pendentes**, ela aparece primeiro. Clicar no `/` conclui.

### Markdown nas notas
Ao abrir, a nota aparece **formatada**; toque no texto (ou em **editar**) para escrever, **ver** volta. Na edição, a barra **B · I · S · H · • · 1. · ☐ · 🔗** formata a seleção (no computador: **Ctrl/⌘+B / I / K**). Enter numa lista continua a lista; Enter num item vazio encerra.

| Escreva | Vira |
|---|---|
| `# Título`, `## Seção` | títulos (com espaço; `#tag` continua tag) |
| `**negrito**`, `*itálico*`, `~~riscado~~`, `` `código` `` | ênfases |
| `- item`, `1. item`, `- [ ] tarefa` | listas e checklists (marque direto na visualização) |
| `> citação`, `---`, ```` ``` ```` | citação, separador, bloco de código |
| `[texto](https://…)` ou o link solto | link |

### Nota de detalhes de uma tarefa
No menu **⋯** de uma tarefa ou evento: **Criar nota de detalhes** (nasce com o texto da tarefa como título e as mesmas tags) ou **Ligar a uma nota existente…** (com busca). A linha ganha um atalho **📄 nota** que abre a nota; o **‹ voltar** do editor retorna ao dia. Dentro da nota aparece a tarefa ligada. Ao migrar (`>`) ou agendar (`<`), a nota acompanha a tarefa. Apagar a tarefa não apaga a nota; apagar a nota só desfaz a ligação.

### App no Android e offline
**Instalar:** abra o site no **Chrome do Android** → menu **⋮** → **Instalar app** (ou "Adicionar à tela inicial"). Ele ganha ícone próprio, abre em tela cheia e se atualiza sozinho.
- **Segurar o ícone:** atalhos **Nova tarefa** e **Nova nota**.
- **Compartilhar → Tome Nota!** em qualquer app (navegador, YouTube…): o link/texto vira uma nota.
- **Offline:** o app abre e você lê e escreve normalmente sem internet. Tudo fica salvo no aparelho e é enviado quando a conexão volta (indicador "offline · N pendentes" no topo).
- **Conflito:** se a mesma nota for editada offline aqui e, nesse meio tempo, em outro aparelho, a versão do servidor fica e a deste aparelho vira uma cópia "(conflito)". Nada se perde. Tarefas: vale a última alteração.
- Precisam de internet: conta (senha, 2FA), mudar dias úteis/feriados.
- **Sair** apaga a cópia local do aparelho (avisa se ainda houver alterações não enviadas).

### Exportar (para guardar ou usar com o Claude)
**Índice → Exportar ↓**: escolha o conteúdo (notas e/ou tarefas e eventos), uma tag e o período (tudo, 7 dias, 30 dias, este mês, este ano ou personalizado). **Baixar .md** gera um arquivo Markdown; **Copiar** põe o mesmo texto na área de transferência, pronto para colar numa conversa com o Claude ou subir num Projeto no claude.ai. Tarefas migradas (`>`) e agendadas (`<`) ficam de fora para não duplicar.

### Dias úteis
"Amanhã" (`@amanhã` e o botão **→ amanhã**) vai sempre para o **próximo dia útil**. Em **conta → Dias úteis** você escolhe os dias da semana úteis (padrão: seg–sex) e adiciona os feriados oficiais da **Baixa Saxônia (Niedersachsen)** do ano. No topo de cada dia: **marcar como dia não útil** (com nome, ex.: "férias") ou **tornar dia útil** (ex.: um sábado de trabalho). Datas explícitas (`@sáb`, `@25/12`) valem como escritas.

### Aparência
Em **conta → Aparência**: **Automático** (segue o modo claro/escuro do aparelho), **Claro** ou **Preto** (fundo preto puro, bom para telas OLED). Fica salvo em cada navegador.

### Abas
No computador ficam no topo; no celular, embaixo, com ícones.
- **Índice**: busca em tudo + **Pendentes** (tarefas abertas até hoje, a em andamento primeiro, atrasadas em destaque) + coleções (tags) + notas fixadas + resumo do futuro.
- **Dia**: o daily log, com a faixa da semana para pular de dia (hoje destacado, dias não úteis apagados). Ordem: importantes (`*`) primeiro, depois agrupado por #tag em ordem alfabética (sem tag por último; a tag do grupo não se repete em cada linha), notas no fim.
- **Futuro**: o Future Log, por mês. Sem `@data`, o que você digita ali vai para o próximo mês.
- **Notas**: o caderno. Título + texto em **Markdown** (abre formatada; toque no texto para editar), salva sozinho, `#tags`, links clicáveis, fixar. No topo, a lista automática de todas as tags das notas: clique numa para filtrar (de novo, ou em "todas", para limpar).

**Atalhos:** `n` nova anotação · `/` focar entrada · `[` `]` dia anterior/próximo · `t` hoje · `f` futuro · `a` notas · `i` ou `p` índice · `?` lista de atalhos

## Stack (tudo grátis)

- **Frontend:** Vite + JS puro (sem framework). PWA instalável, com cópia local (IndexedDB) e fila de sincronização para funcionar offline (`src/store.js`, `public/sw.js`). Hospedado no **Cloudflare Pages** (grátis, funciona com repo privado).
- **Backend:** **Supabase** (Postgres + Auth). O plano gratuito é suficiente para uso pessoal.
- **Segurança:**
  - Login com e-mail + senha e **2FA opcional** (código de app autenticador), na página **conta**.
  - Com 2FA ativo, o próprio banco recusa sessões que não digitaram o código (`supabase/002_mfa.sql`).
  - **Row Level Security** no Postgres: cada linha pertence a um `user_id` e o banco só devolve as linhas do usuário logado. A `anon key` no frontend é pública por design; sem login ela não acessa nada.
  - Cadastro público desligado: só você entra.
  - CSP e headers de segurança em `public/_headers`.

## Setup (~10 min)

### 1. Supabase
1. Crie um projeto em https://supabase.com (plano Free).
2. **SQL Editor** → cole e rode `supabase/schema.sql`. (Projeto já existente? Rode só os arquivos novos, em ordem: `002_mfa.sql`, `003_notes.sql`, `004_bujo.sql`, `005_workdays.sql`, `006_task_notes.sql`, `007_doing.sql`, `008_moved_to.sql`.)
3. **Authentication → Users → Add user → Send invitation** com seu e-mail.
4. **Authentication → Sign In / Providers**: desative *Allow new users to sign up*.
5. **Authentication → URL Configuration**: em *Site URL*, coloque a URL do Cloudflare Pages (ex.: `https://tomenota.pages.dev`). Adicione `http://localhost:5173` em *Redirect URLs* para desenvolvimento.
6. Copie *Project URL* e *anon public key* (Project Settings → API).

### 2. Local
```bash
cp .env.example .env   # preencha as duas variáveis
npm install
npm run dev
```

### 3. Cloudflare Pages
1. https://dash.cloudflare.com → Workers & Pages → Create → Pages → conecte o repositório.
2. Build command: `npm run build` · Output: `dist`
3. Environment variables: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

> Obs.: projetos Supabase Free são pausados após 7 dias sem uso. Basta reativar no painel (os dados ficam). Usando todo dia, isso não acontece.
