// Raças e linhagens. Formato descrito em docs/SCHEMA.md ("Raças").
'use strict';

// ============================================================ COMUNS
RACES.push(
  {
    id: 'anao', name: 'Anão', en: 'Dwarf', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 7.5, asi: { con: 2 }, darkvision: 18, resist: ['veneno'], langs: 'Comum e Anão',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como penumbra.'],
      ['Resiliência Anã', 'Vantagem em testes de resistência contra veneno e resistência a dano de veneno.'],
      ['Treinamento Anão em Combate', 'Proficiência com machado de batalha, machadinha, martelo leve e martelo de guerra.'],
      ['Proficiência com Ferramentas', 'Ferramentas de ferreiro, suprimentos de cervejeiro ou ferramentas de pedreiro (escolha uma).'],
      ['Especialização em Rochas', 'Dobro do bônus de proficiência em testes de História sobre trabalhos em pedra.'],
      ['Velocidade', 'Não é reduzida por armadura pesada.']
    ],
    subraces: [
      { id: 'colina', name: 'Anão da Colina', en: 'Hill Dwarf', src: 'SRD', asi: { sab: 1 }, hpPerLevel: 1,
        traits: [['Tenacidade Anã', '+1 ponto de vida máximo por nível.']] },
      { id: 'montanha', name: 'Anão da Montanha', en: 'Mountain Dwarf', src: 'PHB', asi: { for: 2 },
        traits: [['Treinamento Anão com Armaduras', 'Proficiência com armaduras leves e médias.']] },
      { id: 'duergar', name: 'Duergar (Anão Cinzento)', en: 'Duergar', src: 'MToF', asi: { for: 1 }, darkvision: 36,
        spells: [{ lvl: 3, en: 'Enlarge/Reduce', note: 'só ampliar, em si mesmo; 1×/descanso longo' },
                 { lvl: 5, en: 'Invisibility', note: 'em si mesmo; 1×/descanso longo' }],
        traits: [
          ['Visão no Escuro Superior', 'Sua visão no escuro alcança 36 m.'],
          ['Idioma Adicional', 'Fala, lê e escreve Subcomum.'],
          ['Resiliência Duergar', 'Vantagem em resistências contra ilusões e contra ser enfeitiçado ou paralisado.'],
          ['Magia Duergar', '3º nível: Aumentar em si mesmo. 5º: Invisibilidade em si. 1×/descanso longo cada; Inteligência. Não funciona sob luz solar direta.'],
          ['Sensibilidade à Luz Solar', 'Desvantagem em ataques e em Percepção (visão) quando você ou o alvo está sob luz solar direta.']
        ] }
    ]
  },
  {
    id: 'elfo', name: 'Elfo', en: 'Elf', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 9, asi: { des: 2 }, darkvision: 18, langs: 'Comum e Élfico',
    skillProf: ['percepcao'],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Sentidos Aguçados', 'Proficiência em Percepção.'],
      ['Ancestralidade Feérica', 'Vantagem contra ser enfeitiçado; magia não pode fazê-lo dormir.'],
      ['Transe', 'Medita 4 horas em vez de dormir 8.']
    ],
    subraces: [
      { id: 'alto', name: 'Alto Elfo', en: 'High Elf', src: 'SRD', asi: { int: 1 }, cantripChoice: 'W',
        traits: [
          ['Treinamento Élfico com Armas', 'Proficiência com espada longa, espada curta, arco curto e arco longo.'],
          ['Truque', 'Conhece um truque da lista de mago (Inteligência é a habilidade de conjuração).'],
          ['Idioma Adicional', 'Fala, lê e escreve um idioma extra.']
        ] },
      { id: 'floresta', name: 'Elfo da Floresta', en: 'Wood Elf', src: 'PHB', asi: { sab: 1 }, speed: 10.5,
        traits: [
          ['Treinamento Élfico com Armas', 'Proficiência com espada longa, espada curta, arco curto e arco longo.'],
          ['Pés Ligeiros', 'Seu deslocamento base é 10,5 m.'],
          ['Máscara da Natureza', 'Pode tentar se esconder mesmo só levemente obscurecido por folhagem, chuva forte, neve, névoa e afins.']
        ] },
      { id: 'drow', name: 'Drow (Elfo Negro)', en: 'Dark Elf (Drow)', src: 'PHB', asi: { car: 1 }, darkvision: 36,
        spells: [{ lvl: 1, en: 'Dancing Lights', note: 'Carisma' }, { lvl: 3, en: 'Faerie Fire', note: '1×/descanso longo' },
                 { lvl: 5, en: 'Darkness', note: '1×/descanso longo' }],
        traits: [
          ['Visão no Escuro Superior', 'Sua visão no escuro alcança 36 m.'],
          ['Sensibilidade à Luz Solar', 'Desvantagem em ataques e em Percepção (visão) quando você ou o alvo está sob luz solar direta.'],
          ['Magia Drow', 'Truque Globos de Luz. 3º nível: Fogo das Fadas; 5º: Escuridão (1×/descanso longo cada). Carisma é a habilidade.'],
          ['Treinamento Drow com Armas', 'Proficiência com rapieira, espada curta e besta de mão.']
        ] },
      { id: 'eladrin', name: 'Eladrin', en: 'Eladrin', src: 'MToF', asi: { car: 1 },
        traits: [
          ['Passo Feérico', 'Ação bônus: teleporta-se até 9 m para um espaço que possa ver. 1×/descanso curto ou longo.'],
          ['Estações', 'Você está ligado a uma estação, que pode trocar ao fim de um descanso longo. Do 3º nível em diante, o Passo Feérico ganha o efeito dela (CD 8 + prof. + CAR).'],
          ['Outono', 'Após teleportar, até 2 criaturas a 3 m de você fazem resistência de Sabedoria ou ficam enfeitiçadas por 1 minuto (ou até sofrerem dano).'],
          ['Inverno', 'Antes de teleportar, uma criatura a 1,5 m faz resistência de Sabedoria ou fica amedrontada até o fim do seu próximo turno.'],
          ['Primavera', 'Pode tocar uma criatura voluntária a 1,5 m e teleportá-la no seu lugar.'],
          ['Verão', 'Após teleportar, criaturas à sua escolha a 1,5 m sofrem dano de fogo igual ao seu modificador de Carisma (mínimo 1).']
        ] },
      { id: 'shadar_kai', name: 'Shadar-kai', en: 'Shadar-kai', src: 'MToF', asi: { con: 1 }, resist: ['necrótico'],
        traits: [
          ['Resistência Necrótica', 'Resistência a dano necrótico.'],
          ['Bênção da Rainha Corvo', 'Ação bônus: teleporta-se até 9 m; 1×/descanso longo. Do 3º nível em diante, ganha resistência a todo dano até o início do seu próximo turno.']
        ] },
      { id: 'marinho', name: 'Elfo Marinho', en: 'Sea Elf', src: 'MToF', asi: { con: 1 }, speeds: { natacao: 9 },
        traits: [
          ['Treinamento dos Elfos Marinhos', 'Proficiência com lança, tridente, besta leve e rede.'],
          ['Filho do Mar', 'Deslocamento de natação de 9 m; respira ar e água.'],
          ['Amigo do Mar', 'Comunica ideias simples, por gestos e sons, a feras que tenham deslocamento de natação.'],
          ['Idioma Adicional', 'Fala, lê e escreve Aquan.']
        ] }
    ]
  },
  {
    id: 'halfling', name: 'Halfling', en: 'Halfling', src: 'SRD', group: 'Comuns',
    size: 'Pequeno', speed: 7.5, asi: { des: 2 }, langs: 'Comum e Halfling',
    traits: [
      ['Sortudo', 'Ao tirar 1 no d20 de ataque, teste ou resistência, rola de novo e usa o novo resultado.'],
      ['Bravura', 'Vantagem em testes de resistência contra ficar amedrontado.'],
      ['Agilidade Halfling', 'Pode atravessar o espaço de criaturas de tamanho maior que o seu.']
    ],
    subraces: [
      { id: 'pes_leves', name: 'Pés-Leves', en: 'Lightfoot', src: 'SRD', asi: { car: 1 },
        traits: [['Furtividade Natural', 'Pode tentar se esconder atrás de uma criatura pelo menos um tamanho maior.']] },
      { id: 'robusto', name: 'Robusto', en: 'Stout', src: 'PHB', asi: { con: 1 }, resist: ['veneno'],
        traits: [['Resiliência dos Robustos', 'Vantagem em testes de resistência contra veneno e resistência a dano de veneno.']] },
      { id: 'fantasmagorico', name: 'Fantasmagórico', en: 'Ghostwise', src: 'SCAG', asi: { sab: 1 },
        traits: [['Fala Silenciosa', 'Fala telepaticamente com uma criatura por vez a até 9 m; ela precisa entender um idioma que você conheça.']] }
    ]
  },
  {
    id: 'humano', name: 'Humano', en: 'Human', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 9, asi: { for: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 }, langs: 'Comum e um idioma à escolha',
    traits: [['Versatilidade', '+1 em todos os valores de habilidade.']], subraces: []
  },
  {
    id: 'humano_variante', name: 'Humano Variante', en: 'Variant Human', src: 'PHB', group: 'Comuns',
    size: 'Médio', speed: 9, asiChoice: { count: 2, amount: 1, exclude: [] }, langs: 'Comum e um idioma à escolha',
    skillChoice: { n: 1, from: 'any' }, feat: true,
    traits: [
      ['Aumento de Habilidade', '+1 em dois valores de habilidade diferentes à sua escolha.'],
      ['Perícia', 'Proficiência em uma perícia à sua escolha.'],
      ['Talento', 'Ganha um talento à sua escolha no 1º nível.']
    ], subraces: []
  },
  {
    id: 'draconato', name: 'Draconato', en: 'Dragonborn', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 9, asi: { for: 2, car: 1 }, langs: 'Comum e Dracônico', dragonChoice: true,
    traits: [
      ['Ancestral Dracônico', 'Escolha um tipo de dragão: define o tipo de dano, a área e a resistência do sopro.'],
      ['Arma de Sopro', 'Ação: 2d6 de dano (3d6 no 6º, 4d6 no 11º, 5d6 no 16º), metade se passar. CD 8 + CON + prof. 1×/descanso curto ou longo.'],
      ['Resistência a Dano', 'Resistência ao tipo de dano do seu ancestral.']
    ], subraces: []
  },
  {
    id: 'gnomo', name: 'Gnomo', en: 'Gnome', src: 'SRD', group: 'Comuns',
    size: 'Pequeno', speed: 7.5, asi: { int: 2 }, darkvision: 18, langs: 'Comum e Gnômico',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Esperteza Gnômica', 'Vantagem em resistências de Inteligência, Sabedoria e Carisma contra magia.']
    ],
    subraces: [
      { id: 'rochas', name: 'Gnomo das Rochas', en: 'Rock Gnome', src: 'SRD', asi: { con: 1 },
        traits: [
          ['Conhecimento de Artífice', 'Dobro da proficiência em História sobre itens mágicos, alquímicos ou tecnológicos.'],
          ['Engenhoqueiro', 'Proficiência com ferramentas de funileiro; em 1 hora e 10 po, cria um pequeno dispositivo mecânico (até 3 ativos).']
        ] },
      { id: 'floresta', name: 'Gnomo da Floresta', en: 'Forest Gnome', src: 'PHB', asi: { des: 1 },
        spells: [{ lvl: 1, en: 'Minor Illusion', note: 'Inteligência' }],
        traits: [
          ['Ilusionista Nato', 'Conhece o truque Ilusão Menor (Inteligência é a habilidade de conjuração).'],
          ['Falar com Bestas Pequenas', 'Comunica ideias simples, por sons e gestos, a feras Pequenas ou menores.']
        ] },
      { id: 'profundezas', name: 'Gnomo das Profundezas (Svirfneblin)', en: 'Deep Gnome (Svirfneblin)', src: 'MToF', asi: { des: 1 }, darkvision: 36,
        traits: [
          ['Visão no Escuro Superior', 'Sua visão no escuro alcança 36 m.'],
          ['Camuflagem nas Rochas', 'Vantagem em testes de Furtividade para se esconder em terreno rochoso.'],
          ['Idioma Adicional', 'Fala, lê e escreve Subcomum.']
        ] }
    ]
  },
  {
    id: 'meio_elfo', name: 'Meio-Elfo', en: 'Half-Elf', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 9, asi: { car: 2 }, asiChoice: { count: 2, amount: 1, exclude: ['car'] }, darkvision: 18,
    skillChoice: { n: 2, from: 'any' }, langs: 'Comum, Élfico e um à escolha',
    traits: [
      ['Aumento de Habilidade', '+2 em Carisma e +1 em outros dois valores à sua escolha.'],
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Ancestralidade Feérica', 'Vantagem contra ser enfeitiçado; magia não pode fazê-lo dormir.'],
      ['Versatilidade em Perícias', 'Proficiência em duas perícias à sua escolha.']
    ], subraces: []
  },
  {
    id: 'meio_orc', name: 'Meio-Orc', en: 'Half-Orc', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 9, asi: { for: 2, con: 1 }, darkvision: 18, langs: 'Comum e Orc', skillProf: ['intimidacao'],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Ameaçador', 'Proficiência em Intimidação.'],
      ['Resistência Implacável', 'Ao cair a 0 PV sem morrer, fica com 1 PV. Uma vez por descanso longo.'],
      ['Ataques Selvagens', 'Em acerto crítico corpo a corpo, rola um dado de dano da arma a mais.']
    ], subraces: []
  },
  {
    id: 'tiferino', name: 'Tiferino', en: 'Tiefling', src: 'SRD', group: 'Comuns',
    size: 'Médio', speed: 9, asi: { car: 2 }, darkvision: 18, resist: ['fogo'], langs: 'Comum e Infernal',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Resistência Infernal', 'Resistência a dano de fogo.'],
      ['Linhagem Infernal', 'Sua linhagem (sub-raça) define o segundo bônus de habilidade e as magias inatas. Carisma é a habilidade de conjuração.']
    ],
    subraces: [
      { id: 'asmodeus', name: 'Linhagem de Asmodeus (padrão)', en: 'Asmodeus', src: 'SRD', asi: { int: 1 },
        spells: [{ lvl: 1, en: 'Thaumaturgy', note: 'Carisma' }, { lvl: 3, en: 'Hellish Rebuke', note: '2º nível; 1×/descanso longo' },
                 { lvl: 5, en: 'Darkness', note: '1×/descanso longo' }],
        traits: [['Legado Infernal', 'Truque Taumaturgia. 3º nível: Repreensão Infernal (2º nível); 5º: Escuridão. 1×/descanso longo cada.']] },
      { id: 'baalzebul', name: 'Linhagem de Baalzebul', en: 'Baalzebul', src: 'MToF', asi: { int: 1 },
        spells: [{ lvl: 1, en: 'Thaumaturgy', note: 'Carisma' }, { lvl: 3, en: 'Ray of Sickness', note: '2º nível; 1×/descanso longo' },
                 { lvl: 5, en: 'Crown of Madness', note: '1×/descanso longo' }],
        traits: [['Legado de Maladomini', 'Truque Taumaturgia. 3º nível: Raio Adoecente (2º nível); 5º: Coroa da Loucura. 1×/descanso longo cada.']] },
      { id: 'dispater', name: 'Linhagem de Dispater', en: 'Dispater', src: 'MToF', asi: { des: 1 },
        spells: [{ lvl: 1, en: 'Thaumaturgy', note: 'Carisma' }, { lvl: 3, en: 'Disguise Self', note: '1×/descanso longo' },
                 { lvl: 5, en: 'Detect Thoughts', note: '1×/descanso longo' }],
        traits: [['Legado de Dis', 'Truque Taumaturgia. 3º nível: Disfarçar-se; 5º: Detectar Pensamentos. 1×/descanso longo cada.']] },
      { id: 'fierna', name: 'Linhagem de Fierna', en: 'Fierna', src: 'MToF', asi: { sab: 1 },
        spells: [{ lvl: 1, en: 'Friends', note: 'Carisma' }, { lvl: 3, en: 'Charm Person', note: '2º nível; 1×/descanso longo' },
                 { lvl: 5, en: 'Suggestion', note: '1×/descanso longo' }],
        traits: [['Legado de Phlegethos', 'Truque Amizade. 3º nível: Enfeitiçar Pessoa (2º nível); 5º: Sugestão. 1×/descanso longo cada.']] },
      { id: 'glasya', name: 'Linhagem de Glasya', en: 'Glasya', src: 'MToF', asi: { des: 1 },
        spells: [{ lvl: 1, en: 'Minor Illusion', note: 'Carisma' }, { lvl: 3, en: 'Disguise Self', note: '1×/descanso longo' },
                 { lvl: 5, en: 'Invisibility', note: '1×/descanso longo' }],
        traits: [['Legado de Malbolge', 'Truque Ilusão Menor. 3º nível: Disfarçar-se; 5º: Invisibilidade. 1×/descanso longo cada.']] },
      { id: 'levistus', name: 'Linhagem de Levistus', en: 'Levistus', src: 'MToF', asi: { con: 1 },
        spells: [{ lvl: 1, en: 'Ray of Frost', note: 'Carisma' }, { lvl: 3, en: 'Armor of Agathys', note: '2º nível; 1×/descanso longo' },
                 { lvl: 5, en: 'Darkness', note: '1×/descanso longo' }],
        traits: [['Legado de Stygia', 'Truque Raio de Gelo. 3º nível: Armadura de Agathys (2º nível); 5º: Escuridão. 1×/descanso longo cada.']] },
      { id: 'mammon', name: 'Linhagem de Mammon', en: 'Mammon', src: 'MToF', asi: { int: 1 },
        spells: [{ lvl: 1, en: 'Mage Hand', note: 'Carisma' }, { lvl: 3, en: 'Tenser\'s Floating Disk', note: '1×/descanso longo' },
                 { lvl: 5, en: 'Arcane Lock', note: '1×/descanso longo' }],
        traits: [['Legado de Minauros', 'Truque Mãos Mágicas. 3º nível: Disco Flutuante; 5º: Tranca Arcana. 1×/descanso longo cada.']] },
      { id: 'mefistofeles', name: 'Linhagem de Mefistófeles', en: 'Mephistopheles', src: 'MToF', asi: { int: 1 },
        spells: [{ lvl: 1, en: 'Mage Hand', note: 'Carisma' }, { lvl: 3, en: 'Burning Hands', note: '2º nível; 1×/descanso longo' },
                 { lvl: 5, en: 'Flame Blade', note: '1×/descanso longo' }],
        traits: [['Legado de Cania', 'Truque Mãos Mágicas. 3º nível: Mãos Flamejantes (2º nível); 5º: Lâmina Flamejante. 1×/descanso longo cada.']] },
      { id: 'zariel', name: 'Linhagem de Zariel', en: 'Zariel', src: 'MToF', asi: { for: 1 },
        spells: [{ lvl: 1, en: 'Thaumaturgy', note: 'Carisma' }, { lvl: 3, en: 'Searing Smite', note: '2º nível; 1×/descanso longo' },
                 { lvl: 5, en: 'Branding Smite', note: '1×/descanso longo' }],
        traits: [['Legado de Avernus', 'Truque Taumaturgia. 3º nível: Golpe Cauterizante (2º nível); 5º: Golpe Marcante. 1×/descanso longo cada.']] }
    ]
  }
);

