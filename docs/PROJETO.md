# Forja de Heróis 5e / Anão Velho — documento do projeto

Leia este arquivo primeiro ao abrir uma conversa nova sobre o projeto. Ele resume o que existe, como funciona
e o que ainda falta. (O formato dos arquivos de dados está em `docs/SCHEMA.md`.)

## O que é

Aplicativo de criação e gestão de personagens de D&D 5ª edição, em português, feito para a mesa do usuário
(campanha **Curse of Strahd / Maldição de Strahd**). Existe em duas formas que usam **o mesmo código**:

| Forma | Como roda | Onde ficam os dados |
|---|---|---|
| **Desktop** ("Forja de Heróis 5e") | Electron, executável Windows em `dist\Forja de Herois 5e-win32-x64\` (atalho na Área de Trabalho) | `localStorage` do aplicativo (chave `forja5e_v2`) |
| **Site "Anão Velho"** | Páginas estáticas no GitHub Pages + Supabase (login, banco e imagens) | Banco Supabase (tabelas `profiles`, `campaigns`, `campaign_members`, `characters`) |

O código detecta o modo: se `js/config.js` tiver `SUPABASE_URL` e o app **não** estiver dentro do Electron, entra no modo site.

## Conteúdo

499 magias · 45 raças (inclui Dhampir, Hexblood e Renascido de Curse of Strahd) · 14 classes (inclui Artífice e Caçador de Sangue) ·
120 subclasses · 39 antecedentes (mais a opção "Outro") · 75 talentos · ~46 monstros de referência · regras rápidas e condições.
Descrições são **resumos escritos de memória** (não o texto dos livros). Caçador de Sangue e livros menos comuns merecem conferência.

## Funcionalidades

- Criação guiada: raça/sub-raça, antecedente (ou "Outro"), classe/subclasse, atributos (compra de pontos, arranjo padrão ou manual), perícias, especialização, magias, equipamento.
  Ficha nova nasce como **rascunho** (`c.draft = true`): aparece a tag "Em criação", uma barra de passos no fim de cada aba de criação (Anterior/Próximo) e o botão **"Criar ficha"** (no topo e no último passo). Se faltar algo, abre a lista de pendências antes de confirmar ("Criar assim mesmo" é permitido). Fichas antigas não têm `draft`.
- **Pendências:** `pending(c, d)` devolve `{tab, msg, sec}`; `sec` é o `data-sec` do quadro (id, raca, bg, sub, grp0…, attr, asi, skills, cantrips, spells). O botão "⚠ N pendências" abre uma lista clicável; clicar leva à aba, rola até o quadro e pisca o destaque. Quadros com pendência ficam contornados em dourado com o aviso dentro, e as abas mostram um número.
- **Magias na escolha:** cada magia mostra escola · dano numa linha curta e um botão "i" que abre a descrição completa logo abaixo (com botão "Escolher"), uma por vez — funciona no toque.
- Descrições ao passar o mouse em quase tudo (raças, classes, magias, talentos, armas, armaduras, recursos, resistências, abas, dados).
- Ficha "Em Jogo": PV, dano/cura, PV temporários, condições, exaustão, concentração (com teste automático ao tomar dano), espaços de magia, recursos, descansos, inspiração.
- Rolagem de dados com animação (dados com formato próprio, crítico dourado, falha vermelha, vantagem/desvantagem com Shift/Ctrl), **bandeja de dados** para montar rolagens (ex.: 2d6 + 1d4 + 3) e histórico.
- **Imagem do personagem** (retrato), reduzida automaticamente, mostrada na lista, no topo da ficha e na aventura.
- **Imagem da campanha** (`a.image`, clicar no brasão da aventura): aparece no topo da campanha, na lista lateral e na barra do celular. No site, só o mestre troca.
- Subida de nível com assistente (PV média/rolado, subclasse, aumento de atributo ou talento).
- **Fichas de NPC** (`c.npc = true`): seção própria "NPCs" na barra lateral (+ Novo NPC) e caixa "Ficha de NPC" na Identidade. Não entram no grupo da campanha. No site só o mestre vê (ficam sem `campaign_id`, então o banco não as entrega aos jogadores).
- **Excluir ficha:** botão de lixeira no topo da ficha (e o antigo no fim do quadro Identidade).
- **Capítulos e locais** na campanha (`a.parts = [{id, name, kind: cap|local, notes, refs: [ids de fichas]}]`): o mestre cria, renomeia, reordena e exclui divisões e coloca fichas de personagens e NPCs em cada uma; clicar na ficha abre. Jogadores veem as divisões e só as fichas que já podem ver.
- **Documentos da campanha** (só no site): o mestre envia vários arquivos (JPG, PNG, WebP, GIF, PDF; até 50 MB; imagens grandes são reduzidas para 2400 px). Chegam **ocultos**; o botão de visibilidade abre "Quem vê": Oculto / Todos da campanha / Só estes jogadores (+ nome e capítulo/local opcional). Jogadores veem só o que foi liberado para eles e recebem aviso em tempo real. Tabela `documents` + bucket privado `docs` (caminho `campanha/uuid-nome`), regras no banco (`can_see_doc`).
- **NPCs em cena:** na divisão (capítulo/local), botão "Mostrar NPCs" (todos os NPCs dela) ou o olho em cada NPC; na ficha do NPC, botão "Mostrar". Guarda em `a.scene = {at, title, items: [{id, name, portrait, sub, desc}]}` só o que é público (nome, retrato, raça e o campo "Descrição para os jogadores" = `c.pubDesc`). Para os jogadores aparece o quadro "Em cena" e uma janela "O mestre está mostrando…" quando muda. "Ocultar todos" limpa.
- Aventuras/campanhas: grupo, teste em grupo, iniciativa com ordem de turnos, monstros/NPCs com ataque, descanso em grupo, anotações.
- Importar/exportar JSON (personagem ou backup completo).
- **Celular e tablet:** abaixo de 1100 px aparece uma barra superior com "Fichas" (lista de personagens/campanhas) e "Dados" (bandeja e ficha rápida), que abrem como gavetas; o painel de dados vira gaveta à direita. Abaixo de 860 px a lista lateral também vira gaveta, a página inteira rola, as abas ficam grudadas no topo e roláveis na horizontal. Abaixo de 600 px: cabeçalho compacto, campos em uma coluna, botões com área de toque maior, grupo da aventura em cartões, janela de rolagem na largura da tela. Dicas: um toque mostra, tocar fora esconde.
- **Site**: cadastro **sem confirmação por e-mail** (a conta é criada e já entra; decisão do usuário em 06/12/2026), login, campanhas separadas, mestre (admin) vê e edita tudo, jogador vê só os próprios personagens e as campanhas em que entrou. **Só o mestre libera subida de nível.**

### Mesa de jogo (v2.7)

- **Campanha em abas:** Mesa (cena, pedido de teste, painel do mestre, iniciativa, monstros), Mapa, História (capítulos/locais, diário, documentos, anotações do mestre) e Rolagens.
- **Marcadores** (`tokHtml`, `tokOf`): círculo com retrato e nome, na cor da classe (monstros com borda dupla, NPC com anel roxo). Usados na cena, iniciativa, painel, pedidos, rolagens e mapa.
- **Alvo do mestre:** "Grupo", "Em cena" ou "Grupo + cena" — vale para o teste em grupo, a iniciativa e os descansos. A cena aceita qualquer ficha (jogador ou NPC).
- **Divisões (capítulo/local):** botões "Em cena" (põe todos dali em cena), "Iniciativa" (rola e insere na ordem) e "Mapa" (põe os marcadores no local ligado à divisão).
- **Iniciativa para os jogadores:** veem a ordem, a vez e a rodada; monstros e NPCs aparecem só com estado (Ileso, Ferido, Muito ferido, Caído). Cada item guarda `o.t` (marcador) e `o.st` (estado), atualizados pelo mestre (`syncCombat`). Jogador recebe aviso "É a sua vez".
- **Pedido de teste (site):** `a.req = {id, test, label, dc, showDc, targets}`; o jogador vê janela/faixa com o botão de rolar já com o bônus; o resultado volta em tempo real com ✓/✗ contra a CD (a CD fica escondida se "Mostrar a CD" estiver desligado).
- **Rolagens da campanha (site):** toda rolagem feita numa ficha da campanha (ou na tela da campanha) vai para a tabela `rolls`. Jogador pode ligar "Rolagem secreta" (só o mestre vê); as do mestre são secretas por padrão. O banco guarda as 300 últimas por campanha.
- **Diário:** `a.journal = [{id, at, title, part, text, shared}]`; entrada começa só do mestre, o cadeado libera para os jogadores.
- **Mapas:** `a.maps = [{id, at, name, img|doc, shown, marks:[{id,name,part,x,y,shown}], toks:[{...marcador, x, y}]}]` (x/y em %). Mestre: "+ Local", "+ Marcador", "Grupo aqui", arrastar para mover, tocar para editar, zoom. No site a imagem vai para Documentos e é liberada junto com o mapa. Jogadores só olham.
- **Privacidade (site):** `advSplit`/`advMerge` em cloud.js separam o que é só do mestre — anotações da aventura e das divisões, diário oculto, mapas e locais ocultos, CD de pedido escondida — na tabela `campaign_secrets` (só o mestre lê). A tabela `campaigns`, que os jogadores leem, fica só com o público.
- **Menus que rolam para o lado** (`markHScroll` em ui-play.js, chamado no fim de `render()`): abas da ficha, números do cabeçalho, ícones da campanha e tabelas largas ganham a seta ‹ › (classes `hs-l`/`hs-r`); tabelas usam esmaecimento na borda. Ao adicionar um menu novo que rola para o lado, incluir o seletor em `HS_SEL`.
- **Celular:** barra fixa embaixo (Em jogo, Perícias, Magias/Ataques, Campanha, Dados); tabelas de ataques e magias viram cartões; tocar no nome de uma magia abre a descrição; resumo de uma linha em cada magia pronta; folha "Ficha" em 3 colunas.

## Estrutura de arquivos

```
index.html            página única (desktop e site)
main.js               processo principal do Electron
css/style.css         tema gótico (Cinzel, Cinzel Decorative, Crimson Pro em fonts/)
js/data/*.js          dados (core, icons, classes, classes-extra, sub-a/b/c, races, backgrounds, feats, spells-*, lore)
js/engine.js          regras: blankChar, migrateChar, calc (números da ficha), spellInfo, descansos
js/ui-core.js         estado S, save/load, tooltips, dados e animação, barra lateral, cabeçalho, painel direito
js/ui-build.js        abas de criação (Origem, Classe, Atributos, Perícias, Equipamento) e FORM
js/ui-sheet.js        abas Magias, Traços, Progressão, Em Jogo, Ficha
js/ui-levelup.js      assistente de subida de nível
js/ui-adv.js          tela de aventura/campanha
js/cloud.js           modo site: login, sincronização com Supabase, permissões (mestre x jogador), dados só do mestre, rolagens da campanha
js/ui-play.js         mesa de jogo: marcadores, alvo (grupo/em cena), pedidos de teste, rolagens, diário, mapas, barra de baixo do celular
js/ui-barovia.js      aba Barovia da campanha: dias em Barovia (manhã/tarde/noite) e leitura de Tarokka
sw.js                 service worker (instalar como aplicativo; rede primeiro, cópia só sem internet; Supabase nunca passa por ele)
manifest.webmanifest  manifesto do aplicativo instalável (nome, ícones, cores)
js/config.js          URL e chave pública (anon) do Supabase — vazio = só modo local
js/vendor/supabase.js biblioteca supabase-js (UMD), servida localmente por causa da CSP
supabase/schema.sql   tabelas, regras de segurança (RLS) e gatilhos do banco
tools/validate.js     valida os arquivos de dados (`node tools/validate.js` → termina com OK)
tools/enviar.js       envia arquivos para a campanha sem navegador (`node tools/enviar.js <campanha> <arquivo|entrega/>`)
supabase/functions/claude-upload/index.ts  função do Supabase que recebe esses arquivos (segredo UPLOAD_SECRET)
entrega/             pasta local (fora do git) onde o mestre solta arquivos para o Claude enviar
docs/                 este documento e o SCHEMA.md
```

### Convenções do código

- HTML/CSS/JS puro, scripts globais (sem módulos), tudo redesenhado por `render()`.
- Eventos delegados: `data-act` → `ACT[nome](el, c, ev)`, `data-ch` → `CH[nome]`, `data-form` → `FORM[nome]`. Devolver `false` evita `save(); render()`.
- `data-text="caminho"` grava texto no personagem; `data-roll="1d20+5" data-label data-who data-kind data-dmg data-dt` rola dados.
- Tooltips: `tip(html)`, `tipText(título, texto, sub)`, `tipBox(...)`; `data-spell="Nome"` para magias.
- `data-keep="chave"` preserva rolagem/valor de campos entre redesenhos.
- `save()` grava no `localStorage`; no modo site, `cloud.js` intercepta e envia ao Supabase (com atraso de ~1 s).

## Como testar, validar e empacotar (desktop)

```powershell
node tools/validate.js          # dados — precisa terminar com OK
npm start                       # abre o app em modo de desenvolvimento
npm run build                   # gera dist\Forja de Herois 5e-win32-x64 (feche o app antes)
```

Teste no navegador: qualquer servidor estático na pasta do projeto (ex.: `npx serve .`) e abrir `http://localhost:PORTA/`.
Sem `js/config.js` preenchido, o navegador usa o modo local.

## Site "Anão Velho" (Supabase + GitHub Pages)

- Repositório GitHub: ver a seção "Estado atual" abaixo.
- Banco: rodar `supabase/schema.sql` no SQL Editor do projeto Supabase. Depois, tornar o mestre admin:
  `update public.profiles set is_admin = true where email = 'EMAIL_DO_MESTRE';`
- Em *Authentication → URL Configuration*, colocar a URL do GitHub Pages como **Site URL** e em **Redirect URLs** (para o link de confirmação de e-mail voltar ao site).
- Confirmação por e-mail: **desligada** (*Authentication → Sign In / Providers → Confirm email*), a pedido do usuário. E-mail só é usado em "Esqueci minha senha" (limite grátis: 2 por hora). Para religar, ligar a opção de novo — o site já mostra o aviso de confirmação quando o Supabase não devolve sessão no cadastro.
- `js/config.js` recebe a **Project URL** e a **anon public key** (são públicas por natureza; a segurança vem das regras RLS do banco).

### Como o Claude adiciona conteúdo pelo chat (NPCs, locais, capítulos, documentos)

O mestre pode pedir no chat "crie o NPC X no local Y" etc. O Claude grava direto no banco pelo **SQL Editor do Supabase** no Chrome do usuário (Browser 1; usuário já logado no painel; nunca digitar senha nem usar a chave secreta).
No SQL Editor não há usuário logado, e o gatilho `protect_character` deixa passar (pedidos do site continuam com todas as regras). O site do mestre recebe a mudança em tempo real.

- Escrever o SQL no editor com `monaco.editor.getModels()[0].setValue(...)` (javascript_tool) e clicar em **Run**; se aparecer "Potential issue detected" ou aviso de RLS, ler e confirmar/cancelar conforme o caso.
- Para conferir sem gravar: bloco `do $$ ... raise exception 'RESULTADO: ...' $$` (a exceção desfaz tudo e mostra os valores).
- **Novo NPC** (ficha completa, privada do mestre; `data` segue o formato de `blankChar()` em `js/engine.js`, campos ausentes são preenchidos ao abrir):
  ```sql
  insert into public.characters (id, owner, campaign_id, data, max_level)
  select 'npc_' || substr(md5(random()::text), 1, 10), id, null,
         '{"name":"Ismark Kolyanovich","npc":true,"race":"humano","cls":"guerreiro","level":5,"pubDesc":"Homem alto e cansado, de armadura gasta.","notes":"Segredos só do mestre"}'::jsonb, 20
  from public.profiles where is_admin order by created_at limit 1
  returning id;
  ```
  (Não pôr `campaign_id`: NPC com campanha ficaria visível para os jogadores.)
- **Novo capítulo/local** (e fichas dentro dele): acrescentar em `campaigns.data->'parts'`:
  ```sql
  update public.campaigns
  set data = jsonb_set(data, '{parts}', coalesce(data->'parts', '[]'::jsonb) ||
      '[{"id":"p_vallaki","name":"Vallaki","kind":"local","notes":"","refs":["npc_abc123"]}]'::jsonb)
  where name = 'Nome da campanha';
  ```
  Para pôr uma ficha numa divisão existente: `jsonb_set` no `refs` da divisão certa (ver `data->'parts'` antes).
- **Documento:** enviar o arquivo em *Storage → docs* na pasta da campanha (`<id da campanha>/`) e registrar em `public.documents` (`campaign_id, name, path, mime, size, visibility`). Começar com `visibility = 'none'` e deixar o mestre liberar, salvo pedido explícito.
- Avisar o mestre de que, se ele estiver editando a mesma campanha na hora, a última gravação vale (recarregar com ↻ antes de mexer).
- Ids: ver com `select id, name from public.campaigns;` e `select id, data->>'name' from public.characters where data->>'npc' = 'true';`

### Envio sem navegador (conector do Supabase + porta de arquivos)

Para o Claude mandar fichas, NPCs, capítulos, locais, observações e arquivos sem abrir o navegador:

1. **Conector do Supabase (MCP)** — dá ao Claude acesso ao banco do projeto `iptemigorbqukkdjuauw` (e só a ele).
   Já configurado nesta pasta do computador (escopo local, fica em `~/.claude.json`, fora do git):
   `claude mcp add --scope local --transport http supabase "https://mcp.supabase.com/mcp?project_ref=iptemigorbqukkdjuauw&features=database,docs,functions,storage,debugging"`.
   O mestre autoriza uma vez (login na conta Supabase dele, no navegador, pelo `/mcp` do Claude Code). O Claude nunca vê senha nem chave.
   Abrir as sessões do Claude **dentro da pasta do projeto** (`Criador de Personagens 5e`) para o conector aparecer.
   Com ele, tudo que antes ia pelo SQL Editor (seção acima) vai pelo `execute_sql` do conector, com os mesmos SQLs e as mesmas regras.
2. **Porta de arquivos** — a função `claude-upload` (pasta `supabase/functions/`), **publicada** pelo conector (`deploy_edge_function`) em 06/12/2026 com `verify_jwt = false`.
   Ela usa o `service_role`, que precisa de `select` em `campaigns` e `select, insert, delete` em `documents` (grants na parte de documentos do `schema.sql`; sem eles dá "permission denied for table campaigns").
   Arquivo do bucket não se apaga por SQL (`storage.protect_delete` barra): usar o painel (Storage → docs) ou o site.
   Só aceita pedidos com o cabeçalho `x-upload-secret` igual ao segredo `UPLOAD_SECRET` (Supabase → Edge Functions → Secrets).
   Grava no bucket `docs` em `<campanha>/<uuid>-<nome>` e cria a linha em `documents` com `visibility = 'none'`. Aceita png, jpg, webp, gif e pdf até 50 MB.
   A chave de serviço só existe dentro do Supabase (variável da própria função); nunca fica no repositório nem no computador.
3. **Script e pasta de entrega** — o mestre solta arquivos em `entrega/` e pede "envia a pasta de entrega para a campanha X".
   O Claude roda `node tools/enviar.js <id da campanha> entrega/`: cada arquivo que subiu vai para `entrega/enviados/` e o id do documento é impresso.
   O segredo fica em `.env.local` (`UPLOAD_SECRET=...`), ignorado pelo git, igual ao do Supabase.
   Para ligar um arquivo a um mapa ou divisão, usar o id impresso (`m.doc` / `part_id`) num `update` pelo conector.

Combinados: segredos nunca no repositório; NPC novo entra sem campanha; documento novo entra oculto; antes de mudança grande na campanha, guardar uma cópia (`select data from campaigns where id = ...`) num arquivo da pasta de entrega; lembrar que notas só do mestre ficam em `campaign_secrets` (formato de `advSplit` em cloud.js), não em `campaigns`.

### Regras de permissão (aplicadas no banco, não só na tela)

- `profiles.is_admin = true` → mestre: vê e edita todos os personagens e campanhas, cria campanhas, libera níveis.
- Jogador: vê/edita só os próprios personagens; vê as campanhas em que entrou (pelo código de convite) e os personagens dos colegas dessas campanhas (somente leitura).
- Nível: cada personagem tem `max_level` (coluna). Um gatilho no banco impede o jogador de gravar `data.level` acima de `max_level`.
  Só o mestre altera `max_level` (botão "Liberar nível" na ficha). O jogador então usa "Subir de nível" normalmente.
- Campanhas: só o mestre cria/edita (iniciativa, monstros, anotações). Jogador entra com o código de convite e escolhe qual personagem leva.

## Histórico de versões

- **1.x** — criador básico de personagens (Electron).
- **2.0.0** — "super aplicativo": 499 magias, 45 raças, 120 subclasses, tooltips, aventuras, iniciativa, ícones, tema gótico.
- **2.1.0** — descrições em quase tudo, nova animação dos dados, seletores em chips, concentração, bestiário, descanso em grupo, regras rápidas.
- **2.2.0** — bandeja de dados, retrato do personagem, modo site "Anão Velho" (login, campanhas, permissões).
- **2.3.0** — site otimizado para celular e tablet (barra superior, gavetas, abas roláveis, grupo em cartões).
- **Envio sem navegador** (sem mudar a versão do app) — conector do Supabase (MCP) configurado na pasta do projeto, função `claude-upload` (segredo `UPLOAD_SECRET`, documento entra oculto), `tools/enviar.js` e a pasta `entrega/` (fora do git, junto com `.env*`). Script testado contra um servidor falso local: envio, pasta `enviados/`, arquivo de tipo não aceito pulado e segredo errado recusado. Depois (06/12/2026) função publicada pelo conector (ACTIVE, versão 1), grants do `service_role` em `campaigns`/`documents` aplicados no banco e envio real testado: arquivo aceito, movido para `entrega/enviados/`, linha em `documents` com `visibility = 'none'` e objeto no bucket `docs`; linha de teste, cópia local e arquivo de teste no bucket apagados (o arquivo pelo painel, Storage → docs, porque o SQL não deixa).
- **2.12.0** — NPCs da barra lateral. **Rolagem**: `renderSide` guarda e devolve o `scrollTop` de `.side-scroll`, então clicar num NPC (ou em qualquer item) lá embaixo da lista não faz mais a barra pular para o topo. **Seção NPCs recolhível**: clicar no título "NPCs" abre e fecha a lista (`S.ui.npcOpen`, `ACT.npcSec`). **Caixas por lugar**: campo novo "Lugar" na ficha do NPC (`c.npcPlace`, aba Origem, com sugestões dos lugares já usados); na barra lateral os NPCs ficam em caixas por lugar, em ordem alfabética, com "Sem lugar" por último; cada caixa abre e fecha ao clicar (`S.ui.npcClosed`, `ACT.npcBox`), tem "+" para criar um NPC já naquele lugar e há "Abrir todas"/"Fechar todas" (`ACT.npcAll`). A caixa do NPC aberto fica sempre visível. O estado aberto/fechado é só do aparelho (localStorage); o lugar vai junto com a ficha para o Supabase (dentro de `data`, sem mudança no banco). Funções em ui-core.js: `npcSideHtml`, `npcPlaces`.
- **2.14.5** — **Gravação de fichas com retrato mais leve.** Os retratos ficam dentro da ficha (texto base64, 40–55 KB nos maiores), então cada gravação enviava o retrato e o servidor devolvia a ficha inteira de novo (`.select()`). Agora o insert/update de `characters` pede de volta só `owner,campaign_id,max_level,updated_at` (`META_COLS`, em cloud.js): metade do tráfego a cada gravação. **Retratos novos em WebP** (`shrinkImage`, app.js): 360×360 a 0,8, 30–45% menores que o JPEG antigo (testado com 5 retratos: 34→20, 50→35, 43→28, 37→21, 39→25 KB); navegador sem WebP cai para JPEG 0,8. Medido nos registros do Supabase: cada pedido leva ~0,4 s de base no servidor, então o tamanho é o que dá para cortar. Retratos já salvos continuam como estão.
- **2.14.4** — **Cura pelas Mãos com botão "Curar"** (aba Em Jogo, paladino): antes era só um contador de 1 em 1 e a cura não ia para os PV. Agora uma janela pergunta quantos PV curar (sugere o que falta), e há três opções: "Em mim" (desconta da reserva e soma aos PV), "Em outra pessoa" (só desconta; o alvo soma na ficha dele) e "Curar doença/veneno (5)". Não deixa gastar mais que a reserva.
- **2.14.3** — **Descanso curto explica a cura**: pela regra ele não cura sozinho (cura vem do botão "Dado de Vida", 1dX + CON por dado). O aviso agora diz isso e quantos Dados de Vida restam, ou que eles voltam no descanso longo, ou que os PV já estão cheios. Avisos longos ficam mais tempo na tela (até 9 s).
- **2.14.2** — Nova condição **Queimado** (regra da casa, pedido do mestre): 1d4 de fogo no início de cada turno, ou o que o efeito indicar; uma ação apaga, assim como água ou ser coberto.
- **2.14.1** — **PV pela média sempre disponível** ao subir de nível: antes, depois de clicar em "Rolar" a média ficava travada (Annelise e Lucien rolaram baixo e não puderam escolher a média). Agora a média pode ser escolhida a qualquer momento e o dado continua rolando só uma vez por nível (`c.lvlRoll`). **Trava no banco** (`protect_character`): UPDATE que encolhe uma ficha de mais de 8000 caracteres para menos de 25% do tamanho é recusado para qualquer usuário (caso real 20/12, 21:23: aba do mestre aberta às 18:46 com código anterior à 2.13.3 apagou a Annelise ao liberar o nível 2; restaurada pelo `character_history`). A troca de versão também tira dos aparelhos o `cloud.js` antigo guardado com `?v=2.14.0` (a 2.13.3 mudou o arquivo sem trocar a versão).
- **2.14.0** — abre mais rápido no celular e no app instalado. O service worker conferia os 32 arquivos com o servidor a cada abertura (`no-cache`), o que, com sinal fraco, segurava a tela. Agora: scripts e CSS vão com `?v=<versão>` no index.html e saem direto do cache do aparelho; fontes também; a página vem da rede, mas se demorar mais de 2,5 s abre a cópia guardada; imagens e o resto abrem da cópia e se atualizam por trás; na instalação o SW já guarda todos os arquivos (lista tirada do próprio index.html e do CSS). `preconnect` ao Supabase adianta a conexão. **A cada versão: mudar package.json e rodar `node tools/versao.js`** (carimba `?v=`, `APP_VERSION` e o nome do cache). Testado no Chrome com servidor local: 2ª abertura com 0 bytes baixados (34 arquivos via SW), versão nova pega já na primeira recarga, sem erros. O navegador embutido do app Claude bloqueia service worker, por isso o teste foi no Chrome.
- **2.13.3** — **Causa real das fichas em branco** (Lucien do Kauã, 2 vezes em 20/12): ficha com retrato (~40 KB) passa do limite do tempo real do Supabase e o aviso chega com o registro sem os campos grandes (sem `data`); `onRemoteChar` montava `migrateChar({id})` = ficha em branco "Novo personagem" e a aba depois gravava isso no servidor. Agora `onRemoteChar` e `onRemoteCamp` ignoram aviso sem `data` e buscam a linha completa com `select`. Também no banco: tabela `character_history` + gatilho `character_backup` (cópia antes de excluir, antes de encolher <60% e a cada 10 min; 50 cópias/90 dias; só o mestre lê). A cópia restaurou o Lucien (mxwd6t86g68nl) em 20/12.
- **2.13.2** — Fichas protegidas contra aba antiga. Caso real (20/12): a ficha do Lucien (jogador Kauã) foi sobrescrita por uma versão em branco de 1h30 antes, gravada por uma aba do mestre que tinha ficado parada; o celular do jogador ainda tinha a ficha e regravou. Agora `Cloud.meta[id].at` guarda o `updated_at` (preenchido pelo gatilho `protect_character`) e o UPDATE só vale com `.eq('updated_at', at)`; se nada for atualizado, `charConflict` busca a versão do servidor, troca a local e avisa que a mudança daqui não foi gravada.
- **2.13.1** — Lista de armas (aba Equipamento, `.wtable`) no celular em pé: a tabela de 5 colunas passava da largura da tela e o ✕ de excluir ficava fora, só dava para apagar virando o celular. Agora, com até 600 px, cada arma vira um bloco: nome e ✕ (40 px) na primeira linha, bônus, atributo e "duas mãos" embaixo (CSS no fim de style.css).
- **2.13.0** — Capítulos e locais (aba História) **só para o mestre**: antes os jogadores viam os nomes das divisões e as fichas de personagem em cada uma. Agora `advSplit` guarda a lista inteira em `campaign_secrets.data.parts` (nomes, fichas e anotações) e manda `parts: []` em `campaigns`; `advMerge` usa `sec.parts` quando existe e, para dados antigos, ainda junta `partNotes`. `partsCard` não aparece para jogadores. Na gravação os segredos vão **antes** da parte pública e, se falharem, a parte pública não é gravada (os capítulos não se perdem). Botão **+ Grupo** em cada divisão (`ACT.advPartGroup`): coloca todos os personagens do grupo da campanha ali, para usar **Iniciativa** e rolar a de todos (PJs e NPCs) de uma vez. Cópia dos capítulos antes da mudança em `dados-supabase/backup-capitulos-antes-v2.13-2026-12-20.json`.
- **2.12.1** — Abertura mais rápida no site com login. `cloudLoad` buscava perfis, fichas, campanhas e jogadores juntos, mas depois segredos do mestre, rolagens e documentos um de cada vez: 4 idas e voltas seguidas ao Supabase (medido: 0,25 a 0,6 s cada). Agora as 7 consultas saem numa leva só (`Promise.all`); `campaign_secrets` é pedido para todos, mas a regra `secrets_admin` (RLS) só devolve linhas ao mestre e o resultado só é usado se for mestre. `loadDocs` não é mais chamado no carregamento (continua ao trocar de campanha). Corrigido também o erro `mapFit` ao redimensionar antes de carregar (S ainda nulo).
- **2.11.0** — fluxo de criação mais claro. **Início** (`S.ui.view = 'home'`, `renderHome` em ui-core.js): primeira tela de quem ainda não tem ficha pronta (e item "Início" no topo da barra lateral e na barra de baixo), com "Criar personagem", "Continuar a criação" dos rascunhos (com barra de progresso), personagens prontos e campanhas. Não existe mais rascunho criado sozinho no login (era a origem das fichas "Novo personagem" vazias); `S.chars` pode ficar vazio e `fixView()` leva ao Início quando a ficha aberta some. "Criar personagem" abre uma janela que explica os passos e pergunta o nome (`FORM.newChar` em app.js). Em criação: as abas viram os passos numerados (só Origem → Equipamento; as abas de jogo aparecem depois de "Criar ficha"), faixa "Personagem em criação" com progresso e status de gravação (`draftBanner`), barra de baixo do celular vira Início · Voltar · Próximo/Criar ficha · Dados. **Aviso ao sair** de um rascunho próprio sem "Criar ficha" (trocar de ficha, campanha, Início, novo personagem, entrar em campanha, sair da conta): janela "está inacabado" com "Sair e terminar depois" ou "Continuar criando"/"Criar ficha agora" (`leaveGuard`, `LEAVE_ACTS`, `ACT.leaveGo`). O botão voltar do navegador não passa pelo aviso. **Gravação**: no site, trocar de aplicativo, bloquear a tela ou fechar a aba grava na hora o que estava pendente (`visibilitychange`/`pagehide` em cloudStart), porque no celular o `beforeunload` não dispara. **Gaveta ⓘ**: raças, classes, subclasses e antecedentes têm um ⓘ à direita que abre logo abaixo uma gaveta com a descrição, sem escolher nada, com "Escolher" e "Fechar" (`pickCell`, `ACT.pickInfo`, `S.ui.info` em ui-build.js); funciona também com a subclasse ainda bloqueada pelo nível. Tooltip ao passar o mouse continua no computador.
- **2.10.0** — base da ficha travada depois de "Criar ficha": raça (e sub-raça, bônus, talento/truque racial), antecedente, classe, subclasse já escolhida, método e valores de atributos, perícias de classe/raça/antecedente e "descer nível" (`BASE_ACT`, `BASE_CH`, `isBaseCtl` em ui-core.js). As listas mostram só a escolha feita; uma barra no topo das abas Origem, Classe, Atributos e Perícias tem o botão "Editar base" (pede confirmação, `S.ui.editBase`) e, editando, "Concluir". Continuam livres: nome, retrato, tendência, anotações, especializações, escolhas de característica (estilo de luta, invocações…), equipamento, magias e "subir de nível". Clique/troca barrados também em `baseBlocks` (app.js), não só na tela.
- **2.9.4** — personagem sem nenhuma magia (classe, subclasse ou raça) não mostra mais a aba Magias, nem na barra de baixo do celular (lá aparece "Ataques"); `hasMagic(c, d)` em ui-core.js. Quando a magia chega (ex.: Cavaleiro Arcano no 3º nível), a aba volta sozinha.
- **2.9.3** — mapa em tela cheia ganhou o botão "Dados" na barra de cima: abre o painel de Dados (rolagens, ataques, perícias) por cima do mapa; tocar fora ou voltar fecha.
- **2.9.2** — app instalado nunca usa arquivo velho: o service worker pede cada arquivo com `cache: no-cache` (antes o cache de 10 min do GitHub Pages podia servir a versão anterior logo depois de publicar; cache renomeado para `anao-velho-v2`). Número da versão aparece no fim da lista de fichas e em "Sobre" (`APP_VERSION` no topo de ui-core.js: **atualizar junto com package.json a cada versão**). Tela cheia do mapa conferida de novo como jogador simulado (funciona com o código da 2.9.1).
- **2.9.1** — jogador consegue pôr o mapa em tela cheia (`mapFull` entrou em `READ_OK`; antes a trava de permissões barrava). PV ao subir de nível: rolar vale uma vez só — o dado aparece na tela como rolagem normal (`doRoll`, vai para o registro da campanha), fica guardado na ficha (`c.lvlRoll = {L, v}`) e os botões travam, então trocar para a média, rolar de novo ou fechar e abrir a janela não muda o resultado. A rolagem aparece por cima das janelas (`#rollpop` z-index 1100).
- **2.9.0** — instalar como aplicativo: `sw.js` (rede primeiro; a cópia guardada só é usada sem internet, então nunca fica versão velha; não guarda nada do Supabase) registrado em app.js só em http/https (não no Electron); botão "Instalar como aplicativo" na lista de fichas (some quando já instalado) que usa o pedido de instalação do Chrome/Edge ou mostra o passo a passo (iPhone: Safari → Compartilhar → Adicionar à Tela de Início). Campanha ganhou a aba **Barovia** (js/ui-barovia.js): contador de dias com manhã/tarde/noite (`a.clock`, público; aparece no topo da campanha para todos) e **leitura de Tarokka** (`a.tarokka`): o mestre tira 3 cartas do baralho comum (Tomo, Símbolo Sagrado, Espada Solar) e 2 do alto baralho (Aliado, Strahd), sem repetir; pode trocar uma carta, escreve o texto de cada uma e revela uma a uma. Cartas não reveladas ficam em `campaign_secrets` (`advSplit`/`advMerge`): o jogador recebe só as reveladas, que viram com animação. O texto de cada carta é do mestre (o site não traz a tabela de locais do livro). Ficha: "Dons Sombrios" na aba Traços (`c.darkGifts`, texto livre). Abas da campanha cabem em 375 px.
- **2.8.5** — mapa: local/marcador criado no ponto exato do toque (posição lida no pointerdown; antes o teclado do celular fechando ao tocar no mapa mudava o tamanho dele antes de ler a posição) e o tamanho do mapa ignora o teclado (`MAP_VH`); ao arrastar, mantém o ponto onde o dedo pegou o alfinete (sem pulo).
- **2.8.4** — número do nível (aba Classe) centralizado na bolinha. Mestre na ficha de um jogador: o botão vira "Liberar nível N" e abre um resumo sem escolhas (PV pela média, características, outras mudanças, magias e o que o jogador vai escolher) com o botão de liberar; o personagem não sobe, só o jogador sobe e escolhe (`masterGrants`, `levelBtnLabel` em cloud.js; `lvlUp.preview` em ui-levelup.js). Corrigido: ao confirmar o nível a vida ganha não é mais somada duas vezes (`play.max`).
- **2.8.3** — mapa: altura do quadro medida em JS (`mapFit`, desconta barra de cima e de baixo; antes usava vh, que no celular é maior que a área visível) para o mapa comprido caber inteiro em 100%; botão "Tela cheia" (`S.ui.mapFull`, classe `map-full` no body; o voltar sai dela). Painel Dados do jogador mostra sempre o personagem dele, também na campanha e olhando outra ficha. PDF: desenho a 2–3× a densidade da tela (limite de 14 milhões de pixels por página), pinça com dois dedos e zoom até 500% redesenhando nítido sem apagar a página. Imagens enviadas só são reduzidas acima de 6 MB (máx. 4000 px, JPEG 92%); PDFs nunca são alterados.
- **2.8.2** — PDF dentro do app também no Android: quando o navegador não tem leitor de PDF (`navigator.pdfViewerEnabled` falso), usa o pdf.js 6.5.438 (Mozilla, Apache-2.0, build legacy) em `js/vendor/pdfjs/` (carregado só ao abrir um PDF, por `import()`; módulos renomeados para .js para não depender do tipo .mjs do servidor). Páginas desenhadas conforme se rola, zoom − / + até 300%, botão "Abrir fora". Código em cloud.js (`pdfView`, `pdfLayout`, `pdfPage`).
- **2.8.1** — botão "voltar" do celular/navegador não sai mais do site: cada tela (ficha + aba, campanha + aba) é um passo no histórico, e janelas, painel de Dados e lista de fichas abertos também; voltar fecha o que está aberto ou volta à tela anterior. O endereço guarda a tela (`#f/<ficha>/<aba>` ou `#c/<campanha>/<aba>`), então recarregar mantém a tela e dá para mandar link. Código no fim de ui-play.js (`navSync`, chamado no fim de `render()` e quando janelas/gavetas mudam; não mexe no endereço se ele tiver token de login do Supabase).
- **2.8.0** — painel Dados: dados, ataques (armas), magias roláveis, testes de atributo e resistência, perícias e o histórico recolhível no fim (`quickSheet`, `readySpells`); mapa: marcador cai onde se toca (só "Grupo aqui" num local fica abaixo do alfinete), em 100% o mapa inteiro cabe na tela (proporção em `MAP_AR`, CSS `--ar`/`--z`), pinça com dois dedos para zoom; "Quem vê" do documento com cartões; PDF abre dentro do app quando o navegador sabe mostrar PDF (`navigator.pdfViewerEnabled`: computador e iPhone; no Android continua abrindo fora; CSP `frame-src blob:`); jogador vê das fichas dos outros só nome e imagem (`peekOnly` em cloud.js: ficha, cartão do grupo, vida na iniciativa, lista lateral); NPCs e monstros com retrato 22% maior.
- **2.7.3** — vida: ficha em criação fica sempre com PV cheio (antes nascia abaixo do máximo quando a CON ou a classe mudavam depois); quando o máximo sobe (nível, CON), a vida atual ganha a mesma diferença (`play.max` em `playState`).
- **2.7.2** — ficha ainda em criação (ex.: primeiro login do jogador) abre em Origem, mesmo que a última aba usada fosse "Em jogo"; na barra de baixo do celular, "Em jogo" vira "Criação" enquanto a ficha não for criada (`draftStartTab` em ui-core.js).
- **2.7.1** — celular: linhas de iniciativa e monstros sem estourar a tela; nomes dos marcadores no mapa sem se sobrepor (primeiro nome, alternando em cima/embaixo; no celular aparecem com zoom); tabela de atributos em cartões; nome do personagem em duas linhas; nomes de magia sem corte; seta dourada (‹ ›) e "empurrãozinho" nos menus que rolam para o lado, e a aba ativa sempre à vista.
- **2.7.0** — mesa de jogo: marcadores de personagem, alvo "em cena", divisões para cena/iniciativa/mapa, pedidos de teste, rolagens da campanha em tempo real, iniciativa visível aos jogadores, painel do mestre em cartões, diário, mapas com locais e marcadores, dados só do mestre separados no banco; otimização para celular (barra de baixo, tabelas em cartões, descrição de magia por toque).
- **2.6.1** — ícone do site (favicon, ícone de tela inicial e `manifest.webmanifest`, gerados por `tools/make-favicon.js` a partir do anão de `js/data/icons.js`) e ícone de dado nas perícias e testes de resistência roláveis.
- **2.6.0** — documentos da campanha com liberação por jogador, NPCs em cena para os jogadores, descrição pública do NPC, edição pelo SQL Editor (para o Claude criar conteúdo a pedido).
- **2.5.0** — fichas de NPC separadas, botão de excluir ficha visível, capítulos e locais na campanha.
- **2.4.0** — imagem da campanha, descrição das magias na escolha (botão "i"), pendências clicáveis que levam ao quadro, quadros destacados, rascunho com passos e botão "Criar ficha".

## Pendências / ideias

- Multiclasse (ainda não existe).
- 11 recursos de classe sem descrição própria (aparece texto genérico): "Canalizar Divindade" sem subclasse, "Resistência Reflexiva", "Deslocamento (Batedor)", "Campo Defensivo (Guardião)", "Truques/Magias Conhecidas" da Alma Profana etc.
- Conferir descrições dos livros menos comuns e os valores dos monstros (escritos de memória).
- Site: edição simultânea da mesma ficha por duas pessoas — vale a última gravação.
- E-mails do Supabase grátis: **2 por hora** (limite travado). Para mais, configurar SMTP próprio (ex.: Resend ou Brevo, ambos têm plano grátis) em *Authentication → Emails → SMTP Settings*, ou desligar "Confirm email".
- IA na ficha: avaliada em 06/12/2026 (modelos grátis via Supabase Edge Function); o usuário decidiu **não implementar**.

## Estado atual

Atualizado em 21/12/2026 (versão 2.14.5 — gravação sem devolver a ficha e retrato em WebP, testados no modo local (envio de retrato numa ficha nova, imagem aparece, 28 KB); gravação com o Supabase real não testada com conta. Antes, 2.14.4 — botão Curar da Cura pelas Mãos, testado no servidor local; 2.14.3 — aviso de cura no descanso curto; 2.14.2 — condição Queimado; 2.14.1 — média de PV sempre disponível ao subir de nível, testada no servidor local; trava no banco contra ficha esvaziada). Antes: versão 2.14.0 — abertura rápida pelo cache do aparelho, testada no Chrome com servidor local; ainda não conferida num celular real. Antes, 2.12.1 — consultas da abertura em paralelo; testado no modo local (abre normal, sem o erro de mapFit) e medido o tempo do Supabase no site real; o carregamento com login não foi testado com conta real. Antes, 2.12.0 — rolagem da barra lateral e NPCs em caixas por lugar testados no modo local no computador (1211×908) com 25 NPCs: clicar num NPC no fim da lista mantém a rolagem, abrir/fechar caixa, Abrir/Fechar todas, fechar e reabrir a seção, digitar o lugar cria a caixa na hora, "+" da caixa cria o NPC já no lugar. Não testado no celular nem com o Supabase real. Antes, 08/12/2026, versão 2.11.0 — Início, criação em passos, aviso ao sair de rascunho e gaveta ⓘ testados no modo local em 375 px e 1400×900: usuário novo cai no Início, cria pelo botão com nome, gaveta de raça e de subclasse bloqueada, Escolher pela gaveta, aviso ao ir para o Início e ao trocar de ficha pela barra lateral, sem aviso saindo de ficha pronta, rascunho aparece em Continuar a criação, Criar ficha devolve as abas normais e a base travada esconde as outras raças junto com o ⓘ. O caminho do site com login (Início para jogador sem ficha, gravação ao trocar de app) foi revisado no código mas não testado com o Supabase real. Antes, 06/12/2026, versão 2.10.0 + envio sem navegador funcionando: conector do Supabase autorizado, função claude-upload publicada (ACTIVE, verify_jwt desligado), grants do service_role em campaigns/documents aplicados, envio real de teste aceito e limpo (linha em documents e arquivo no bucket docs apagados). Antes, 2.10.0 — trava da base testada no modo local em 375 px nas abas Origem, Classe, Atributos e Perícias, com Editar/Concluir e ficha em criação sem trava. Antes, 2.9.4 — aba Magias escondida para quem não conjura, testado no modo local com guerreiro (e Cavaleiro Arcano no 2º e 3º nível), bárbaro em criação, paladino, mago e ladino tiferino. Antes, 2.9.3 — botão de Dados na tela cheia do mapa testado no modo local em 375 px e no computador. Antes, 2.9.2 — tela cheia do mapa testada como jogador simulado em 375 px (funciona); suspeita de que o celular rodava a versão anterior guardada, por isso o service worker agora confere cada arquivo com o servidor. Antes, 2.9.1 — rolagem única de PV testada no modo local em 375 px (rolar, tentar trocar, fechar e reabrir); tela cheia do jogador corrigida pela lista de permissões, ainda não conferida com conta de jogador. Antes, 2.9.0 — aba Barovia, Tarokka (mestre e jogador simulado, só cartas reveladas chegam ao jogador), Dons Sombrios e service worker testados no modo local em 375 px; instalação de verdade no celular ainda não conferida no site real. Antes, 2.8.5 — criar local com mudança de tamanho no meio do toque e arrastar com pegada fora da ponta testados no modo local em 375 px. Antes, 2.8.4 — bolinha do nível e resumo de liberação do mestre testados no modo local em 375 px (liberação no Supabase usa a função set_max_level, que já existia). Antes, 2.8.3 — mapa comprido (600×1800) inteiro em 375 px, tela cheia e zoom; PDF com texto de 9 pt nítido após pinça a 300%; testado no modo local. Painel do jogador na campanha ainda não conferido no site real. Antes, 2.8.2 — leitor de PDF com pdf.js testado no modo local em 375 px com um PDF de 3 páginas: páginas, fonte padrão, zoom e voltar fechando; ainda não conferido com PDF do Supabase num Android real. Antes, 2.8.1 — voltar do celular testado no modo local em 375 px: abas, campanha↔ficha, painel de Dados, lista de fichas, janela fechada pelo botão, avançar e recarregar com link. Antes, 2.8.0 — painel Dados, mapa (posição, encaixe, pinça), documentos e ficha de outro jogador testados no modo local em 375 px e 1400×900; visão de jogador e PDF simulados, ainda não conferidos no site real. Antes, 2.7.3 — PV de ficha nova sempre cheio; lógica testada no Node. Antes, 2.7.2 — ficha em criação abre em Origem, testado no modo local em 375 px. Antes, 2.7.1 — ajustes de celular conferidos em 360 e 375 px e no computador, sem textos estourando em nenhuma aba. Antes, 2.7.0 — banco v2.7 aplicado e conferido no Supabase: tabelas campaign_secrets e rolls, 4 regras, gatilho de limpeza, tempo real em rolls. Testado com Supabase simulado em duas abas (mestre no computador, jogador no celular 375 px): separação dos dados do mestre, pedido de teste ida e volta, aviso de vez, mapa, diário, iniciativa do jogador; e no modo local. Antes, 2.6.1 — favicon e ícone de dado nas perícias testados localmente; jogador já rolava as próprias perícias no site, porque a rolagem não passa pelo bloqueio de permissões. Antes, 2.6.0 — banco v2.6 aplicado no Supabase e conferido: bucket `docs` privado, 2 regras em documents, 4 no armazenamento, tempo real; criação de NPC pelo SQL Editor testada sem gravar. Já existe 1 conta (a do mestre). Telas de documentos e cena testadas com Supabase simulado, como mestre e como jogador. Antes, 2.5.0 — NPCs, excluir ficha e capítulos/locais testados no desktop e no celular; antes, 2.4.0 — imagem da campanha, descrição das magias, pendências clicáveis e "Criar ficha" testados no desktop 1400×900 e no celular 375×812; site publicado).

- **Repositório:** https://github.com/financeiroesalqlab-jpg/anao-velho (público desde 06/12/2026, autorizado pelo usuário; branch `main`).
- **Site no ar:** https://financeiroesalqlab-jpg.github.io/anao-velho/ (GitHub Pages, publica sozinho a cada push na `main`, leva ~1 min).
- **Supabase:** projeto "anao-velho" (ref `iptemigorbqukkdjuauw`, região us-east-1, plano grátis). Schema aplicado em 06/12/2026 (4 tabelas com RLS, 11 políticas, 4 gatilhos, tempo real em characters/campaigns). Chave usada: publishable (`js/config.js`). Auth: cadastro aberto, confirmação de e-mail **desligada** (06/12/2026), Site URL = URL do GitHub Pages, Redirect URLs = Pages/** e http://localhost:5178/** (teste local). Nenhuma conta criada ainda: a primeira vira mestre.
- **Desktop 2.2.0:** empacotado em `dist\v2.2.0\Forja de Herois 5e-win32-x64\` (o app estava aberto e travou a pasta padrão).
  O atalho da Área de Trabalho ainda abre a 2.1.0 em `dist\Forja de Herois 5e-win32-x64\`; com o app fechado, `npm run build` atualiza a pasta padrão.
- **Testes feitos:** modo local (todas as abas e aventura sem erros), bandeja de dados, retrato (lista, cabeçalho, Origem, Ficha, aventura),
  modo site com um Supabase falso em memória: login, erro de senha, cadastro com aviso de e-mail, mestre libera nível, jogador sobe só até o nível liberado,
  campanha com código de convite, jogador entra pelo código, campanha somente leitura para jogador. O banco real (RLS/gatilhos) ainda não foi testado.
