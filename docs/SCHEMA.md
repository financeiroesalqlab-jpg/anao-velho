# Esquema de dados — Forja de Heróis 5e

App de criação/gestão de personagens de D&D 5e para uso pessoal numa mesa (campanha: Curse of Strahd).
Todos os arquivos de dados ficam em `js/data/` e são scripts globais simples (sem `import`/`export`).
`js/data/core.js` é carregado primeiro e declara os contêineres: `SPELLS`, `RACES`, `CLASSES`, `SUBCLASSES`,
`CLASS_CHOICES`, `BACKGROUNDS`, `FEATS`. Cada arquivo de dados só faz `X.push(...)` ou `SUBCLASSES.id = [...]`.

## Regras gerais (valem para todos os arquivos)

- Textos em **português do Brasil com acentuação correta**. Use os nomes da tradução oficial brasileira quando souber
  (ex.: Patrulheiro, Ladino, Bruxo, Tiferino, Draconato). Sempre inclua o nome em inglês em `en`.
- Descrições **com as suas palavras**, curtas e mecânicas (o que faz, dano, alcance, usos, CD). Nada de copiar texto dos livros.
  Alvo: magia ≤ 230 caracteres; característica ≤ 220; traço racial ≤ 160.
- Distâncias em metros (1,5 m = 5 pés; 9 m = 30 pés; 18 m = 60 pés; 36 m = 120 pés).
- Precisão das regras importa mais do que quantidade: se não lembrar de um detalhe, descreva de forma geral em vez de inventar números.
- Ids em minúsculas, sem acento, com `_` (ex.: `cacador_sangue`).
- Habilidades: `for des con int sab car`. Perícias (ids): `acrobacia adestrar arcanismo atletismo atuacao enganacao furtividade
  historia intimidacao intuicao investigacao medicina natureza percepcao persuasao prestidigitacao religiao sobrevivencia`.
- Classes (ids): `barbaro bardo clerigo druida guerreiro monge paladino patrulheiro ladino feiticeiro bruxo mago artifice cacador_sangue`.
- Fontes (`src`): `SRD PHB XGtE TCoE SCAG VRGtR CoS MPMM VGtM MToF EGtW FToD ERLW GGtR EEPC TWBtW CR DSotDQ`.
- **Magias são referenciadas pelo nome em INGLÊS** em qualquer lista (subclasses, raças, talentos). O app resolve pelo campo `en`.
- JS válido: aspas simples nas strings (escape `\'`), vírgulas certas. **Valide antes de terminar:**
  `node tools/validate.js js/data/<seu-arquivo>.js` (rode na pasta do projeto) — precisa terminar com `OK`.
- Escreva **somente** o(s) arquivo(s) que lhe foram atribuídos. Não edite outros arquivos, não rode npm.
- Arquivo grande: escreva em partes (Write no começo, depois acrescente com Edit ou `cat >> arquivo <<'EOF'`), para não perder trabalho.

## Magias — `SPELLS.push({...}, {...})`

```js
{ n: 'Bola de Fogo', en: 'Fireball', l: 3, s: 'Evocação', t: '1 ação', r: '45 m', c: 'V, S, M', d: 'Instantânea',
  cl: 'SW', src: 'SRD', save: 'des', dmg: '8d6', dt: 'fogo',
  up: '+1d6 por nível de espaço acima do 3º',
  desc: 'Explosão numa esfera de 6 m de raio. Cada criatura faz resistência de Destreza: 8d6 de fogo, ou metade se passar.' }
```

- `l`: 0 = truque. `s`: Abjuração, Adivinhação, Conjuração, Encantamento, Evocação, Ilusão, Necromancia, Transmutação.
- `t`: `'1 ação'`, `'1 ação bônus'`, `'1 reação'`, `'1 minuto'`, `'10 minutos'`, `'1 hora'`…  `d`: `'Instantânea'`, `'1 minuto'`, `'1 hora'`, `'8 horas'`…
- `c`: `'V'`, `'V, S'`, `'V, S, M'`; se o material tiver custo relevante: `'V, S, M (diamante de 300 po)'`.
- `cl`: letras das classes que têm a magia na lista: B Bardo, C Clérigo, D Druida, P Paladino, R Patrulheiro, S Feiticeiro, K Bruxo, W Mago, A Artífice.
  (Inclua as adições de lista do Caldeirão de Tasha.)
- Opcionais (só quando se aplicam): `conc: true` (concentração), `rit: true` (ritual), `atk: 'dist'` ou `'corpo'` (jogada de ataque mágico),
  `save: 'des'` (resistência exigida), `dmg` (dados base, ex. `'8d6'`, `'1d8+MOD'` — `MOD` = modificador de conjuração, `'3x1d4+1'` não: use `'3d4+3'`),
  `dt` (tipo: fogo, frio, elétrico, ácido, veneno, necrótico, radiante, psíquico, trovejante, energia, contundente, perfurante, cortante, ou `'cura'`),
  `scale: true` (truque cujo dano aumenta nos níveis 5, 11 e 17), `up` (efeito em nível superior, curto).
