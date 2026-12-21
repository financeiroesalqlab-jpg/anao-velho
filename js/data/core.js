// Constantes centrais e contêineres de dados. Carregado antes de todos os outros arquivos de dados.
'use strict';

const ABILS = [
  ['for', 'Força', 'FOR'], ['des', 'Destreza', 'DES'], ['con', 'Constituição', 'CON'],
  ['int', 'Inteligência', 'INT'], ['sab', 'Sabedoria', 'SAB'], ['car', 'Carisma', 'CAR']
];
const ABIL_NAME = Object.fromEntries(ABILS.map(a => [a[0], a[1]]));
const ABIL_SHORT = Object.fromEntries(ABILS.map(a => [a[0], a[2]]));
const ABIL_DESC = {
  for: 'Potência física: ataques corpo a corpo, Atletismo, carregar peso.',
  des: 'Agilidade e reflexos: CA, iniciativa, ataques à distância e de acuidade, Furtividade.',
  con: 'Saúde e vigor: pontos de vida e concentração em magias.',
  int: 'Raciocínio e memória: Arcanismo, História, Investigação; magia de magos e artífices.',
  sab: 'Percepção e intuição: Percepção, Intuição, Sobrevivência; magia de clérigos, druidas e patrulheiros.',
  car: 'Força de personalidade: Persuasão, Enganação, Intimidação; magia de bardos, feiticeiros, bruxos e paladinos.'
};

// [id, nome, habilidade, descrição]
const SKILLS = [
  ['acrobacia', 'Acrobacia', 'des', 'Manter o equilíbrio, dar cambalhotas, escapar de agarrões com agilidade.'],
  ['adestrar', 'Adestrar Animais', 'sab', 'Acalmar, controlar ou entender as intenções de animais; controlar a montaria.'],
  ['arcanismo', 'Arcanismo', 'int', 'Conhecimento sobre magias, itens mágicos, símbolos arcanos e planos de existência.'],
  ['atletismo', 'Atletismo', 'for', 'Escalar, saltar, nadar, agarrar e empurrar.'],
  ['atuacao', 'Atuação', 'car', 'Entreter uma plateia com música, dança, atuação ou narrativa.'],
  ['enganacao', 'Enganação', 'car', 'Mentir de forma convincente, disfarçar-se, blefar.'],
  ['furtividade', 'Furtividade', 'des', 'Esconder-se, mover-se em silêncio, passar despercebido.'],
  ['historia', 'História', 'int', 'Conhecimento sobre eventos históricos, reinos, guerras e civilizações perdidas.'],
  ['intimidacao', 'Intimidação', 'car', 'Influenciar por ameaças, hostilidade ou violência física.'],
  ['intuicao', 'Intuição', 'sab', 'Perceber as verdadeiras intenções de alguém e detectar mentiras.'],
  ['investigacao', 'Investigação', 'int', 'Procurar pistas e fazer deduções: achar objetos escondidos, entender mecanismos.'],
  ['medicina', 'Medicina', 'sab', 'Estabilizar moribundos e diagnosticar doenças.'],
  ['natureza', 'Natureza', 'int', 'Conhecimento sobre terrenos, plantas, animais e clima.'],
  ['percepcao', 'Percepção', 'sab', 'Ver, ouvir ou detectar a presença de algo; notar emboscadas e detalhes.'],
  ['persuasao', 'Persuasão', 'car', 'Influenciar com tato, diplomacia e boa-fé.'],
  ['prestidigitacao', 'Prestidigitação', 'des', 'Truques manuais: bater carteiras, esconder objetos, plantar algo em alguém.'],
  ['religiao', 'Religião', 'int', 'Conhecimento sobre divindades, ritos, orações e cultos.'],
  ['sobrevivencia', 'Sobrevivência', 'sab', 'Rastrear, caçar, orientar-se em terras selvagens e prever o clima.']
];
const SKILL_NAME = Object.fromEntries(SKILLS.map(s => [s[0], s[1]]));
const SKILL_IDS = SKILLS.map(s => s[0]);

const POINT_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];
const PROF = l => 2 + Math.floor((l - 1) / 4);
const DEFAULT_ASI = [4, 8, 12, 16, 19];