// ============================================================ LINHAGENS DE RAVENLOFT (VRGtR)
RACES.push(
  {
    id: 'dhampir', name: 'Dhampir', en: 'Dhampir', src: 'VRGtR', group: 'Linhagens de Ravenloft',
    size: 'Médio ou Pequeno', speed: 10.5, speeds: { escalada: 10.5 }, asiFlex: true, darkvision: 18,
    langs: 'Comum e um idioma à escolha', skillChoice: { n: 2, from: 'any' },
    attacks: [{ n: 'Mordida Vampírica', dmg: '1d4', dt: 'perfurante', abil: 'con' }],
    resources: [{ n: 'Mordida Fortalecedora', max: 'pb', rest: 'longo' }],
    traits: [
      ['Tipo de Criatura', 'Humanoide. Meio-vivo, preso entre a vida e a morte, com uma fome que precisa saciar (sangue, sonhos, energia vital…).'],
      ['Legado Ancestral', 'Duas perícias à escolha. Se substituir uma raça, pode manter as perícias e os deslocamentos de escalada, voo ou natação dela.'],
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Natureza Imortal', 'Você não precisa respirar.'],
      ['Escalada de Aranha', 'Deslocamento de escalada igual ao de caminhada. No 3º nível, anda por paredes e tetos com as mãos livres.'],
      ['Mordida Vampírica', 'Arma natural (simples, proficiente): 1d4 + CON perfurante, ataque com CON. Vantagem no ataque se estiver com metade dos PV ou menos.'],
      ['Mordida Fortalecedora', 'Ao morder criatura (não constructo nem morto-vivo): cura o dano causado ou soma-o ao próximo teste ou ataque. Usos = prof./descanso longo.']
    ], subraces: []
  },
  {
    id: 'hexblood', name: 'Hexblood (Sangue-Maldito)', en: 'Hexblood', src: 'VRGtR', group: 'Linhagens de Ravenloft',
    size: 'Médio ou Pequeno', speed: 9, asiFlex: true, darkvision: 18,
    langs: 'Comum e um idioma à escolha', skillChoice: { n: 2, from: 'any' },
    spells: [{ lvl: 1, en: 'Disguise Self', note: '1×/descanso longo ou com espaços de magia' },
             { lvl: 1, en: 'Hex', note: '1×/descanso longo ou com espaços de magia' }],
    traits: [
      ['Tipo de Criatura', 'Feérico. Você foi tocado pela magia das bruxas (hags) e pode um dia se tornar uma.'],
      ['Legado Ancestral', 'Duas perícias à escolha. Se substituir uma raça, pode manter as perícias e os deslocamentos de escalada, voo ou natação dela.'],
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Amuleto Sinistro', 'Ação bônus: remove unha, dente ou mecha de cabelo, que vira um amuleto mágico até o próximo descanso longo (quando a parte volta a crescer).'],
      ['Amuleto: Mensagem Telepática', 'Ação: envia mensagem de até 25 palavras a quem estiver com o amuleto, a até 16 km; a criatura pode responder.'],
      ['Amuleto: Visão Remota', 'Ação, a até 16 km: transe de 1 minuto em que vê e ouve a partir do amuleto, cego e surdo ao seu redor. Depois, o amuleto é destruído.'],
      ['Magia de Bruxa', 'Conjura Disfarçar-se e Bruxaria 1×/descanso longo cada sem gastar espaço (ou com espaços). Habilidade: INT, SAB ou CAR, à escolha.']
    ], subraces: []
  },
  {
    id: 'renascido', name: 'Renascido', en: 'Reborn', src: 'VRGtR', group: 'Linhagens de Ravenloft',
    size: 'Médio ou Pequeno', speed: 9, asiFlex: true, resist: ['veneno'],
    langs: 'Comum e um idioma à escolha', skillChoice: { n: 2, from: 'any' },
    traits: [
      ['Tipo de Criatura', 'Humanoide. Você morreu e voltou (ou foi construído), com lembranças fragmentadas de uma vida anterior.'],
      ['Legado Ancestral', 'Duas perícias à escolha. Se substituir uma raça, pode manter as perícias e os deslocamentos de escalada, voo ou natação dela.'],
      ['Natureza Imortal: Vigor', 'Vantagem em resistências contra doença e veneno, resistência a dano de veneno e vantagem em testes de resistência contra a morte.'],
      ['Natureza Imortal: Corpo', 'Não precisa comer, beber nem respirar.'],
      ['Natureza Imortal: Vigília', 'Não dorme e magia não o faz dormir. Completa um descanso longo em 4 horas, imóvel e inativo, mas consciente.'],
      ['Conhecimento de uma Vida Passada', 'Ao fazer um teste de habilidade que use uma perícia, soma 1d6 ao resultado. Usos = bônus de proficiência por descanso longo.']
    ], subraces: []
  }
);

