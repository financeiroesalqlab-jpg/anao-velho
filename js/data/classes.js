// As 12 classes básicas (características da classe base). Subclasses ficam em sub-*.js.
'use strict';

const ONE = Array(20).fill(1);

CLASSES.push(
  {
    id: 'barbaro', name: 'Bárbaro', en: 'Barbarian', src: 'SRD', icon: 'barbaro', color: '#c2543a', hd: 12, primary: 'Força', saves: ['for', 'con'],
    desc: 'Guerreiro feroz que entra em fúria de batalha para causar e aguentar muito dano.',
    skillsN: 2, skillList: ['adestrar', 'atletismo', 'intimidacao', 'natureza', 'percepcao', 'sobrevivencia'],
    aprof: ['leve', 'média', 'escudo'], wprof: { simples: true, marcial: true },
    armor: 'Leves, médias e escudos', weapons: 'Simples e marciais', tools: '—',
    subclassLevel: 3, subclassType: 'Caminho Primitivo',
    ac: { base: 10, abil: ['des', 'con'] },
    extras: [
      { label: 'Fúrias', f: l => l >= 20 ? '∞' : l >= 17 ? 6 : l >= 12 ? 5 : l >= 6 ? 4 : l >= 3 ? 3 : 2 },
      { label: 'Dano de Fúria', f: l => '+' + (l >= 16 ? 4 : l >= 9 ? 3 : 2) }
    ],
    resources: [{ n: 'Fúria', max: l => l >= 20 ? 99 : l >= 17 ? 6 : l >= 12 ? 5 : l >= 6 ? 4 : l >= 3 ? 3 : 2, rest: 'longo' }],
    features: {
      1: [['Fúria', 'Ação bônus: vantagem em testes e resistências de Força, bônus no dano corpo a corpo com Força e resistência a dano contundente, cortante e perfurante. Dura 1 minuto.'],
          ['Defesa sem Armadura', 'Sem armadura, sua CA é 10 + mod. DES + mod. CON (pode usar escudo).']],
      2: [['Ataque Descuidado', 'No primeiro ataque do turno, pode atacar com vantagem; ataques contra você também têm vantagem até seu próximo turno.'],
          ['Sentido de Perigo', 'Vantagem em resistências de Destreza contra efeitos que você possa ver (armadilhas, magias).']],
      3: [['Caminho Primitivo', 'Escolha o caminho que molda sua fúria. Ele concede características nos níveis 3, 6, 10 e 14.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.'],
          ['Movimento Rápido', '+3 m de deslocamento sem armadura pesada.']],
      7: [['Instinto Selvagem', 'Vantagem na iniciativa; se surpreendido, pode agir normalmente se entrar em fúria.']],
      9: [['Crítico Brutal (1 dado)', 'Rola um dado de dano da arma a mais em críticos corpo a corpo.']],
      11: [['Fúria Implacável', 'Em fúria, ao cair a 0 PV, faz uma resistência de CON CD 10 para ficar com 1 PV (CD aumenta em 5 a cada uso).']],
      13: [['Crítico Brutal (2 dados)', 'Agora rola dois dados extras em críticos.']],
      15: [['Fúria Persistente', 'Sua fúria só termina antes se você ficar inconsciente ou escolher encerrá-la.']],
      17: [['Crítico Brutal (3 dados)', 'Agora rola três dados extras em críticos.']],
      18: [['Força Indomável', 'Se o total de um teste de Força for menor que seu valor de Força, use o valor.']],
      20: [['Campeão Primitivo', '+4 em Força e Constituição; o máximo desses valores passa a ser 24.']]
    }
  },
  {
    id: 'bardo', name: 'Bardo', en: 'Bard', src: 'SRD', icon: 'bardo', color: '#b25fa8', hd: 8, primary: 'Carisma', saves: ['des', 'car'],
    desc: 'Artista que tece magia com música e palavras; inspira aliados e sabe um pouco de tudo.',
    skillsN: 3, skillList: 'any',
    aprof: ['leve'], wprof: { simples: true, extra: ['besta_mao', 'espada_longa', 'rapieira', 'espada_curta'] },
    armor: 'Leves', weapons: 'Simples, bestas de mão, espadas longas, rapieiras, espadas curtas', tools: 'Três instrumentos musicais',
    subclassLevel: 3, subclassType: 'Colégio de Bardo',
    caster: 'full', castAbility: 'car', list: 'B', mode: 'known',
    cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    known: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
    expertise: { 3: 2, 10: 2 }, jack: 2, secrets: 10,
    extras: [{ label: 'Inspiração', f: l => l >= 15 ? 'd12' : l >= 10 ? 'd10' : l >= 5 ? 'd8' : 'd6' }],
    resources: [{ n: 'Inspiração de Bardo', max: 'car', rest: 'longo', shortAt: 5 }],
    features: {
      1: [['Conjuração', 'Conjura magias de bardo usando Carisma. Pode usar um instrumento musical como foco.'],
          ['Inspiração de Bardo', 'Ação bônus: dá um dado de inspiração a um aliado a 18 m, que o soma a um teste, ataque ou resistência. Usos = mod. CAR por descanso longo.']],
      2: [['Versatilidade', 'Soma metade da proficiência a testes de habilidade em que não é proficiente (inclui iniciativa).'],
          ['Canção de Descanso (d6)', 'Aliados que gastarem Dados de Vida num descanso curto recuperam 1d6 PV extras.']],
      3: [['Colégio de Bardo', 'Escolha seu colégio. Ele concede características nos níveis 3, 6 e 14.'],
          ['Especialização', 'Escolha 2 perícias proficientes: dobra o bônus de proficiência nelas.']],
      5: [['Fonte de Inspiração', 'Recupera as Inspirações de Bardo em descanso curto ou longo.']],
      6: [['Contra-encanto', 'Ação: aliados a até 9 m têm vantagem contra amedrontamento e enfeitiçamento.']],
      9: [['Canção de Descanso (d8)', 'O dado da canção passa a ser d8.']],
      10: [['Especialização', 'Mais 2 perícias com especialização.'],
           ['Segredos Mágicos', 'Aprende 2 magias de qualquer classe (contam como magias de bardo).']],
      13: [['Canção de Descanso (d10)', 'O dado da canção passa a ser d10.']],
      14: [['Segredos Mágicos', 'Mais 2 magias de qualquer classe.']],
      17: [['Canção de Descanso (d12)', 'O dado da canção passa a ser d12.']],
      18: [['Segredos Mágicos', 'Mais 2 magias de qualquer classe.']],
      20: [['Inspiração Superior', 'Ao rolar iniciativa sem Inspirações restantes, recupera uma.']]
    }
  },
  {
    id: 'clerigo', name: 'Clérigo', en: 'Cleric', src: 'SRD', icon: 'clerigo', color: '#d9c36a', hd: 8, primary: 'Sabedoria', saves: ['sab', 'car'],
    desc: 'Campeão divino que cura, protege e castiga em nome de sua divindade.',
    skillsN: 2, skillList: ['historia', 'intuicao', 'medicina', 'persuasao', 'religiao'],
    aprof: ['leve', 'média', 'escudo'], wprof: { simples: true },
    armor: 'Leves, médias e escudos', weapons: 'Simples', tools: '—',
    subclassLevel: 1, subclassType: 'Domínio Divino',
    caster: 'full', castAbility: 'sab', list: 'C', mode: 'prepared',
    cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    extras: [
      { label: 'Canalizar Divindade', f: l => l >= 18 ? 3 : l >= 6 ? 2 : l >= 2 ? 1 : '—' },
      { label: 'Destruir Mortos-Vivos', f: l => l >= 17 ? 'ND 4' : l >= 14 ? 'ND 3' : l >= 11 ? 'ND 2' : l >= 8 ? 'ND 1' : l >= 5 ? 'ND 1/2' : '—' }
    ],
    resources: [{ n: 'Canalizar Divindade', max: l => l >= 18 ? 3 : l >= 6 ? 2 : l >= 2 ? 1 : 0, rest: 'curto' }],
    features: {
      1: [['Conjuração', 'Prepara magias de clérigo (mod. SAB + nível) após descanso longo. Usa símbolo sagrado como foco.'],
          ['Domínio Divino', 'Escolha o domínio da sua divindade. Ele concede magias sempre preparadas e características nos níveis 1, 2, 6, 8 e 17.']],
      2: [['Canalizar Divindade', 'Usa energia divina para efeitos especiais (Expulsar Mortos-Vivos e o efeito do seu domínio). Recupera em descanso curto ou longo.'],
          ['Expulsar Mortos-Vivos', 'Ação: mortos-vivos a até 9 m que falharem numa resistência de SAB fogem de você por 1 minuto.']],
      5: [['Destruir Mortos-Vivos', 'Mortos-vivos de ND baixo que falharem contra Expulsar são destruídos na hora.']],
      10: [['Intervenção Divina', 'Implora ajuda à divindade: sucesso se rolar d100 ≤ nível de clérigo. Se funcionar, só pode tentar de novo após 7 dias.']],
      20: [['Intervenção Divina Aprimorada', 'Sua Intervenção Divina funciona automaticamente.']]
    }
  },
  {
    id: 'druida', name: 'Druida', en: 'Druid', src: 'SRD', icon: 'druida', color: '#6fae5a', hd: 8, primary: 'Sabedoria', saves: ['int', 'sab'],
    desc: 'Sacerdote da natureza que conjura forças elementais e assume formas de animais.',
    skillsN: 2, skillList: ['arcanismo', 'adestrar', 'intuicao', 'medicina', 'natureza', 'percepcao', 'religiao', 'sobrevivencia'],
    aprof: ['leve', 'média', 'escudo'], wprof: { extra: ['clava', 'adaga', 'dardo', 'azagaia', 'maca', 'bordao', 'cimitarra', 'foice', 'funda', 'lanca'] },
    armor: 'Leves, médias e escudos (não metálicos)', weapons: 'Clava, adaga, dardo, azagaia, maça, bordão, cimitarra, foice, funda, lança', tools: 'Kit de herbalismo',
    subclassLevel: 2, subclassType: 'Círculo Druídico',
    caster: 'full', castAbility: 'sab', list: 'D', mode: 'prepared',
    cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    extras: [{ label: 'Forma Selvagem', f: l => l >= 8 ? 'ND 1' : l >= 4 ? 'ND 1/2 (sem voo)' : l >= 2 ? 'ND 1/4 (sem voo/natação)' : '—' }],
    resources: [{ n: 'Forma Selvagem', max: l => l >= 20 ? 99 : l >= 2 ? 2 : 0, rest: 'curto' }],
    features: {
      1: [['Druídico', 'Conhece o idioma secreto dos druidas.'],
          ['Conjuração', 'Prepara magias de druida (mod. SAB + nível). Usa foco druídico.']],
      2: [['Forma Selvagem', 'Ação: transforma-se numa fera que já viu, duas vezes por descanso curto ou longo. Dura horas iguais a metade do nível.'],
          ['Círculo Druídico', 'Escolha seu círculo. Ele concede características nos níveis 2, 6, 10 e 14.']],
      4: [['Forma Selvagem Aprimorada', 'Pode virar feras de ND 1/2 que não voam.']],
      8: [['Forma Selvagem Aprimorada', 'Pode virar feras de ND 1, inclusive que voam.']],
      18: [['Corpo Atemporal', 'Envelhece 1 ano a cada 10.'],
           ['Magias de Fera', 'Pode conjurar magias em Forma Selvagem.']],
      20: [['Arquidruida', 'Usa Forma Selvagem ilimitadamente e ignora componentes verbais e somáticos.']]
    }
  },
  {
    id: 'guerreiro', name: 'Guerreiro', en: 'Fighter', src: 'SRD', icon: 'guerreiro', color: '#b08a5a', hd: 10, primary: 'Força ou Destreza', saves: ['for', 'con'],
    desc: 'Mestre das armas e armaduras, com mais ataques e mais fôlego que qualquer um.',
    skillsN: 2, skillList: ['acrobacia', 'adestrar', 'atletismo', 'historia', 'intuicao', 'intimidacao', 'percepcao', 'sobrevivencia'],
    aprof: ['leve', 'média', 'pesada', 'escudo'], wprof: { simples: true, marcial: true },
    armor: 'Todas e escudos', weapons: 'Simples e marciais', tools: '—',
    subclassLevel: 3, subclassType: 'Arquétipo Marcial',
    asiLevels: [4, 6, 8, 12, 14, 16, 19],
    choices: [{ id: 'estilo', name: 'Estilo de Luta', lvl: 1, counts: ONE, options: 'ESTILOS',
      only: ['arquearia', 'defesa', 'duelismo', 'grandes', 'protecao', 'duas', 'cego', 'intercepcao', 'desarmado', 'arremesso', 'tecnica'] }],
    extras: [
      { label: 'Ataques', f: l => l >= 20 ? 4 : l >= 11 ? 3 : l >= 5 ? 2 : 1 },
      { label: 'Surto de Ação', f: l => l >= 17 ? 2 : l >= 2 ? 1 : '—' },
      { label: 'Indomável', f: l => l >= 17 ? 3 : l >= 13 ? 2 : l >= 9 ? 1 : '—' }
    ],
    resources: [
      { n: 'Retomar o Fôlego', max: () => 1, rest: 'curto' },
      { n: 'Surto de Ação', max: l => l >= 17 ? 2 : l >= 2 ? 1 : 0, rest: 'curto' },
      { n: 'Indomável', max: l => l >= 17 ? 3 : l >= 13 ? 2 : l >= 9 ? 1 : 0, rest: 'longo' }
    ],
    features: {
      1: [['Estilo de Luta', 'Escolha um estilo de luta, sua especialidade em combate.'],
          ['Retomar o Fôlego', 'Ação bônus: recupera 1d10 + nível de guerreiro PV. Uma vez por descanso curto ou longo.']],
      2: [['Surto de Ação', 'Ganha uma ação adicional no turno. Recupera em descanso curto ou longo.']],
      3: [['Arquétipo Marcial', 'Escolha seu arquétipo. Ele concede características nos níveis 3, 7, 10, 15 e 18.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.']],
      9: [['Indomável', 'Pode rolar de novo uma resistência falha. Uma vez por descanso longo.']],
      11: [['Ataque Extra (2)', 'Ataca três vezes ao usar a ação de Ataque.']],
      13: [['Indomável (2 usos)', 'Dois usos entre descansos longos.']],
      17: [['Surto de Ação (2 usos)', 'Dois usos entre descansos (apenas um por turno).'],
           ['Indomável (3 usos)', 'Três usos entre descansos longos.']],
      20: [['Ataque Extra (3)', 'Ataca quatro vezes ao usar a ação de Ataque.']]
    }
  },
  {
    id: 'monge', name: 'Monge', en: 'Monk', src: 'SRD', icon: 'monge', color: '#5fb3c9', hd: 8, primary: 'Destreza e Sabedoria', saves: ['for', 'des'],
    desc: 'Artista marcial que canaliza ki para golpes velozes, defesa e feitos sobre-humanos.',
    skillsN: 2, skillList: ['acrobacia', 'atletismo', 'historia', 'intuicao', 'religiao', 'furtividade'],
    aprof: [], wprof: { simples: true, extra: ['espada_curta'] },
    armor: 'Nenhuma', weapons: 'Simples e espadas curtas', tools: 'Um tipo de ferramenta de artesão ou instrumento',
    subclassLevel: 3, subclassType: 'Tradição Monástica',
    ac: { base: 10, abil: ['des', 'sab'], noShield: true },
    martialArts: l => l >= 17 ? '1d10' : l >= 11 ? '1d8' : l >= 5 ? '1d6' : '1d4',
    extras: [
      { label: 'Artes Marciais', f: l => l >= 17 ? '1d10' : l >= 11 ? '1d8' : l >= 5 ? '1d6' : '1d4' },
      { label: 'Ki', f: l => l >= 2 ? l : '—' },
      { label: 'Movimento sem Armadura', f: l => l >= 18 ? '+9 m' : l >= 14 ? '+7,5 m' : l >= 10 ? '+6 m' : l >= 6 ? '+4,5 m' : l >= 2 ? '+3 m' : '—' }
    ],
    resources: [{ n: 'Ki', max: l => l >= 2 ? l : 0, rest: 'curto' }],
    features: {
      1: [['Defesa sem Armadura', 'Sem armadura e sem escudo, sua CA é 10 + mod. DES + mod. SAB.'],
          ['Artes Marciais', 'Usa DES em golpes desarmados e armas de monge; dano pelo dado de Artes Marciais; um golpe desarmado como ação bônus após atacar.']],
      2: [['Ki', 'Pontos de ki = nível. Rajada de Golpes (2 golpes bônus), Defesa Paciente (Esquiva bônus) e Passo do Vento (Disparada/Desengajar bônus). CD = 8 + prof. + SAB. Recupera em descanso curto.'],
          ['Movimento sem Armadura', 'Deslocamento aumenta sem armadura e escudo.']],
      3: [['Tradição Monástica', 'Escolha sua tradição. Ela concede características nos níveis 3, 6, 11 e 17.'],
          ['Defletir Projéteis', 'Reação: reduz dano de ataque à distância em 1d10 + DES + nível; se zerar, pode devolver gastando 1 ki.']],
      4: [['Queda Lenta', 'Reação: reduz dano de queda em 5 × nível de monge.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.'],
          ['Ataque Atordoante', 'Gasta 1 ki ao acertar: alvo faz resistência de CON ou fica atordoado até o fim do seu próximo turno.']],
      6: [['Golpes de Ki', 'Golpes desarmados contam como mágicos.']],
      7: [['Evasão', 'Resistência de DES bem-sucedida não causa dano; falha causa metade.'],
          ['Mente Tranquila', 'Ação: encerra um efeito de enfeitiçado ou amedrontado em você.']],
      9: [['Movimento sem Armadura Aprimorado', 'Pode correr por superfícies verticais e líquidos durante o turno.']],
      10: [['Pureza Corporal', 'Imune a doenças e veneno.']],
      13: [['Idioma do Sol e da Lua', 'Entende todos os idiomas falados e é entendido por qualquer criatura.']],
      14: [['Alma de Diamante', 'Proficiência em todas as resistências; pode gastar 1 ki para rolar de novo uma falha.']],
      15: [['Corpo Atemporal', 'Não sofre efeitos da velhice nem precisa comer ou beber.']],
      18: [['Corpo Vazio', '4 ki: invisível e com resistência a quase todo dano por 1 min. 8 ki: Projeção Astral.']],
      20: [['Auto-Perfeição', 'Ao rolar iniciativa sem ki, recupera 4 pontos.']]
    }
  },
  {
    id: 'paladino', name: 'Paladino', en: 'Paladin', src: 'SRD', icon: 'paladino', color: '#e0b84f', hd: 10, primary: 'Força e Carisma', saves: ['sab', 'car'],
    desc: 'Guerreiro sagrado ligado a um juramento; cura, protege aliados e destrói o mal com golpes divinos.',
    skillsN: 2, skillList: ['atletismo', 'intuicao', 'intimidacao', 'medicina', 'persuasao', 'religiao'],
    aprof: ['leve', 'média', 'pesada', 'escudo'], wprof: { simples: true, marcial: true },
    armor: 'Todas e escudos', weapons: 'Simples e marciais', tools: '—',
    subclassLevel: 3, subclassType: 'Juramento Sagrado',
    caster: 'half', castAbility: 'car', list: 'P', mode: 'prepared',
    choices: [{ id: 'estilo', name: 'Estilo de Luta', lvl: 2, counts: [0, ...Array(19).fill(1)], options: 'ESTILOS',
      only: ['defesa', 'duelismo', 'grandes', 'protecao', 'cego', 'intercepcao', 'guerreiro_abencoado'] }],
    extras: [{ label: 'Cura pelas Mãos', f: l => (5 * l) + ' PV' }],
    resources: [
      { n: 'Cura pelas Mãos (PV)', max: l => 5 * l, rest: 'longo' },
      { n: 'Sentido Divino', max: (l, md) => 1 + Math.max(0, md.car), rest: 'longo' },
      { n: 'Canalizar Divindade', max: l => l >= 3 ? 1 : 0, rest: 'curto' },
      { n: 'Toque Purificador', max: (l, md) => l >= 14 ? Math.max(1, md.car) : 0, rest: 'longo' }
    ],
    features: {
      1: [['Sentido Divino', 'Ação: detecta celestiais, corruptores e mortos-vivos a até 18 m. Usos = 1 + mod. CAR por descanso longo.'],
          ['Cura pelas Mãos', 'Reserva de cura igual a 5 × nível de paladino; 5 pontos também curam uma doença ou veneno.']],
      2: [['Estilo de Luta', 'Escolha um estilo de luta.'],
          ['Conjuração', 'Prepara magias de paladino (mod. CAR + metade do nível).'],
          ['Destruição Divina', 'Ao acertar corpo a corpo, gasta um espaço de magia: +2d8 radiante (+1d8 por nível do espaço acima do 1º, máx. 5d8; +1d8 contra mortos-vivos e corruptores).']],
      3: [['Saúde Divina', 'Imune a doenças.'],
          ['Juramento Sagrado', 'Faça o juramento que o define. Ele concede magias, Canalizar Divindade e características nos níveis 3, 7, 15 e 20.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.']],
      6: [['Aura de Proteção', 'Você e aliados a até 3 m somam seu mod. CAR (mín. +1) às resistências, enquanto você estiver consciente.']],
      10: [['Aura de Coragem', 'Você e aliados a até 3 m não podem ser amedrontados.']],
      11: [['Destruição Divina Aprimorada', 'Todo acerto corpo a corpo causa +1d8 radiante.']],
      14: [['Toque Purificador', 'Ação: encerra uma magia em você ou em criatura voluntária. Usos = mod. CAR por descanso longo.']],
      18: [['Melhorias nas Auras', 'O alcance das suas auras aumenta para 9 m.']]
    }
  },
  {
    id: 'patrulheiro', name: 'Patrulheiro', en: 'Ranger', src: 'SRD', icon: 'patrulheiro', color: '#4f9d69', hd: 10, primary: 'Destreza e Sabedoria', saves: ['for', 'des'],
    desc: 'Caçador e rastreador das terras selvagens, letal contra seus inimigos favoritos.',
    skillsN: 3, skillList: ['adestrar', 'atletismo', 'intuicao', 'investigacao', 'natureza', 'percepcao', 'furtividade', 'sobrevivencia'],
    aprof: ['leve', 'média', 'escudo'], wprof: { simples: true, marcial: true },
    armor: 'Leves, médias e escudos', weapons: 'Simples e marciais', tools: '—',
    subclassLevel: 3, subclassType: 'Arquétipo de Patrulheiro',
    caster: 'half', castAbility: 'sab', list: 'R', mode: 'known',
    known: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11],
    choices: [{ id: 'estilo', name: 'Estilo de Luta', lvl: 2, counts: [0, ...Array(19).fill(1)], options: 'ESTILOS',
      only: ['arquearia', 'defesa', 'duelismo', 'duas', 'cego', 'arremesso', 'guerreiro_druidico'] }],
    extras: [],
    features: {
      1: [['Inimigo Favorito', 'Escolha um tipo de inimigo: vantagem para rastreá-lo e lembrar informações sobre ele; aprende um idioma deles.'],
          ['Explorador Natural', 'Escolha um terreno favorito: viaja melhor, não se perde e encontra o dobro de comida nele.']],
      2: [['Estilo de Luta', 'Escolha um estilo de luta.'],
          ['Conjuração', 'Conhece magias de patrulheiro e conjura usando Sabedoria.']],
      3: [['Arquétipo de Patrulheiro', 'Escolha seu arquétipo. Ele concede características nos níveis 3, 7, 11 e 15.'],
          ['Consciência Primitiva', 'Gasta um espaço de magia para sentir aberrações, celestiais, dragões, elementais, fadas, corruptores e mortos-vivos num raio de 1,5 km.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.']],
      6: [['Inimigo Favorito e Explorador Aprimorados', 'Escolhe mais um inimigo favorito e mais um terreno favorito.']],
      8: [['Passo da Terra', 'Terreno difícil não mágico não custa movimento extra; vantagem contra plantas mágicas.']],
      10: [['Explorador Aprimorado', 'Mais um terreno favorito.'],
           ['Esconder-se à Plena Vista', 'Camufla-se (1 minuto): +10 em Furtividade enquanto ficar parado.']],
      14: [['Inimigo Favorito Aprimorado', 'Mais um inimigo favorito.'],
           ['Desaparecer', 'Esconder-se como ação bônus; não pode ser rastreado por meios não mágicos.']],
      18: [['Sentidos Selvagens', 'Sem desvantagem para atacar criaturas que não vê; sabe onde estão as invisíveis a até 9 m.']],
      20: [['Matador de Inimigos', 'Uma vez por turno, soma mod. SAB ao ataque ou dano contra um inimigo favorito.']]
    }
  },
  {
    id: 'ladino', name: 'Ladino', en: 'Rogue', src: 'SRD', icon: 'ladino', color: '#8a8f9c', hd: 8, primary: 'Destreza', saves: ['des', 'int'],
    desc: 'Especialista furtivo e habilidoso, que explora brechas com ataques precisos e devastadores.',
    skillsN: 4, skillList: ['acrobacia', 'atletismo', 'atuacao', 'enganacao', 'furtividade', 'intimidacao', 'intuicao', 'investigacao', 'percepcao', 'persuasao', 'prestidigitacao'],
    aprof: ['leve'], wprof: { simples: true, extra: ['besta_mao', 'espada_longa', 'rapieira', 'espada_curta'] },
    armor: 'Leves', weapons: 'Simples, bestas de mão, espadas longas, rapieiras, espadas curtas', tools: 'Ferramentas de ladrão',
    subclassLevel: 3, subclassType: 'Arquétipo de Ladino',
    asiLevels: [4, 8, 10, 12, 16, 19], expertise: { 1: 2, 6: 2 },
    extras: [{ label: 'Ataque Furtivo', f: l => Math.ceil(l / 2) + 'd6' }],
    features: {
      1: [['Especialização', 'Escolha 2 perícias proficientes (ou ferramentas de ladrão): dobra o bônus de proficiência.'],
          ['Ataque Furtivo', 'Uma vez por turno, dano extra com arma de acuidade ou à distância se tiver vantagem ou um aliado a 1,5 m do alvo.'],
          ['Gíria de Ladrão', 'Linguagem secreta de sinais e códigos usada por ladinos.']],
      2: [['Ação Ardilosa', 'Ação bônus: Disparada, Desengajar ou Esconder.']],
      3: [['Arquétipo de Ladino', 'Escolha seu arquétipo. Ele concede características nos níveis 3, 9, 13 e 17.']],
      5: [['Esquiva Sobrenatural', 'Reação: reduz à metade o dano de um ataque que você veja.']],
      6: [['Especialização', 'Mais 2 perícias com especialização.']],
      7: [['Evasão', 'Resistência de DES bem-sucedida não causa dano; falha causa metade.']],
      11: [['Talento Confiável', 'Em testes com perícias proficientes, resultados de 9 ou menos no d20 contam como 10.']],
      14: [['Sentido Cego', 'Percebe criaturas escondidas ou invisíveis a até 3 m se puder ouvir.']],
      15: [['Mente Escorregadia', 'Proficiência em resistências de Sabedoria.']],
      18: [['Elusivo', 'Nenhum ataque tem vantagem contra você enquanto não estiver incapacitado.']],
      20: [['Golpe de Sorte', 'Transforma um ataque errado em acerto ou um teste falho em 20. Uma vez por descanso.']]
    }
  },
  {
    id: 'feiticeiro', name: 'Feiticeiro', en: 'Sorcerer', src: 'SRD', icon: 'feiticeiro', color: '#d0605e', hd: 6, primary: 'Carisma', saves: ['con', 'car'],
    desc: 'Conjurador com magia inata no sangue, capaz de moldar magias com Metamagia.',
    skillsN: 2, skillList: ['arcanismo', 'enganacao', 'intuicao', 'intimidacao', 'persuasao', 'religiao'],
    aprof: [], wprof: { extra: ['adaga', 'dardo', 'funda', 'bordao', 'besta_leve'] },
    armor: 'Nenhuma', weapons: 'Adagas, dardos, fundas, bordões, bestas leves', tools: '—',
    subclassLevel: 1, subclassType: 'Origem de Feitiçaria',
    caster: 'full', castAbility: 'car', list: 'S', mode: 'known',
    cantrips: [4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
    known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
    extras: [
      { label: 'Pontos de Feitiçaria', f: l => l >= 2 ? l : '—' },
      { label: 'Metamagias', f: l => l >= 17 ? 4 : l >= 10 ? 3 : l >= 3 ? 2 : '—' }
    ],
    resources: [{ n: 'Pontos de Feitiçaria', max: l => l >= 2 ? l : 0, rest: 'longo' }],
    features: {
      1: [['Conjuração', 'Conhece magias de feiticeiro e conjura usando Carisma.'],
          ['Origem de Feitiçaria', 'Escolha a fonte do seu poder inato. Ela concede características nos níveis 1, 6, 14 e 18.']],
      2: [['Fonte de Magia', 'Pontos de feitiçaria = nível. Converte pontos em espaços de magia (2/3/5/6/7 pontos para 1º–5º nível) e espaços em pontos.']],
      3: [['Metamagia', 'Escolha 2 opções de Metamagia para alterar suas magias gastando pontos de feitiçaria.']],
      10: [['Metamagia', 'Aprende mais uma opção de Metamagia.']],
      17: [['Metamagia', 'Aprende mais uma opção de Metamagia.']],
      20: [['Restauração Mística', 'Recupera 4 pontos de feitiçaria em descanso curto.']]
    }
  },
  {
    id: 'bruxo', name: 'Bruxo', en: 'Warlock', src: 'SRD', icon: 'bruxo', color: '#8e6bd1', hd: 8, primary: 'Carisma', saves: ['sab', 'car'],
    desc: 'Conjurador que fez um pacto com uma entidade poderosa em troca de magia e invocações.',
    skillsN: 2, skillList: ['arcanismo', 'enganacao', 'historia', 'intimidacao', 'investigacao', 'natureza', 'religiao'],
    aprof: ['leve'], wprof: { simples: true },
    armor: 'Leves', weapons: 'Simples', tools: '—',
    subclassLevel: 1, subclassType: 'Patrono Transcendental',
    caster: 'pact', castAbility: 'car', list: 'K', mode: 'known',
    cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
    extras: [
      { label: 'Invocações', f: l => l >= 18 ? 8 : l >= 15 ? 7 : l >= 12 ? 6 : l >= 9 ? 5 : l >= 7 ? 4 : l >= 5 ? 3 : l >= 2 ? 2 : '—' }
    ],
    features: {
      1: [['Patrono Transcendental', 'Escolha a entidade com quem fez seu pacto. Ela concede uma lista expandida de magias e características nos níveis 1, 6, 10 e 14.'],
          ['Magia de Pacto', 'Poucos espaços de magia, todos do mesmo nível, recuperados em descanso curto. Conjura com Carisma.']],
      2: [['Invocações Místicas', 'Escolha 2 invocações: fragmentos de conhecimento proibido que dão habilidades permanentes. Ganha mais conforme sobe de nível.']],
      3: [['Dádiva do Pacto', 'Seu patrono concede uma dádiva: Corrente (familiar especial), Lâmina (arma de pacto), Tomo (truques extras) ou Talismã.']],
      11: [['Arcana Mística (6º)', 'Escolhe uma magia de 6º nível para conjurar 1×/descanso longo sem gastar espaço.']],
      13: [['Arcana Mística (7º)', 'Escolhe uma magia de 7º nível.']],
      15: [['Arcana Mística (8º)', 'Escolhe uma magia de 8º nível.']],
      17: [['Arcana Mística (9º)', 'Escolhe uma magia de 9º nível.']],
      20: [['Mestre Místico', '1 minuto suplicando ao patrono recupera todos os espaços de Magia de Pacto (1×/descanso longo).']]
    }
  },
  {
    id: 'mago', name: 'Mago', en: 'Wizard', src: 'SRD', icon: 'mago', color: '#5b8fe0', hd: 6, primary: 'Inteligência', saves: ['int', 'sab'],
    desc: 'Estudioso da magia arcana, com a maior e mais versátil lista de magias.',
    skillsN: 2, skillList: ['arcanismo', 'historia', 'intuicao', 'investigacao', 'medicina', 'religiao'],
    aprof: [], wprof: { extra: ['adaga', 'dardo', 'funda', 'bordao', 'besta_leve'] },
    armor: 'Nenhuma', weapons: 'Adagas, dardos, fundas, bordões, bestas leves', tools: '—',
    subclassLevel: 2, subclassType: 'Tradição Arcana',
    caster: 'full', castAbility: 'int', list: 'W', mode: 'prepared',
    cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    extras: [{ label: 'Magias no Grimório', f: l => 6 + 2 * (l - 1) }],
    resources: [{ n: 'Recuperação Arcana', max: () => 1, rest: 'longo' }],
    features: {
      1: [['Conjuração', 'Mantém um grimório (6 magias + 2 por nível) e prepara mod. INT + nível delas por dia. Conjura rituais direto do grimório.'],
          ['Recuperação Arcana', 'Num descanso curto, recupera espaços somando até metade do nível de mago (1×/dia; nenhum de 6º ou superior).']],
      2: [['Tradição Arcana', 'Escolha sua escola ou tradição. Ela concede características nos níveis 2, 6, 10 e 14.']],
      18: [['Domínio de Magia', 'Escolha uma magia de 1º e uma de 2º nível para conjurar à vontade no nível mais baixo.']],
      20: [['Assinatura Mágica', 'Duas magias de 3º nível sempre preparadas; conjura cada uma 1×/descanso sem gastar espaço.']]
    }
  }
);