// Espaços de magia de conjurador completo, por nível (índice 0 = nível 1)
const FULL_SLOTS = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1]
];

const CLASS_CODES = { B: 'Bardo', C: 'Clérigo', D: 'Druida', P: 'Paladino', R: 'Patrulheiro', S: 'Feiticeiro', K: 'Bruxo', W: 'Mago', A: 'Artífice' };

const ARMORS = [
  { id: 'nenhuma', name: 'Sem armadura', base: 10, dex: 99, type: null },
  { id: 'acolchoada', name: 'Acolchoada', base: 11, dex: 99, type: 'leve', stealth: true },
  { id: 'couro', name: 'Couro', base: 11, dex: 99, type: 'leve' },
  { id: 'couro_batido', name: 'Couro batido', base: 12, dex: 99, type: 'leve' },
  { id: 'peles', name: 'Gibão de peles', base: 12, dex: 2, type: 'média' },
  { id: 'camisao', name: 'Camisão de malha', base: 13, dex: 2, type: 'média' },
  { id: 'brunea', name: 'Brunea', base: 14, dex: 2, type: 'média', stealth: true },
  { id: 'peitoral', name: 'Peitoral', base: 14, dex: 2, type: 'média' },
  { id: 'meia', name: 'Meia-armadura', base: 15, dex: 2, type: 'média', stealth: true },
  { id: 'aneis', name: 'Cota de anéis', base: 14, dex: 0, type: 'pesada', stealth: true },
  { id: 'malha', name: 'Cota de malha', base: 16, dex: 0, type: 'pesada', stealth: true, str: 13 },
  { id: 'talas', name: 'Cota de talas', base: 17, dex: 0, type: 'pesada', stealth: true, str: 15 },
  { id: 'placas', name: 'Placas', base: 18, dex: 0, type: 'pesada', stealth: true, str: 15 }
];