// ============================================================ OUTRAS
RACES.push(
  {
    id: 'linhagem_personalizada', name: 'Linhagem Personalizada', en: 'Custom Lineage', src: 'TCoE', group: 'Outras',
    size: 'Médio ou Pequeno', speed: 9, asiChoice: { count: 1, amount: 2, exclude: [] },
    langs: 'Comum e um idioma à escolha', skillChoice: { n: 1, from: 'any' }, feat: true,
    traits: [
      ['Tipo de Criatura', 'Humanoide. Você define a aparência e a origem da sua linhagem.'],
      ['Aumento de Habilidade', '+2 em um valor de habilidade à sua escolha.'],
      ['Talento', 'Ganha um talento à sua escolha no 1º nível (precisa cumprir os pré-requisitos).'],
      ['Traço Variável', 'Escolha: visão no escuro de 18 m OU proficiência em uma perícia. Se ficar com a visão no escuro, não marque a perícia racial.']
    ], subraces: []
  }
);

// ============================================================ EXÓTICAS
RACES.push(
  {
    id: 'aasimar', name: 'Aasimar', en: 'Aasimar', src: 'VGtM', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { car: 2 }, darkvision: 18, resist: ['necrótico', 'radiante'], langs: 'Comum e Celestial',
    spells: [{ lvl: 1, en: 'Light', note: 'Carisma' }],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Resistência Celestial', 'Resistência a dano necrótico e radiante.'],
      ['Mãos Curativas', 'Ação: toca uma criatura e cura PV iguais ao seu nível. 1×/descanso longo.'],
      ['Portador da Luz', 'Conhece o truque Luz (Carisma é a habilidade de conjuração).']
    ],
    subraces: [
      { id: 'protetor', name: 'Aasimar Protetor', en: 'Protector Aasimar', src: 'VGtM', asi: { sab: 1 },
        traits: [['Alma Radiante', '3º nível, ação, 1 min, 1×/descanso longo: voo de 9 m e, 1×/turno, +dano radiante igual ao seu nível num alvo de ataque ou magia.']] },
      { id: 'flagelo', name: 'Aasimar Flagelo', en: 'Scourge Aasimar', src: 'VGtM', asi: { con: 1 },
        traits: [['Consumo Radiante', '3º nível, ação, 1 min, 1×/descanso longo: emite luz (3 m); no fim de cada turno seu, você e criaturas a 3 m sofrem metade do seu nível em dano radiante.'],
                 ['Consumo Radiante: Dano', 'Enquanto durar, 1×/turno causa dano radiante extra igual ao seu nível a um alvo de ataque ou magia.']] },
      { id: 'caido', name: 'Aasimar Caído', en: 'Fallen Aasimar', src: 'VGtM', asi: { for: 1 },
        traits: [['Mortalha Necrótica', '3º nível, ação, 1×/descanso longo: criaturas a 3 m fazem resistência de CAR (CD 8 + prof. + CAR) ou ficam amedrontadas até o fim do seu próximo turno.'],
                 ['Mortalha Necrótica: Dano', 'Por 1 minuto, 1×/turno causa dano necrótico extra igual ao seu nível a um alvo de ataque ou magia.']] }
    ]
  },
  {
    id: 'tabaxi', name: 'Tabaxi', en: 'Tabaxi', src: 'VGtM', group: 'Exóticas',
    size: 'Médio', speed: 9, speeds: { escalada: 6 }, asi: { des: 2, car: 1 }, darkvision: 18, langs: 'Comum e um idioma à escolha',
    skillProf: ['percepcao', 'furtividade'],
    attacks: [{ n: 'Garras', dmg: '1d4', dt: 'cortante', abil: 'for' }],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Agilidade Felina', 'Ao se mover no seu turno, pode dobrar o deslocamento até o fim do turno. Só recarrega depois de um turno sem se mover.'],
      ['Garras de Gato', 'Deslocamento de escalada de 6 m. Ataques desarmados com as garras causam 1d4 + FOR cortante.'],
      ['Talento Felino', 'Proficiência em Percepção e Furtividade.']
    ], subraces: []
  },
  {
    id: 'goliath', name: 'Goliath', en: 'Goliath', src: 'VGtM', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { for: 2, con: 1 }, langs: 'Comum e Gigante', skillProf: ['atletismo'],
    traits: [
      ['Atleta Nato', 'Proficiência em Atletismo.'],
      ['Resistência da Pedra', 'Reação ao sofrer dano: reduz o dano em 1d12 + CON. 1×/descanso curto ou longo.'],
      ['Constituição Poderosa', 'Conta como um tamanho maior para capacidade de carga e peso que empurra, arrasta ou levanta.'],
      ['Nascido nas Montanhas', 'Aclimatado a grandes altitudes e naturalmente adaptado a climas frios.']
    ], subraces: []
  },
  {
    id: 'firbolg', name: 'Firbolg', en: 'Firbolg', src: 'VGtM', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { sab: 2, for: 1 }, langs: 'Comum, Élfico e Gigante',
    spells: [{ lvl: 1, en: 'Detect Magic', note: '1×/descanso curto; Sabedoria' }, { lvl: 1, en: 'Disguise Self', note: '1×/descanso curto; Sabedoria' }],
    traits: [
      ['Magia Firbolg', 'Conjura Detectar Magia e Disfarçar-se (pode parecer até 90 cm mais baixo), 1×/descanso curto ou longo cada. Sabedoria.'],
      ['Passo Oculto', 'Ação bônus: fica invisível até o início do seu próximo turno ou até atacar, causar dano ou forçar uma resistência. 1×/descanso curto.'],
      ['Constituição Poderosa', 'Conta como um tamanho maior para capacidade de carga e peso que empurra, arrasta ou levanta.'],
      ['Fala das Feras e Folhas', 'Comunica ideias simples a feras e plantas (elas não respondem). Vantagem em testes de Carisma para influenciá-las.']
    ], subraces: []
  },
  {
    id: 'kenku', name: 'Kenku', en: 'Kenku', src: 'VGtM', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { des: 2, sab: 1 }, langs: 'Entende Comum e Auran, mas só fala por imitação',
    skillChoice: { n: 2, from: ['acrobacia', 'enganacao', 'furtividade', 'prestidigitacao'] },
    traits: [
      ['Falsificador Perito', 'Copia a caligrafia e o trabalho manual alheios; vantagem em testes para produzir falsificações ou duplicatas.'],
      ['Treinamento Kenku', 'Proficiência em duas perícias entre Acrobacia, Enganação, Furtividade e Prestidigitação.'],
      ['Imitação', 'Imita sons e vozes que ouviu. Quem ouve percebe a farsa com Intuição contra a sua Enganação.']
    ], subraces: []
  },
  {
    id: 'tritao', name: 'Tritão', en: 'Triton', src: 'VGtM', group: 'Exóticas',
    size: 'Médio', speed: 9, speeds: { natacao: 9 }, asi: { for: 1, con: 1, car: 1 }, resist: ['frio'], langs: 'Comum e Primordial',
    spells: [{ lvl: 1, en: 'Fog Cloud', note: '1×/descanso longo; Carisma' }, { lvl: 3, en: 'Gust of Wind', note: '1×/descanso longo' },
             { lvl: 5, en: 'Wall of Water', note: '1×/descanso longo' }],
    traits: [
      ['Anfíbio', 'Respira ar e água. Deslocamento de natação de 9 m.'],
      ['Controle do Ar e da Água', 'Conjura Névoa Obscurecente; no 3º nível, Lufada de Vento; no 5º, Muralha de Água. 1×/descanso longo cada. Carisma.'],
      ['Emissário do Mar', 'Comunica ideias simples a feras que respiram água; elas entendem, mas você não as entende.'],
      ['Guardiões das Profundezas', 'Resistência a dano de frio; ignora as penalidades de ambientes submarinos profundos.']
    ], subraces: []
  },
  {
    id: 'aarakocra', name: 'Aarakocra', en: 'Aarakocra', src: 'EEPC', group: 'Exóticas',
    size: 'Médio', speed: 7.5, speeds: { voo: 15 }, asi: { des: 2, sab: 1 }, langs: 'Comum, Aarakocra e Auran',
    attacks: [{ n: 'Garras', dmg: '1d4', dt: 'cortante', abil: 'for' }],
    traits: [
      ['Voo', 'Deslocamento de voo de 15 m. Não pode voar usando armadura média ou pesada.'],
      ['Garras', 'Ataques desarmados com as garras causam 1d4 + FOR cortante.']
    ], subraces: []
  },
  {
    id: 'genasi', name: 'Genasi', en: 'Genasi', src: 'EEPC', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { con: 2 }, langs: 'Comum e Primordial',
    traits: [['Herança Elemental', 'Sua sub-raça define o elemento que corre no seu sangue. Constituição é a habilidade das magias inatas.']],
    subraces: [
      { id: 'ar', name: 'Genasi do Ar', en: 'Air Genasi', src: 'EEPC', asi: { des: 1 },
        spells: [{ lvl: 1, en: 'Levitate', note: '1×/descanso longo; Constituição' }],
        traits: [['Fôlego Interminável', 'Prende a respiração indefinidamente enquanto não estiver incapacitado.'],
                 ['Misturar-se ao Vento', 'Conjura Levitação 1×/descanso longo, sem componentes materiais.']] },
      { id: 'terra', name: 'Genasi da Terra', en: 'Earth Genasi', src: 'EEPC', asi: { for: 1 },
        spells: [{ lvl: 1, en: 'Pass without Trace', note: '1×/descanso longo; Constituição' }],
        traits: [['Caminhar na Terra', 'Atravessa terreno difícil feito de terra ou pedra sem gastar movimento extra.'],
                 ['Fundir-se à Pedra', 'Conjura Passos sem Pegadas 1×/descanso longo, sem componentes materiais.']] },
      { id: 'fogo', name: 'Genasi do Fogo', en: 'Fire Genasi', src: 'EEPC', asi: { int: 1 }, darkvision: 18, resist: ['fogo'],
        spells: [{ lvl: 1, en: 'Produce Flame', note: 'Constituição' }, { lvl: 3, en: 'Burning Hands', note: '1×/descanso longo' }],
        traits: [['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra (em tons de vermelho).'],
                 ['Resistência ao Fogo', 'Resistência a dano de fogo.'],
                 ['Alcançar as Chamas', 'Conhece o truque Produzir Chamas. No 3º nível, conjura Mãos Flamejantes 1×/descanso longo.']] },
      { id: 'agua', name: 'Genasi da Água', en: 'Water Genasi', src: 'EEPC', asi: { sab: 1 }, resist: ['ácido'], speeds: { natacao: 9 },
        spells: [{ lvl: 1, en: 'Shape Water', note: 'Constituição' }, { lvl: 3, en: 'Create or Destroy Water', note: '2º nível; 1×/descanso longo' }],
        traits: [['Resistência a Ácido', 'Resistência a dano de ácido.'],
                 ['Anfíbio', 'Respira ar e água. Deslocamento de natação de 9 m.'],
                 ['Chamado das Ondas', 'Conhece o truque Moldar Água. No 3º nível, conjura Criar ou Destruir Água (2º nível) 1×/descanso longo.']] }
    ]
  },
  {
    id: 'tortle', name: 'Tortle', en: 'Tortle', src: 'EGtW', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { for: 2, sab: 1 }, langs: 'Comum e Aquan', skillProf: ['sobrevivencia'],
    ac: { base: 17, abil: [] },
    attacks: [{ n: 'Garras', dmg: '1d4', dt: 'cortante', abil: 'for' }],
    traits: [
      ['Garras', 'Ataques desarmados com as garras causam 1d4 + FOR cortante.'],
      ['Prender a Respiração', 'Prende a respiração por até 1 hora.'],
      ['Armadura Natural', 'CA base 17 (Destreza não se aplica). Não se beneficia de armaduras; escudos funcionam normalmente.'],
      ['Defesa do Casco', 'Ação: recolhe-se. +4 na CA e vantagem em resistências de FOR e CON; fica caído, deslocamento 0, desvantagem em DES, sem reações.'],
      ['Defesa do Casco: Sair', 'Enquanto recolhido, a única ação possível é uma ação bônus para sair do casco.'],
      ['Instinto de Sobrevivência', 'Proficiência em Sobrevivência.']
    ], subraces: []
  },
  {
    id: 'harengon', name: 'Harengon', en: 'Harengon', src: 'TWBtW', group: 'Exóticas',
    size: 'Médio ou Pequeno', speed: 9, asiFlex: true, langs: 'Comum e um idioma à escolha', skillProf: ['percepcao'],
    traits: [
      ['Gatilho de Lebre', 'Soma o bônus de proficiência às jogadas de iniciativa.'],
      ['Sentidos Leporinos', 'Proficiência em Percepção.'],
      ['Pés de Sorte', 'Ao falhar numa resistência de Destreza, reação: rola 1d4 e soma ao resultado. Não funciona caído ou com deslocamento 0.'],
      ['Salto de Coelho', 'Ação bônus: salta 1,5 m × bônus de proficiência sem provocar ataques de oportunidade. Usos = prof./descanso longo.']
    ], subraces: []
  },
  {
    id: 'fada', name: 'Fada', en: 'Fairy', src: 'TWBtW', group: 'Exóticas',
    size: 'Pequeno', speed: 9, speeds: { voo: 9 }, asiFlex: true, langs: 'Comum e um idioma à escolha',
    spells: [{ lvl: 1, en: 'Druidcraft', note: 'INT, SAB ou CAR' }, { lvl: 3, en: 'Faerie Fire', note: '1×/descanso longo ou com espaços' },
             { lvl: 5, en: 'Enlarge/Reduce', note: '1×/descanso longo ou com espaços' }],
    traits: [
      ['Tipo de Criatura', 'Feérico.'],
      ['Voo', 'Deslocamento de voo igual ao de caminhada. Não pode voar usando armadura média ou pesada.'],
      ['Magia das Fadas', 'Truque Druidismo. 3º nível: Fogo das Fadas; 5º: Aumentar/Reduzir. 1×/descanso longo cada ou com espaços. INT, SAB ou CAR.']
    ], subraces: []
  },
  {
    id: 'satiro', name: 'Sátiro', en: 'Satyr', src: 'MPMM', group: 'Exóticas',
    size: 'Médio', speed: 10.5, asi: { car: 2, des: 1 }, langs: 'Comum e Silvestre', skillProf: ['atuacao', 'persuasao'],
    attacks: [{ n: 'Chifrada', dmg: '1d4', dt: 'contundente', abil: 'for' }],
    traits: [
      ['Tipo de Criatura', 'Feérico.'],
      ['Chifrada', 'Ataques desarmados com a cabeça e os chifres causam 1d4 + FOR contundente.'],
      ['Resistência à Magia', 'Vantagem em testes de resistência contra magias e outros efeitos mágicos.'],
      ['Saltos Alegres', 'Ao fazer um salto em distância ou em altura, rola 1d8 e soma o resultado, em pés (1d8 × 30 cm), à distância do salto.'],
      ['Festeiro', 'Proficiência em Atuação, Persuasão e um instrumento musical à escolha.']
    ], subraces: []
  },
  {
    id: 'corujideo', name: 'Corujídeo', en: 'Owlin', src: 'SCC', group: 'Exóticas',
    size: 'Médio ou Pequeno', speed: 9, speeds: { voo: 9 }, asiFlex: true, darkvision: 36, langs: 'Comum e um idioma à escolha',
    skillProf: ['furtividade'],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 36 m como luz plena, e no escuro como penumbra.'],
      ['Voo', 'Deslocamento de voo igual ao de caminhada. Não pode voar usando armadura média ou pesada.'],
      ['Penas Silenciosas', 'Proficiência em Furtividade.']
    ], subraces: []
  },
  {
    id: 'githyanki', name: 'Githyanki', en: 'Githyanki', src: 'MToF', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { for: 2, int: 1 }, langs: 'Comum, Gith e um idioma à escolha',
    skillChoice: { n: 1, from: 'any' },
    spells: [{ lvl: 1, en: 'Mage Hand', note: 'mão invisível; Inteligência' }, { lvl: 3, en: 'Jump', note: '1×/descanso longo' },
             { lvl: 5, en: 'Misty Step', note: '1×/descanso longo' }],
    traits: [
      ['Maestria Decadente', 'Um idioma adicional e proficiência em uma perícia OU uma ferramenta à escolha.'],
      ['Prodígio Marcial', 'Proficiência com armaduras leves e médias, espada curta, espada longa e espada grande.'],
      ['Psiônica Githyanki', 'Truque Mãos Mágicas (mão invisível). 3º nível: Salto; 5º: Passo Nebuloso. 1×/descanso longo cada, sem componentes. Inteligência.']
    ], subraces: []
  },
  {
    id: 'githzerai', name: 'Githzerai', en: 'Githzerai', src: 'MToF', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { sab: 2, int: 1 }, langs: 'Comum e Gith',
    spells: [{ lvl: 1, en: 'Mage Hand', note: 'mão invisível; Sabedoria' }, { lvl: 3, en: 'Shield', note: '1×/descanso longo' },
             { lvl: 5, en: 'Detect Thoughts', note: '1×/descanso longo' }],
    traits: [
      ['Disciplina Mental', 'Vantagem em testes de resistência contra ser enfeitiçado ou amedrontado.'],
      ['Psiônica Githzerai', 'Truque Mãos Mágicas (mão invisível). 3º nível: Escudo Arcano; 5º: Detectar Pensamentos. 1×/descanso longo cada, sem componentes. Sabedoria.']
    ], subraces: []
  },
  {
    id: 'changeling', name: 'Changeling (Cambiante)', en: 'Changeling', src: 'ERLW', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { car: 2 }, asiChoice: { count: 1, amount: 1, exclude: ['car'] }, langs: 'Comum e dois idiomas à escolha',
    skillChoice: { n: 2, from: ['enganacao', 'intuicao', 'intimidacao', 'persuasao'] },
    traits: [
      ['Aumento de Habilidade', '+2 em Carisma e +1 em outro valor à sua escolha.'],
      ['Metamorfo', 'Ação: muda aparência e voz (cor, cabelo, sexo, altura e peso, mesmo tamanho). Roupas e equipamento não mudam. Volta ao normal se morrer.'],
      ['Instintos de Changeling', 'Proficiência em duas perícias entre Enganação, Intuição, Intimidação e Persuasão.']
    ], subraces: []
  },
  {
    id: 'leonin', name: 'Leonino', en: 'Leonin', src: 'MOoT', group: 'Exóticas',
    size: 'Médio', speed: 10.5, asi: { con: 2, for: 1 }, darkvision: 18, langs: 'Comum e Leonino',
    skillChoice: { n: 1, from: ['atletismo', 'intimidacao', 'percepcao', 'sobrevivencia'] },
    attacks: [{ n: 'Garras', dmg: '1d4', dt: 'cortante', abil: 'for' }],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Garras', 'Ataques desarmados com as garras causam 1d4 + FOR cortante.'],
      ['Instintos de Caçador', 'Proficiência em uma perícia entre Atletismo, Intimidação, Percepção e Sobrevivência.'],
      ['Rugido Assustador', 'Ação bônus: criaturas à escolha a 3 m que ouçam fazem resistência de SAB (CD 8 + prof. + CON) ou ficam amedrontadas até o fim do seu próximo turno.'],
      ['Rugido Assustador: Usos', 'Uma vez por descanso curto ou longo.']
    ], subraces: []
  },
  {
    id: 'loxodon', name: 'Loxodonte', en: 'Loxodon', src: 'GGtR', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { con: 2, sab: 1 }, langs: 'Comum e Loxodonte', ac: { base: 12, abil: ['con'] },
    traits: [
      ['Constituição Poderosa', 'Conta como um tamanho maior para capacidade de carga e peso que empurra, arrasta ou levanta.'],
      ['Serenidade Loxodonte', 'Vantagem em testes de resistência contra ser enfeitiçado ou amedrontado.'],
      ['Armadura Natural', 'Sem armadura, sua CA é 12 + modificador de Constituição. Pode usar escudo.'],
      ['Tromba', 'Alcance de 1,5 m: agarra, ergue até 5 × FOR libras (≈ 2,5 × FOR kg) e faz ataques desarmados. Não empunha armas, escudos nem faz trabalho fino.'],
      ['Faro Aguçado', 'Vantagem em testes de Percepção, Sobrevivência e Investigação que envolvam o olfato.']
    ], subraces: []
  },
  {
    id: 'centauro', name: 'Centauro', en: 'Centaur', src: 'GGtR', group: 'Exóticas',
    size: 'Médio', speed: 12, asi: { for: 2, sab: 1 }, langs: 'Comum e Silvestre',
    skillChoice: { n: 1, from: ['adestrar', 'medicina', 'natureza', 'sobrevivencia'] },
    attacks: [{ n: 'Cascos', dmg: '1d4', dt: 'contundente', abil: 'for' }],
    traits: [
      ['Tipo de Criatura', 'Feérico.'],
      ['Investida', 'Se mover 9 m em linha reta até um alvo e acertá-lo com arma corpo a corpo, pode atacar com os cascos como ação bônus.'],
      ['Cascos', 'Ataques desarmados com os cascos causam 1d4 + FOR contundente.'],
      ['Corpo Equino', 'Conta como um tamanho maior para carga. Em escaladas que exijam mãos e pés, cada metro custa 4 m extras de movimento em vez de 1.'],
      ['Sobrevivente', 'Proficiência em uma perícia entre Adestrar Animais, Medicina, Natureza e Sobrevivência.']
    ], subraces: []
  },
  {
    id: 'minotauro', name: 'Minotauro', en: 'Minotaur', src: 'GGtR', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { for: 2, con: 1 }, langs: 'Comum e Minotauro',
    skillChoice: { n: 1, from: ['intimidacao', 'persuasao'] },
    attacks: [{ n: 'Chifres', dmg: '1d6', dt: 'perfurante', abil: 'for' }],
    traits: [
      ['Chifres', 'Ataques desarmados com os chifres causam 1d6 + FOR perfurante.'],
      ['Investida Perfurante', 'Logo após usar a ação Disparada e mover pelo menos 6 m, pode atacar com os chifres como ação bônus.'],
      ['Chifres Demolidores', 'Após acertar ataque corpo a corpo na ação de Ataque, ação bônus: alvo até um tamanho maior faz resistência de FOR ou é empurrado 3 m.'],
      ['Chifres Demolidores: CD', 'CD = 8 + bônus de proficiência + modificador de Força.'],
      ['Presença Imponente', 'Proficiência em Intimidação ou Persuasão, à escolha.']
    ], subraces: []
  },
  {
    id: 'vedalken', name: 'Vedalken', en: 'Vedalken', src: 'GGtR', group: 'Exóticas',
    size: 'Médio', speed: 9, asi: { int: 2, sab: 1 }, langs: 'Comum, Vedalken e um idioma à escolha',
    skillChoice: { n: 1, from: ['arcanismo', 'historia', 'investigacao', 'medicina', 'atuacao', 'prestidigitacao'] },
    traits: [
      ['Frieza Vedalken', 'Vantagem em todos os testes de resistência de Inteligência, Sabedoria e Carisma.'],
      ['Precisão Incansável', 'Proficiência em uma perícia (Arcanismo, História, Investigação, Medicina, Atuação ou Prestidigitação) e em uma ferramenta.'],
      ['Precisão Incansável: Dado', 'Ao fazer um teste com a perícia ou a ferramenta escolhida, soma 1d4 ao resultado.'],
      ['Parcialmente Anfíbio', 'Respira debaixo d\'água por até 1 hora; depois, só de novo após um descanso longo.']
    ], subraces: []
  }
);