- **Mantenha exatamente os nomes em português (`n`) que já existem em `js/spells.js`** para as magias que estão lá (leia o arquivo).
  Para magias novas, use o nome da tradução oficial brasileira se souber; senão traduza de forma natural.

## Subclasses — `SUBCLASSES.<idClasse> = [ {...}, ... ]`

```js
{ id: 'campeao', name: 'Campeão', en: 'Champion', src: 'SRD',
  desc: 'Guerreiro focado em pura excelência física e críticos devastadores.',       // 1 frase
  features: { 3: [['Crítico Aprimorado', 'Seus ataques com arma são críticos com 19 ou 20.']],
              7: [['Atleta Extraordinário', '...']], 10: [...], 15: [...], 18: [...] },
  // ---- ganchos opcionais, só quando a subclasse tem o efeito ----
  spells: { 3: ['Bless', 'Cure Wounds'], 5: [...] },   // magias sempre preparadas/conhecidas; chave = NÍVEL DE CLASSE em que ganha; nomes em inglês
  expanded: { 1: ['Burning Hands', 'Command'], 2: [...] }, // (bruxo) magias adicionadas à lista; chave = NÍVEL DA MAGIA
  skills: { n: 3, from: 'any', lvl: 3 },                // perícias bônus à escolha (from: 'any' ou [ids]); `fixed: ['percepcao']` para fixas
  expertise: { n: 2, lvl: 3 },                          // especializações extras
  armor: ['pesada'], shield: true, weapons: 'marcial',  // proficiências bônus (armor: 'leve' | 'média' | 'pesada')
  hpPerLevel: 1,                                         // PV extra por nível de classe (ex.: Linhagem Dracônica)
  ac: { base: 13, abil: ['des'] },                       // fórmula de CA sem armadura (ex.: 13 + DES); abil pode ter 2 habilidades
  caster: 'third', castAbility: 'int', list: 'W',        // 1/3 conjurador (Cavaleiro Arcano, Trapaceiro Arcano)
  cantrips: [/* 20 valores */], known: [/* 20 valores */],
  initBonus: 'car',                                      // soma esse modificador de habilidade à iniciativa (ou número fixo)
  speedBonus: 3,                                         // metros
  resources: [{ n: 'Dados de Superioridade (d8)', max: [0,0,4,4,4,4,5,5,5,5,5,5,5,5,6,6,6,6,6,6], rest: 'curto' }],
  extras: [{ label: 'Dado de Superioridade', v: ['—','—','d8', /* ...20 valores... */] }],   // coluna na tabela de progressão
  choices: [ /* grupos de escolha, ver abaixo */ ] }
```

- `features`: chave = nível de classe; valor = lista de `[nome, descrição]`. Inclua **todas** as características da subclasse em todos os níveis.
- `resources[].max`: array de 20 números (por nível de classe) **ou** uma string: `'pb'` (bônus de proficiência), `'nivel'`,
  ou id de habilidade (`'car'`, `'sab'`… = modificador, mínimo 1). `rest`: `'curto'` ou `'longo'`.
- O arquivo `js/data.js` (versão antiga) tem as características das subclasses do SRD marcadas com `true` no 3º elemento — reaproveite-as.

### Grupos de escolha — `choices` (em subclasse) ou `CLASS_CHOICES.<idClasse> = [ ... ]` (escolhas da classe base)

```js
{ id: 'manobras', name: 'Manobras', lvl: 3,
  counts: [0,0,3,3,3,3,5,5,5,7,7,7,7,7,9,9,9,9,9,9],   // total de opções que o personagem tem em cada nível de classe (20 valores)
  options: [ { n: 'Aparar', d: 'Reação: reduz o dano sofrido em dado de superioridade + DES.' },
             { n: 'Passo Fantasmagórico', d: '...', minLvl: 9, req: 'Pacto da Corrente' } ] }  // minLvl/req opcionais
```

- Use para: Invocações Místicas, Dádiva do Pacto, Metamagia, Manobras, Totens (um grupo por nível: 3, 6, 14), opções do Caçador,
  Infusões, Runas, Disparos Arcanos, Disciplinas Elementais etc. Escolha única num nível = `counts` com 1 a partir daquele nível.
- `options: 'ESTILOS'` (string) referencia a lista compartilhada de Estilos de Luta (para subclasses que dão um estilo adicional).
- **Não** crie o grupo de Estilo de Luta base de Guerreiro/Paladino/Patrulheiro — já existe em `classes.js`.

## Classes novas — `CLASSES.push({...})` (somente Artífice e Caçador de Sangue; as 12 básicas já existem em `js/data/classes.js`)