// props: acuidade, leve, pesada, duas_maos, alcance, recarga, versatil:<dano>, arremesso:<alcance>, municao:<alcance>
const WEAPONS = [
  { id: 'desarmado', n: 'Ataque desarmado', cat: 'simples', dmg: '1', dt: 'contundente', props: [] },
  { id: 'adaga', n: 'Adaga', cat: 'simples', dmg: '1d4', dt: 'perfurante', props: ['acuidade', 'leve', 'arremesso:6/18 m'] },
  { id: 'azagaia', n: 'Azagaia', cat: 'simples', dmg: '1d6', dt: 'perfurante', props: ['arremesso:9/36 m'] },
  { id: 'bordao', n: 'Bordão', cat: 'simples', dmg: '1d6', dt: 'contundente', props: ['versatil:1d8'] },
  { id: 'clava', n: 'Clava', cat: 'simples', dmg: '1d4', dt: 'contundente', props: ['leve'] },
  { id: 'clava_grande', n: 'Clava grande', cat: 'simples', dmg: '1d8', dt: 'contundente', props: ['duas_maos'] },
  { id: 'foice', n: 'Foice curta', cat: 'simples', dmg: '1d4', dt: 'cortante', props: ['leve'] },
  { id: 'lanca', n: 'Lança', cat: 'simples', dmg: '1d6', dt: 'perfurante', props: ['arremesso:6/18 m', 'versatil:1d8'] },
  { id: 'maca', n: 'Maça', cat: 'simples', dmg: '1d6', dt: 'contundente', props: [] },
  { id: 'machadinha', n: 'Machadinha', cat: 'simples', dmg: '1d6', dt: 'cortante', props: ['leve', 'arremesso:6/18 m'] },
  { id: 'martelo_leve', n: 'Martelo leve', cat: 'simples', dmg: '1d4', dt: 'contundente', props: ['leve', 'arremesso:6/18 m'] },
  { id: 'arco_curto', n: 'Arco curto', cat: 'simples', rng: true, dmg: '1d6', dt: 'perfurante', props: ['municao:24/96 m', 'duas_maos'] },
  { id: 'besta_leve', n: 'Besta leve', cat: 'simples', rng: true, dmg: '1d8', dt: 'perfurante', props: ['municao:24/96 m', 'recarga', 'duas_maos'] },
  { id: 'dardo', n: 'Dardo', cat: 'simples', rng: true, dmg: '1d4', dt: 'perfurante', props: ['acuidade', 'arremesso:6/18 m'] },
  { id: 'funda', n: 'Funda', cat: 'simples', rng: true, dmg: '1d4', dt: 'contundente', props: ['municao:9/36 m'] },
  { id: 'alabarda', n: 'Alabarda', cat: 'marcial', dmg: '1d10', dt: 'cortante', props: ['pesada', 'alcance', 'duas_maos'] },
  { id: 'chicote', n: 'Chicote', cat: 'marcial', dmg: '1d4', dt: 'cortante', props: ['acuidade', 'alcance'] },
  { id: 'cimitarra', n: 'Cimitarra', cat: 'marcial', dmg: '1d6', dt: 'cortante', props: ['acuidade', 'leve'] },
  { id: 'espada_curta', n: 'Espada curta', cat: 'marcial', dmg: '1d6', dt: 'perfurante', props: ['acuidade', 'leve'] },
  { id: 'espada_grande', n: 'Espada grande', cat: 'marcial', dmg: '2d6', dt: 'cortante', props: ['pesada', 'duas_maos'] },
  { id: 'espada_longa', n: 'Espada longa', cat: 'marcial', dmg: '1d8', dt: 'cortante', props: ['versatil:1d10'] },
  { id: 'glaive', n: 'Glaive', cat: 'marcial', dmg: '1d10', dt: 'cortante', props: ['pesada', 'alcance', 'duas_maos'] },
  { id: 'lanca_montaria', n: 'Lança de montaria', cat: 'marcial', dmg: '1d12', dt: 'perfurante', props: ['alcance'] },
  { id: 'lanca_longa', n: 'Lança longa (pique)', cat: 'marcial', dmg: '1d10', dt: 'perfurante', props: ['pesada', 'alcance', 'duas_maos'] },
  { id: 'maca_estrela', n: 'Maça estrela', cat: 'marcial', dmg: '1d8', dt: 'perfurante', props: [] },
  { id: 'machado_batalha', n: 'Machado de batalha', cat: 'marcial', dmg: '1d8', dt: 'cortante', props: ['versatil:1d10'] },
  { id: 'machado_grande', n: 'Machado grande', cat: 'marcial', dmg: '1d12', dt: 'cortante', props: ['pesada', 'duas_maos'] },
  { id: 'malho', n: 'Malho', cat: 'marcial', dmg: '2d6', dt: 'contundente', props: ['pesada', 'duas_maos'] },
  { id: 'mangual', n: 'Mangual', cat: 'marcial', dmg: '1d8', dt: 'contundente', props: [] },
  { id: 'martelo_guerra', n: 'Martelo de guerra', cat: 'marcial', dmg: '1d8', dt: 'contundente', props: ['versatil:1d10'] },
  { id: 'picareta', n: 'Picareta de guerra', cat: 'marcial', dmg: '1d8', dt: 'perfurante', props: [] },
  { id: 'rapieira', n: 'Rapieira', cat: 'marcial', dmg: '1d8', dt: 'perfurante', props: ['acuidade'] },
  { id: 'tridente', n: 'Tridente', cat: 'marcial', dmg: '1d6', dt: 'perfurante', props: ['arremesso:6/18 m', 'versatil:1d8'] },
  { id: 'arco_longo', n: 'Arco longo', cat: 'marcial', rng: true, dmg: '1d8', dt: 'perfurante', props: ['municao:45/180 m', 'pesada', 'duas_maos'] },
  { id: 'besta_mao', n: 'Besta de mão', cat: 'marcial', rng: true, dmg: '1d6', dt: 'perfurante', props: ['municao:9/36 m', 'leve', 'recarga'] },
  { id: 'besta_pesada', n: 'Besta pesada', cat: 'marcial', rng: true, dmg: '1d10', dt: 'perfurante', props: ['municao:30/120 m', 'pesada', 'recarga', 'duas_maos'] },
  { id: 'zarabatana', n: 'Zarabatana', cat: 'marcial', rng: true, dmg: '1', dt: 'perfurante', props: ['municao:7,5/30 m', 'recarga'] }
];
const WEAPON_PROP = {
  acuidade: ['Acuidade', 'Use Força ou Destreza (a maior) no ataque e no dano.'],
  leve: ['Leve', 'Ideal para lutar com duas armas.'],
  pesada: ['Pesada', 'Criaturas Pequenas atacam com desvantagem.'],
  duas_maos: ['Duas mãos', 'Exige as duas mãos para atacar.'],
  alcance: ['Alcance', 'Soma 1,5 m ao seu alcance de ataque.'],
  recarga: ['Recarga', 'Dispara apenas uma munição por ação, ação bônus ou reação.'],
  versatil: ['Versátil', 'Pode ser usada com duas mãos para causar o dano entre parênteses.'],
  arremesso: ['Arremesso', 'Pode ser arremessada para um ataque à distância (alcance normal/longo).'],
  municao: ['Munição', 'Precisa de munição; alcance normal/longo.']
};