// ============================================================ MONSTRUOSAS (VGtM)
RACES.push(
  {
    id: 'goblin', name: 'Goblin', en: 'Goblin', src: 'VGtM', group: 'Monstruosas',
    size: 'Pequeno', speed: 9, asi: { des: 2, con: 1 }, darkvision: 18, langs: 'Comum e Goblin',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Fúria dos Pequenos', 'Ao causar dano com ataque ou magia a uma criatura maior que você, soma seu nível ao dano. 1×/descanso curto ou longo.'],
      ['Fuga Ágil', 'Pode usar Desengajar ou Esconder como ação bônus em cada turno.']
    ], subraces: []
  },
  {
    id: 'hobgoblin', name: 'Hobgoblin', en: 'Hobgoblin', src: 'VGtM', group: 'Monstruosas',
    size: 'Médio', speed: 9, asi: { con: 2, int: 1 }, darkvision: 18, langs: 'Comum e Goblin',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Treinamento Marcial', 'Proficiência com armaduras leves e com duas armas marciais à sua escolha.'],
      ['Salvar as Aparências', 'Ao errar um ataque ou falhar em teste ou resistência, soma +1 por aliado visível a 9 m (máx. +5). 1×/descanso curto ou longo.']
    ], subraces: []
  },
  {
    id: 'bugbear', name: 'Bugbear', en: 'Bugbear', src: 'VGtM', group: 'Monstruosas',
    size: 'Médio', speed: 9, asi: { for: 2, des: 1 }, darkvision: 18, langs: 'Comum e Goblin', skillProf: ['furtividade'],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Braços Longos', 'No seu turno, seus ataques corpo a corpo têm 1,5 m a mais de alcance.'],
      ['Constituição Poderosa', 'Conta como um tamanho maior para capacidade de carga e peso que empurra, arrasta ou levanta.'],
      ['Sorrateiro', 'Proficiência em Furtividade.'],
      ['Ataque Surpresa', 'Se surpreender uma criatura e acertá-la no seu primeiro turno do combate, causa +2d6 de dano. Uma vez por combate.']
    ], subraces: []
  },
  {
    id: 'kobold', name: 'Kobold', en: 'Kobold', src: 'VGtM', group: 'Monstruosas',
    size: 'Pequeno', speed: 9, asi: { des: 2 }, darkvision: 18, langs: 'Comum e Dracônico',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Rastejar, Encolher-se e Implorar', 'Ação: até o fim do seu próximo turno, aliados têm vantagem em ataques contra inimigos a 3 m de você que o vejam. 1×/descanso curto.'],
      ['Táticas de Matilha', 'Vantagem no ataque contra uma criatura se um aliado seu, não incapacitado, estiver a 1,5 m dela.'],
      ['Sensibilidade à Luz Solar', 'Desvantagem em ataques e em Percepção (visão) quando você ou o alvo está sob luz solar direta.']
    ], subraces: []
  },
  {
    id: 'orc', name: 'Orc', en: 'Orc', src: 'VGtM', group: 'Monstruosas',
    size: 'Médio', speed: 9, asi: { for: 2, con: 1 }, darkvision: 18, langs: 'Comum e Orc', skillProf: ['intimidacao'],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Agressivo', 'Ação bônus: move-se até o seu deslocamento em direção a um inimigo que possa ver ou ouvir, terminando mais perto dele.'],
      ['Ameaçador', 'Proficiência em Intimidação.'],
      ['Constituição Poderosa', 'Conta como um tamanho maior para capacidade de carga e peso que empurra, arrasta ou levanta.']
    ], subraces: []
  },
  {
    id: 'povo_lagarto', name: 'Povo-Lagarto', en: 'Lizardfolk', src: 'VGtM', group: 'Monstruosas',
    size: 'Médio', speed: 9, speeds: { natacao: 9 }, asi: { con: 2, sab: 1 }, langs: 'Comum e Dracônico',
    skillChoice: { n: 2, from: ['adestrar', 'natureza', 'percepcao', 'furtividade', 'sobrevivencia'] },
    ac: { base: 13, abil: ['des'] },
    attacks: [{ n: 'Mordida', dmg: '1d6', dt: 'perfurante', abil: 'for' }],
    traits: [
      ['Mordida', 'Ataques desarmados com a mordida causam 1d6 + FOR perfurante.'],
      ['Artesão Astuto', 'Num descanso curto, faz de um cadáver um escudo, clava, azagaia ou 1d4 dardos ou agulhas de zarabatana (exige ferramenta cortante).'],
      ['Prender a Respiração', 'Prende a respiração por até 15 minutos. Deslocamento de natação de 9 m.'],
      ['Conhecimento de Caçador', 'Proficiência em duas perícias entre Adestrar Animais, Natureza, Percepção, Furtividade e Sobrevivência.'],
      ['Armadura Natural', 'Sem armadura, sua CA é 13 + modificador de Destreza. Pode usar escudo.'],
      ['Mandíbulas Famintas', 'Ação bônus: ataque de mordida; se acertar, ganha PV temporários iguais ao mod. de CON (mín. 1). 1×/descanso curto ou longo.']
    ], subraces: []
  },
  {
    id: 'yuan_ti', name: 'Yuan-ti Puro-Sangue', en: 'Yuan-ti Pureblood', src: 'VGtM', group: 'Monstruosas',
    size: 'Médio', speed: 9, asi: { car: 2, int: 1 }, darkvision: 18, langs: 'Comum, Abissal e Dracônico',
    resist: ['veneno (imunidade)'],
    spells: [{ lvl: 1, en: 'Poison Spray', note: 'Carisma' }, { lvl: 1, en: 'Animal Friendship', note: 'à vontade, só em cobras' },
             { lvl: 3, en: 'Suggestion', note: '1×/descanso longo' }],
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Conjuração Inata', 'Truque Spray Venenoso; Amizade Animal à vontade, só em cobras. 3º nível: Sugestão 1×/descanso longo. Carisma.'],
      ['Resistência à Magia', 'Vantagem em testes de resistência contra magias e outros efeitos mágicos.'],
      ['Imunidade a Veneno', 'Imune a dano de veneno e à condição envenenado.']
    ], subraces: []
  }
);