Mesmo formato de `js/data/classes.js` (leia-o como modelo). Campos: `id, name, en, src, hd, primary, saves, skillsN, skillList,
aprof (['leve','média','pesada','escudo']), wprof ({simples, marcial, extra:[ids de arma de core.js]}), armor/weapons/tools (texto),
subclassLevel, subclassType, caster/castAbility/list/mode/cantrips/known, asiLevels, extras ([{label, v:[20 valores]}]),
resources, features ({nível: [[nome, desc]]} — só características da classe base)`.

## Raças — `RACES.push({...})`

```js
{ id: 'dhampir', name: 'Dhampir', en: 'Dhampir', src: 'VRGtR', group: 'Linhagens de Ravenloft',
  size: 'Médio ou Pequeno', speed: 10.5,            // metros (9 = 30 pés; 7,5 = 25 pés → escreva 7.5; 10,5 = 35 pés → 10.5)
  speeds: { escalada: 10.5 },                       // opcionais: voo, natacao, escalada, escavacao (metros)
  asi: { des: 2 },                                  // bônus fixos da versão original da raça…
  asiFlex: true,                                    // …OU true para linhagens/raças novas: jogador escolhe +2/+1 ou +1/+1/+1
  asiChoice: { count: 2, amount: 1, exclude: ['car'] }, // +1 em N habilidades à escolha, além dos fixos (ex.: Meio-Elfo)
  darkvision: 18,                                   // metros (omitir se não tiver)
  langs: 'Comum e um idioma à escolha',
  skillProf: ['percepcao'],                         // perícias fixas
  skillChoice: { n: 2, from: 'any' },               // perícias à escolha (from: 'any' ou [ids])
  resist: ['necrótico'],                            // resistências a dano
  feat: true,                                       // ganha um talento no 1º nível (Humano Variante, Linhagem Personalizada)
  hpPerLevel: 1,
  ac: { base: 13, abil: ['des'] },                  // armadura natural (ex.: Povo-Lagarto 13 + DES; Tortle { base: 17, abil: [] })
  cantripChoice: 'W',                               // um truque à escolha da lista dessa classe
  spells: [{ lvl: 1, en: 'Thaumaturgy', note: 'Carisma' }, { lvl: 3, en: 'Hellish Rebuke', note: '1×/descanso longo' }], // magias inatas por nível de personagem
  attacks: [{ n: 'Mordida Vampírica', dmg: '1d4', dt: 'perfurante', abil: 'con' }],  // armas naturais (abil: habilidade usada)
  traits: [['Mordida Vampírica', 'Ataque desarmado 1d4 + CON perfurante. Com metade dos PV ou menos, ataca com vantagem. …']],
  subraces: [{ id: 'colina', name: 'Anão da Colina', src: 'SRD', asi: { sab: 1 }, traits: [...], /* mesmos ganchos opcionais */ }] }
```

- `group`: `'Comuns'`, `'Linhagens de Ravenloft'`, `'Exóticas'`, `'Monstruosas'`, `'Eberron'`, `'Outras'`.
- Use os bônus de atributo da publicação original (o app tem um botão "atributos flexíveis de Tasha" que permite remanejar).
  Para raças que só existem com atributos flexíveis (Dhampir, Hexblood, Renascido, Harengon, Fada, Coruja…) use `asiFlex: true`.

## Antecedentes — `BACKGROUNDS.push({...})`

```js
{ id: 'assombrado', name: 'Assombrado', en: 'Haunted One', src: 'CoS',
  skills: [],                                         // perícias fixas (ids)
  skillChoice: { n: 2, from: ['arcanismo', 'investigacao', 'religiao', 'sobrevivencia'] },  // só se o antecedente der escolha
  tools: '—', langs: 'Dois idiomas à escolha (um exótico)',
  equip: 'Kit de caça-monstros, bugiganga especial, roupas comuns, 1 pp',
  feature: ['Coração das Trevas', 'Plebeus percebem seu fardo e fazem o possível para ajudá-lo, até lutando ao seu lado.'],
  desc: 'Você é assombrado por algo terrível do passado.' }
```

## Talentos — `FEATS.push({...})`

```js
{ id: 'resiliente', name: 'Resiliente', en: 'Resilient', src: 'PHB', req: '',
  asi: { amount: 1, from: ['for','des','con','int','sab','car'] },   // +1 numa habilidade à escolha dentre `from` (omitir se não der atributo)
  desc: '+1 numa habilidade e proficiência nos testes de resistência dela.',
  // ganchos opcionais com efeito automático:
  hpPerLevel: 2, initBonus: 5, speedBonus: 3, passiveBonus: 5, skillsN: 3, saveProf: true /* resistência da habilidade escolhida */,
  armor: ['média'], shield: true, ac: 0 }
```