const DRAGONS = [
  { id: 'azul', name: 'Azul', dmg: 'elétrico', area: 'linha de 1,5 × 9 m', save: 'des' },
  { id: 'branco', name: 'Branco', dmg: 'frio', area: 'cone de 4,5 m', save: 'con' },
  { id: 'bronze', name: 'Bronze', dmg: 'elétrico', area: 'linha de 1,5 × 9 m', save: 'des' },
  { id: 'cobre', name: 'Cobre', dmg: 'ácido', area: 'linha de 1,5 × 9 m', save: 'des' },
  { id: 'latao', name: 'Latão', dmg: 'fogo', area: 'linha de 1,5 × 9 m', save: 'des' },
  { id: 'negro', name: 'Negro', dmg: 'ácido', area: 'linha de 1,5 × 9 m', save: 'des' },
  { id: 'ouro', name: 'Ouro', dmg: 'fogo', area: 'cone de 4,5 m', save: 'des' },
  { id: 'prata', name: 'Prata', dmg: 'frio', area: 'cone de 4,5 m', save: 'con' },
  { id: 'verde', name: 'Verde', dmg: 'veneno', area: 'cone de 4,5 m', save: 'con' },
  { id: 'vermelho', name: 'Vermelho', dmg: 'fogo', area: 'cone de 4,5 m', save: 'des' }
];

// Estilos de luta compartilhados. Os ids arquearia/defesa/duelismo têm efeito automático nos cálculos.
const FIGHTING_STYLES = [
  { id: 'arquearia', n: 'Arquearia', d: '+2 nas jogadas de ataque com armas à distância.' },
  { id: 'defesa', n: 'Defesa', d: '+1 na CA enquanto estiver usando armadura.' },
  { id: 'duelismo', n: 'Duelismo', d: '+2 no dano com uma arma corpo a corpo empunhada em uma mão, sem outra arma.' },
  { id: 'grandes', n: 'Combate com Armas Grandes', d: 'Pode rolar de novo 1 e 2 nos dados de dano de armas de duas mãos ou versáteis.' },
  { id: 'protecao', n: 'Proteção', d: 'Com escudo, usa a reação para impor desvantagem num ataque contra um aliado a 1,5 m.' },
  { id: 'duas', n: 'Combate com Duas Armas', d: 'Soma o modificador de habilidade ao dano do ataque da segunda mão.' },
  { id: 'cego', n: 'Luta às Cegas', d: 'Percepção às cegas de 3 m: enxerga criaturas invisíveis ou na escuridão nesse raio.', src: 'TCoE' },
  { id: 'intercepcao', n: 'Interceptação', d: 'Reação: reduz em 1d10 + proficiência o dano sofrido por um aliado a 1,5 m (com escudo ou arma).', src: 'TCoE' },
  { id: 'desarmado', n: 'Luta Desarmada', d: 'Golpes desarmados causam 1d6 + FOR (1d8 com as duas mãos livres); 1d4 por turno em criatura agarrada.', src: 'TCoE' },
  { id: 'arremesso', n: 'Combate com Arremesso', d: 'Saca armas de arremesso como parte do ataque e causa +2 de dano com elas.', src: 'TCoE' },
  { id: 'tecnica', n: 'Técnica Superior', d: 'Aprende uma manobra de Mestre de Batalha e ganha um dado de superioridade d6.', src: 'TCoE' },
  { id: 'guerreiro_abencoado', n: 'Guerreiro Abençoado', d: 'Aprende dois truques de clérigo (Carisma).', src: 'TCoE', only: ['paladino'] },
  { id: 'guerreiro_druidico', n: 'Guerreiro Druídico', d: 'Aprende dois truques de druida (Sabedoria).', src: 'TCoE', only: ['patrulheiro'] }
];