// ============================================================ EBERRON (ERLW)
RACES.push(
  {
    id: 'forjado_belico', name: 'Forjado Bélico', en: 'Warforged', src: 'ERLW', group: 'Eberron',
    size: 'Médio', speed: 9, asi: { con: 2 }, asiChoice: { count: 1, amount: 1, exclude: ['con'] }, resist: ['veneno'],
    langs: 'Comum e um idioma à escolha', skillChoice: { n: 1, from: 'any' },
    traits: [
      ['Aumento de Habilidade', '+2 em Constituição e +1 em outro valor à sua escolha.'],
      ['Resiliência Construída', 'Vantagem em resistências contra veneno e resistência a dano de veneno. Imune a doenças. Não precisa comer, beber nem respirar.'],
      ['Sem Sono', 'Não precisa dormir e magia não o faz dormir.'],
      ['Descanso da Sentinela', 'No descanso longo, passa pelo menos 6 horas imóvel e inativo, mas consciente, vendo e ouvindo normalmente.'],
      ['Proteção Integrada', '+1 na CA (some à mão na ficha). Vestir ou tirar armadura leva 1 hora de contato; ela não pode ser removida contra a sua vontade.'],
      ['Projeto Especializado', 'Proficiência em uma perícia e em uma ferramenta à sua escolha.']
    ], subraces: []
  },
  {
    id: 'metamorfo', name: 'Metamorfo', en: 'Shifter', src: 'ERLW', group: 'Eberron',
    size: 'Médio', speed: 9, asi: {}, darkvision: 18, langs: 'Comum',
    traits: [
      ['Visão no Escuro', 'Enxerga na penumbra a até 18 m como luz plena, e no escuro como penumbra.'],
      ['Transformação', 'Ação bônus, 1 minuto: assume forma bestial e ganha PV temporários = nível + mod. de CON (mín. 1). 1×/descanso curto ou longo.'],
      ['Transformação: Sub-raça', 'Enquanto transformado, você também ganha o benefício adicional da sua sub-raça.']
    ],
    subraces: [
      { id: 'pele_de_fera', name: 'Pele-de-Fera', en: 'Beasthide', src: 'ERLW', asi: { con: 2, for: 1 }, skillProf: ['atletismo'],
        traits: [['Atleta Nato', 'Proficiência em Atletismo.'],
                 ['Transformação: Pele-de-Fera', 'Ao se transformar, ganha 1d6 PV temporários adicionais e +1 na CA enquanto durar.']] },
      { id: 'dente_longo', name: 'Dente-Longo', en: 'Longtooth', src: 'ERLW', asi: { for: 2, des: 1 }, skillProf: ['intimidacao'],
        attacks: [{ n: 'Presas (transformado)', dmg: '1d6', dt: 'perfurante', abil: 'for' }],
        traits: [['Feroz', 'Proficiência em Intimidação.'],
                 ['Transformação: Dente-Longo', 'Enquanto transformado, ação bônus: ataque desarmado com as presas, 1d6 + FOR perfurante.']] },
      { id: 'passo_veloz', name: 'Passo-Veloz', en: 'Swiftstride', src: 'ERLW', asi: { des: 2, car: 1 }, skillProf: ['acrobacia'],
        traits: [['Gracioso', 'Proficiência em Acrobacia.'],
                 ['Transformação: Passo-Veloz', '+3 m de deslocamento. Reação quando uma criatura termina o turno a 1,5 m: move-se 3 m sem provocar ataques de oportunidade.']] },
      { id: 'caca_selvagem', name: 'Caça-Selvagem', en: 'Wildhunt', src: 'ERLW', asi: { sab: 2, des: 1 }, skillProf: ['sobrevivencia'],
        traits: [['Rastreador Nato', 'Proficiência em Sobrevivência.'],
                 ['Transformação: Caça-Selvagem', 'Vantagem em testes de Sabedoria; criaturas a até 9 m não atacam você com vantagem, salvo se estiver incapacitado.']] }
    ]
  },
  {
    id: 'kalashtar', name: 'Kalashtar', en: 'Kalashtar', src: 'ERLW', group: 'Eberron',
    size: 'Médio', speed: 9, asi: { sab: 2, car: 1 }, resist: ['psíquico'], langs: 'Comum, Quori e um idioma à escolha',
    traits: [
      ['Mente Dupla', 'Vantagem em todos os testes de resistência de Sabedoria.'],
      ['Disciplina Mental', 'Resistência a dano psíquico.'],
      ['Elo Mental', 'Fala telepaticamente com criatura visível a até 3 m × seu nível. Ação: permite que ela responda por telepatia durante 1 hora.'],
      ['Apartado dos Sonhos', 'Você dorme, mas não sonha: é imune a magias e efeitos que exijam sonhar, como Sonho.']
    ], subraces: []
  }
);
