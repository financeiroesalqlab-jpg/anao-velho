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
- Descrições ao passar o mouse em quase tudo (raças, classes, magias, talentos, armas, armaduras, recursos, resistências, abas, dados).
- Ficha "Em Jogo": PV, dano/cura, PV temporários, condições, exaustão, concentração (com teste automático ao tomar dano), espaços de magia, recursos, descansos, inspiração.
- Rolagem de dados com animação (dados com formato próprio, crítico dourado, falha vermelha, vantagem/desvantagem com Shift/Ctrl), **bandeja de dados** para montar rolagens (ex.: 2d6 + 1d4 + 3) e histórico.
- **Imagem do personagem** (retrato), reduzida automaticamente, mostrada na lista, no topo da ficha e na aventura.
- Subida de nível com assistente (PV média/rolado, subclasse, aumento de atributo ou talento).
- Aventuras/campanhas: grupo, teste em grupo, iniciativa com ordem de turnos, monstros/NPCs com ataque, descanso em grupo, anotações.
- Importar/exportar JSON (personagem ou backup completo).
- **Celular e tablet:** abaixo de 1100 px aparece uma barra superior com "Fichas" (lista de personagens/campanhas) e "Dados" (bandeja e ficha rápida), que abrem como gavetas; o painel de dados vira gaveta à direita. Abaixo de 860 px a lista lateral também vira gaveta, a página inteira rola, as abas ficam grudadas no topo e roláveis na horizontal. Abaixo de 600 px: cabeçalho compacto, campos em uma coluna, botões com área de toque maior, grupo da aventura em cartões, janela de rolagem na largura da tela. Dicas: um toque mostra, tocar fora esconde.
- **Site**: cadastro com confirmação por e-mail, login, campanhas separadas, mestre (admin) vê e edita tudo, jogador vê só os próprios personagens e as campanhas em que entrou. **Só o mestre libera subida de nível.**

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
js/cloud.js           modo site: login, sincronização com Supabase, permissões (mestre x jogador)
js/config.js          URL e chave pública (anon) do Supabase — vazio = só modo local
js/vendor/supabase.js biblioteca supabase-js (UMD), servida localmente por causa da CSP
supabase/schema.sql   tabelas, regras de segurança (RLS) e gatilhos do banco
tools/validate.js     valida os arquivos de dados (`node tools/validate.js` → termina com OK)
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
- Confirmação por e-mail: ligada por padrão no Supabase (*Authentication → Providers → Email → Confirm email*). O servidor de e-mail gratuito do Supabase envia poucos e-mails por hora; para um grupo grande, configurar SMTP próprio.
- `js/config.js` recebe a **Project URL** e a **anon public key** (são públicas por natureza; a segurança vem das regras RLS do banco).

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

## Pendências / ideias

- Multiclasse (ainda não existe).
- 11 recursos de classe sem descrição própria (aparece texto genérico): "Canalizar Divindade" sem subclasse, "Resistência Reflexiva", "Deslocamento (Batedor)", "Campo Defensivo (Guardião)", "Truques/Magias Conhecidas" da Alma Profana etc.
- Conferir descrições dos livros menos comuns e os valores dos monstros (escritos de memória).
- Site: edição simultânea da mesma ficha por duas pessoas — vale a última gravação.

## Estado atual

Atualizado em 06/12/2026 (versão 2.3.0 — responsivo testado em 375×812, 768×1024, 1024×768 e 1400×900, sem elementos vazando da tela em nenhuma aba).

- **Repositório:** https://github.com/financeiroesalqlab-jpg/anao-velho (privado, branch `main`).
- **GitHub Pages:** ainda NÃO ativado — o plano gratuito só permite Pages em repositório público.
  Opções: tornar o repositório público (o site estático fica público de qualquer jeito) ou hospedar em Netlify/Vercel/Cloudflare Pages a partir do repositório privado.
  URL prevista no Pages: https://financeiroesalqlab-jpg.github.io/anao-velho/
- **Supabase:** projeto "anao-velho" (ref `iptemigorbqukkdjuauw`, região us-east-1, plano grátis). Schema aplicado em 06/12/2026 (4 tabelas com RLS, 11 políticas, 4 gatilhos, tempo real em characters/campaigns). Chave usada: publishable (`js/config.js`). Auth: cadastro aberto, confirmação de e-mail ligada, Site URL = URL do GitHub Pages, Redirect URLs = Pages/** e http://localhost:5178/** (teste local). Nenhuma conta criada ainda: a primeira vira mestre.
- **Desktop 2.2.0:** empacotado em `dist\v2.2.0\Forja de Herois 5e-win32-x64\` (o app estava aberto e travou a pasta padrão).
  O atalho da Área de Trabalho ainda abre a 2.1.0 em `dist\Forja de Herois 5e-win32-x64\`; com o app fechado, `npm run build` atualiza a pasta padrão.
- **Testes feitos:** modo local (todas as abas e aventura sem erros), bandeja de dados, retrato (lista, cabeçalho, Origem, Ficha, aventura),
  modo site com um Supabase falso em memória: login, erro de senha, cadastro com aviso de e-mail, mestre libera nível, jogador sobe só até o nível liberado,
  campanha com código de convite, jogador entra pelo código, campanha somente leitura para jogador. O banco real (RLS/gatilhos) ainda não foi testado.