const CONDITIONS = [
  ['Agarrado', 'Deslocamento 0. Termina se quem agarra ficar incapacitado ou se for afastado.'],
  ['Amedrontado', 'Desvantagem em testes e ataques enquanto vê a fonte do medo; não pode se aproximar dela.'],
  ['Atordoado', 'Incapacitado, não se move, fala com dificuldade. Falha em resistências de FOR e DES; ataques contra têm vantagem.'],
  ['Caído', 'Só rasteja. Desvantagem em ataques. Ataques a 1,5 m contra têm vantagem; de longe, desvantagem.'],
  ['Cego', 'Falha em testes que exijam visão. Seus ataques têm desvantagem; ataques contra têm vantagem.'],
  ['Enfeitiçado', 'Não pode atacar quem o enfeitiçou; essa criatura tem vantagem em testes sociais contra você.'],
  ['Envenenado', 'Desvantagem em jogadas de ataque e testes de habilidade.'],
  ['Impedido', 'Deslocamento 0. Seus ataques têm desvantagem; ataques contra têm vantagem. Desvantagem em resistências de DES.'],
  ['Incapacitado', 'Não pode realizar ações nem reações.'],
  ['Inconsciente', 'Incapacitado, caído, larga o que segura. Falha em FOR e DES. Acertos a 1,5 m são críticos.'],
  ['Invisível', 'Não pode ser visto sem magia. Seus ataques têm vantagem; ataques contra têm desvantagem.'],
  ['Paralisado', 'Incapacitado, não se move nem fala. Falha em FOR e DES. Acertos a 1,5 m são críticos.'],
  ['Petrificado', 'Transformado em pedra: incapacitado, resistência a todo dano, imune a veneno e doença.'],
  ['Queimado', 'Em chamas: sofre 1d4 de dano de fogo no início de cada turno (ou o que o efeito indicar). Gasta uma ação para apagar o fogo; entrar na água ou ser coberto também apaga.'],
  ['Surdo', 'Não ouve; falha em testes que exijam audição.'],
  ['Concentrando', 'Mantendo uma magia de concentração. Ao sofrer dano: resistência de CON CD 10 ou metade do dano (o maior).']
];
const EXHAUSTION = ['Sem exaustão', '1: Desvantagem em testes de habilidade', '2: Deslocamento reduzido à metade', '3: Desvantagem em ataques e resistências',
  '4: PV máximo reduzido à metade', '5: Deslocamento reduzido a 0', '6: Morte'];

const SOURCES = {
  SRD: 'Regras Básicas / SRD', PHB: 'Livro do Jogador', XGtE: 'Guia de Xanathar para Todas as Coisas', TCoE: 'Caldeirão de Tasha para Todas as Coisas',
  SCAG: 'Guia do Aventureiro para a Costa da Espada', VRGtR: 'Guia de Van Richten para Ravenloft', CoS: 'A Maldição de Strahd',
  MPMM: 'Monstros do Multiverso', VGtM: 'Guia de Volo para Monstros', MToF: 'Tomo de Mordenkainen', EGtW: 'Guia do Explorador para Wildemount',
  FToD: 'Tesouro dos Dragões de Fizban', ERLW: 'Eberron: Das Cinzas da Última Guerra', GGtR: 'Guia do Mestre de Guildas de Ravnica',
  EEPC: 'Guia do Jogador dos Males Elementais', SCC: 'Strixhaven', MOoT: 'Odisseias Míticas de Theros', ToA: 'A Tumba da Aniquilação', GoS: 'Fantasmas de Saltmarsh', DMG: 'Livro do Mestre', TWBtW: 'A Natureza Além da Luz das Bruxas', CR: 'Critical Role (Caçador de Sangue)', DSotDQ: 'Dragonlance'
};

// Contêineres preenchidos pelos demais arquivos de dados
const SPELLS = [];
const RACES = [];
const CLASSES = [];
const SUBCLASSES = {};
const CLASS_CHOICES = {};
const BACKGROUNDS = [];
const FEATS = [];
