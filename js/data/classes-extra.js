// Classes extras: Artífice (TCoE/ERLW) e Caçador de Sangue (Critical Role, versão 2020), com subclasses e escolhas.
'use strict';

// ============================================================ ARTÍFICE ============================================================
CLASSES.push({
  id: 'artifice', name: 'Artífice', en: 'Artificer', src: 'TCoE', icon: 'artifice', color: '#c98f3d', hd: 8, primary: 'Inteligência', saves: ['con', 'int'],
  desc: 'Inventor que canaliza magia por ferramentas e infunde objetos comuns com poder arcano.',
  skillsN: 2, skillList: ['arcanismo', 'historia', 'investigacao', 'medicina', 'natureza', 'percepcao', 'prestidigitacao'],
  aprof: ['leve', 'média', 'escudo'], wprof: { simples: true },
  armor: 'Leves, médias e escudos', weapons: 'Simples', tools: 'Ferramentas de ladrão, ferramentas de funileiro e um tipo de ferramenta de artesão',
  subclassLevel: 3, subclassType: 'Especialização de Artífice',
  caster: 'artificer', castAbility: 'int', list: 'A', mode: 'prepared',
  cantrips: [2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4],
  extras: [
    { label: 'Infusões Conhecidas', v: ['—', 4, 4, 4, 4, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12] },
    { label: 'Itens Infundidos', v: ['—', 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6] }
  ],
  resources: [
    { n: 'Lampejo de Genialidade', max: (l, md) => l >= 7 ? Math.max(1, md.int) : 0, rest: 'longo' },
    { n: 'Item Armazenador de Magia (usos)', max: (l, md) => l >= 11 ? Math.max(2, 2 * md.int) : 0, rest: 'longo' }
  ],
  features: {
    1: [['Ajustes Mágicos', 'Com ferramentas em mãos, dá a um objeto Minúsculo uma propriedade: luz (1,5 m), mensagem gravada, som ou odor contínuo, ou imagem/texto. Objetos afetados ao mesmo tempo = mod. INT.'],
        ['Conjuração', 'Prepara magias de artífice (mod. INT + metade do nível, mín. 1). Precisa de ferramentas de ladrão ou de artesão em mãos como foco. Pode conjurar rituais preparados.']],
    2: [['Infundir Item', 'Ao fim de um descanso longo, toca objetos não mágicos e os transforma em itens mágicos com infusões que conhece. Cada infusão fica em um só objeto; veja o limite de itens na tabela.']],
    3: [['Especialização de Artífice', 'Escolha sua especialização. Ela concede magias sempre preparadas e características nos níveis 3, 5, 9 e 15.'],
        ['Ferramenta Certa para o Trabalho', 'Com ferramentas em mãos, 1 hora de trabalho (pode ser num descanso) cria um conjunto de ferramentas de artesão. Ele some quando você usa a característica de novo.']],
    6: [['Especialização em Ferramentas', 'Dobra o bônus de proficiência em testes de habilidade que usem ferramentas com as quais é proficiente.']],
    7: [['Lampejo de Genialidade', 'Reação: quando você ou uma criatura visível a até 9 m faz um teste de habilidade ou resistência, soma seu mod. INT à rolagem. Usos = mod. INT (mín. 1) por descanso longo.']],
    10: [['Adepto de Itens Mágicos', 'Sintoniza até 4 itens mágicos. Fabricar itens mágicos comuns ou incomuns leva um quarto do tempo e custa metade do ouro.']],
    11: [['Item Armazenador de Magia', 'Após descanso longo, guarda numa arma ou foco uma magia de artífice de 1º ou 2º nível (1 ação). Quem segurar o item usa uma ação para conjurá-la. Usos = 2 × mod. INT (mín. 2).']],
    14: [['Sábio de Itens Mágicos', 'Sintoniza até 5 itens mágicos e ignora requisitos de classe, raça, magia e nível para sintonizar ou usar itens mágicos.']],
    18: [['Mestre de Itens Mágicos', 'Sintoniza até 6 itens mágicos.']],
    20: [['Alma de Artífice', '+1 em todas as resistências por item mágico sintonizado. Ao cair a 0 PV sem morrer, pode usar a reação e encerrar uma infusão para ficar com 1 PV.']]
  }
});

SUBCLASSES.artifice = [
  {
    id: 'alquimista', name: 'Alquimista', en: 'Alchemist', src: 'TCoE',
    desc: 'Especialista em elixires e reagentes, que cura aliados e potencializa magias de ácido, fogo, veneno e necrose.',
    spells: { 3: ['Healing Word', 'Ray of Sickness'], 5: ['Flaming Sphere', 'Melf\'s Acid Arrow'], 9: ['Gaseous Form', 'Mass Healing Word'],
              13: ['Blight', 'Death Ward'], 17: ['Cloudkill', 'Raise Dead'] },
    resources: [
      { n: 'Elixir Experimental (grátis)', max: [0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3], rest: 'longo' },
      { n: 'Restauração Menor (Reagentes)', max: (l, md) => l >= 9 ? Math.max(1, md.int) : 0, rest: 'longo' },
      { n: 'Restauração Maior (Maestria Química)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], rest: 'longo' },
      { n: 'Cura Completa (Maestria Química)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], rest: 'longo' }
    ],
    extras: [{ label: 'Elixires por Descanso', v: ['—', '—', 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3] }],
    features: {
      3: [['Proficiência com Ferramenta', 'Proficiência com suprimentos de alquimista (ou outra ferramenta de artesão, se já tiver).'],
          ['Magias de Alquimista', 'Magias de especialização sempre preparadas, que não contam no limite de magias preparadas.'],
          ['Elixir Experimental', 'Após descanso longo, cria 1 elixir aleatório (d6); 2 no 6º nível e 3 no 15º. Com uma ação e um espaço de magia, cria outro escolhendo o efeito. Dura até o próximo descanso longo.'],
          ['Efeitos do Elixir (d6)', '1 Cura: 2d4 + INT PV. 2 Rapidez: +3 m por 1 h. 3 Resiliência: +1 CA por 10 min. 4 Ousadia: +1d4 em ataques e resistências por 1 min. 5 Voo: 3 m por 10 min. 6 Transformação: Alterar-se por 10 min.']],
      5: [['Sábio Alquímico', 'Ao conjurar com suprimentos de alquimista como foco, soma o mod. INT (mín. +1) a uma rolagem de cura ou de dano de ácido, fogo, necrótico ou veneno da magia.']],
      9: [['Reagentes Restauradores', 'Quem bebe seu elixir ganha 2d6 + mod. INT PV temporários. Conjura Restauração Menor sem espaço nem preparo, mod. INT vezes (mín. 1) por descanso longo.']],
      15: [['Maestria Química', 'Resistência a dano de ácido e veneno e imunidade à condição envenenado. Conjura Restauração Maior e Cura Completa sem espaço nem componentes, 1× cada por descanso longo.']]
    }
  },
  {
    id: 'armeiro', name: 'Armeiro', en: 'Armorer', src: 'TCoE',
    desc: 'Artífice que transforma a própria armadura numa segunda pele arcana, como guardião da linha de frente ou infiltrador.',
    armor: ['pesada'],
    spells: { 3: ['Magic Missile', 'Thunderwave'], 5: ['Mirror Image', 'Shatter'], 9: ['Hypnotic Pattern', 'Lightning Bolt'],
              13: ['Fire Shield', 'Greater Invisibility'], 17: ['Passwall', 'Wall of Force'] },
    resources: [
      { n: 'Campo Defensivo (Guardião)', max: 'pb', rest: 'longo' },
      { n: 'Armadura Perfeita: puxão (Guardião)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 6, 6, 6, 6], rest: 'longo' }
    ],
    choices: [{ id: 'modelo_armadura', name: 'Modelo de Armadura', lvl: 3, counts: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      options: [
        { n: 'Guardião', d: 'Manoplas Trovejantes: arma simples corpo a corpo, 1d8 trovejante; o alvo atingido tem desvantagem para atacar outros. Campo Defensivo: ação bônus, PV temporários = nível de artífice (prof. usos).' },
        { n: 'Infiltrador', d: 'Lançador de Raios: arma simples à distância (27/90 m), 1d6 elétrico e +1d6 uma vez por turno. +1,5 m de deslocamento. Vantagem em Furtividade (anula a desvantagem da armadura).' }
      ] }],
    features: {
      3: [['Ferramentas do Ofício', 'Proficiência com armaduras pesadas e ferramentas de ferreiro (ou outra ferramenta de artesão, se já tiver).'],
          ['Magias de Armeiro', 'Magias de especialização sempre preparadas, que não contam no limite de magias preparadas.'],
          ['Armadura Arcana', 'Ação: transforma a armadura vestida. Ignora requisito de Força, serve de foco de conjuração, não pode ser removida contra sua vontade, cobre o corpo todo e é vestida ou tirada com uma ação.'],
          ['Modelo de Armadura', 'Escolha Guardião ou Infiltrador; pode trocar ao fim de um descanso curto ou longo. As armas especiais da armadura podem usar INT no ataque e no dano no lugar de FOR ou DES.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.']],
      9: [['Modificações de Armadura', 'A Armadura Arcana conta como 4 itens para infusões: armadura, botas, elmo e arma especial. Pode manter 2 itens infundidos a mais, desde que sejam partes da armadura.']],
      15: [['Armadura Perfeita', 'Guardião: reação puxa até 7,5 m uma criatura que termine o turno a até 9 m (resistência de FOR); se ficar adjacente, ataca. Infiltrador: o alvo do raio brilha, ataca você com desvantagem e sofre +1d6 no próximo acerto.']]
    }
  },
  {
    id: 'artilheiro', name: 'Artilheiro', en: 'Artillerist', src: 'TCoE',
    desc: 'Mestre do poder de fogo arcano, que constrói canhões místicos e dispara magias destrutivas.',
    spells: { 3: ['Shield', 'Thunderwave'], 5: ['Scorching Ray', 'Shatter'], 9: ['Fireball', 'Wind Wall'],
              13: ['Ice Storm', 'Wall of Fire'], 17: ['Cone of Cold', 'Wall of Force'] },
    resources: [{ n: 'Canhão Místico (grátis)', max: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }],
    features: {
      3: [['Proficiência com Ferramenta', 'Proficiência com ferramentas de entalhador (ou outra ferramenta de artesão, se já tiver).'],
          ['Magias de Artilheiro', 'Magias de especialização sempre preparadas, que não contam no limite de magias preparadas.'],
          ['Canhão Místico', 'Ação: cria um canhão Pequeno ou Minúsculo (CA 18, PV = 5 × nível, dura 1 h). 1×/descanso longo ou gastando um espaço de magia. Ação bônus a até 18 m: ativa e move o canhão até 4,5 m.'],
          ['Tipos de Canhão', 'Lança-chamas: cone de 4,5 m, 2d8 de fogo (resistência de DES, metade). Balista de Energia: ataque mágico a 36 m, 2d8 de energia e empurra 1,5 m. Protetor: 1d8 + INT PV temporários em 3 m.']],
      5: [['Arma de Fogo Arcana', 'Após descanso longo, grava sigilos numa varinha, cajado ou bastão. Ao conjurar magias de artífice por ele, soma 1d8 a uma rolagem de dano da magia.']],
      9: [['Canhão Explosivo', 'O dano dos canhões aumenta em 1d8. Ação: detona um canhão a até 18 m, destruindo-o; criaturas a até 6 m dele sofrem 3d8 de energia (resistência de DES, metade).']],
      15: [['Posição Fortificada', 'Você e aliados têm meia cobertura a até 3 m do canhão. Pode ter dois canhões ao mesmo tempo, criar ambos com a mesma ação e ativar os dois com a mesma ação bônus.']]
    }
  },
  {
    id: 'ferreiro_batalha', name: 'Ferreiro de Batalha', en: 'Battle Smith', src: 'TCoE',
    desc: 'Combatente e protetor que luta com armas mágicas usando Inteligência, ao lado de um defensor de aço.',
    weapons: 'marcial',
    spells: { 3: ['Heroism', 'Shield'], 5: ['Branding Smite', 'Warding Bond'], 9: ['Aura of Vitality', 'Conjure Barrage'],
              13: ['Aura of Purity', 'Fire Shield'], 17: ['Banishing Smite', 'Mass Cure Wounds'] },
    resources: [{ n: 'Choque Arcano', max: (l, md) => l >= 9 ? Math.max(1, md.int) : 0, rest: 'longo' }],
    features: {
      3: [['Proficiência com Ferramenta', 'Proficiência com ferramentas de ferreiro (ou outra ferramenta de artesão, se já tiver).'],
          ['Magias de Ferreiro de Batalha', 'Magias de especialização sempre preparadas, que não contam no limite de magias preparadas.'],
          ['Pronto para a Batalha', 'Proficiência com armas marciais. Com armas mágicas, pode usar INT no lugar de FOR ou DES nas jogadas de ataque e de dano.'],
          ['Defensor de Aço', 'Constructo aliado (CA 15, PV = 2 + INT + 5 × nível). Age após você; ação bônus para comandar, senão ele usa Esquiva. Ataque: 1d8 + prof. de energia. Reação: impõe desvantagem num ataque a 1,5 m.']],
      5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.']],
      9: [['Choque Arcano', 'Quando você acerta com arma mágica ou o defensor acerta: +2d6 de energia no alvo ou cura 2d6 PV em uma criatura a até 9 m dele. 1× por turno; usos = mod. INT por descanso longo.']],
      15: [['Defensor Aprimorado', 'Choque Arcano passa a 4d6. O Defensor de Aço ganha +2 na CA e, ao usar a reação de desviar ataque, causa 1d4 + mod. INT de energia ao atacante.']]
    }
  }
];

CLASS_CHOICES.artifice = [
  { id: 'infusoes', name: 'Infusões', lvl: 2,
    counts: [0, 4, 4, 4, 4, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12],
    options: [
      { n: 'Arma Aprimorada', d: 'Arma simples ou marcial: +1 nas jogadas de ataque e dano (+2 no 10º nível de artífice).' },
      { n: 'Arma de Retorno', d: 'Arma com a propriedade arremesso: +1 em ataque e dano e volta à sua mão logo após um ataque à distância.' },
      { n: 'Arma de Tiro Repetido', d: 'Arma com munição (sintonia): +1 em ataque e dano, ignora a propriedade recarga e cria a própria munição mágica se estiver descarregada.' },
      { n: 'Arma Radiante', d: 'Arma (sintonia): +1 em ataque e dano; ação bônus emite luz (9 m). 4 cargas: reação ao ser atingido, o atacante faz resistência de CON ou fica cego até o fim do próximo turno dele.', minLvl: 6 },
      { n: 'Armadura de Força Mágica', d: 'Armadura (sintonia), 6 cargas: gasta 1 para somar o mod. INT a um teste ou resistência de Força, ou (reação) para não ser derrubado. Recupera 1d6 cargas ao amanhecer.' },
      { n: 'Armadura de Propulsão Arcana', d: 'Armadura (sintonia): +1,5 m de deslocamento e manoplas que servem de arma corpo a corpo ou arremesso (6/18 m), 1d8 de energia, e retornam. Substitui membros perdidos.', minLvl: 14 },
      { n: 'Armadura Resistente', d: 'Armadura (sintonia): resistência a um tipo de dano escolhido na infusão (ácido, frio, fogo, energia, elétrico, necrótico, veneno, psíquico, radiante ou trovejante).', minLvl: 6 },
      { n: 'Afiador da Mente', d: 'Armadura ou manto, 4 cargas: ao falhar numa resistência de CON para manter concentração, usa a reação e 1 carga para passar. Recupera 1d4 cargas ao amanhecer.' },
      { n: 'Anel de Recarga de Magia', d: 'Anel (sintonia): com uma ação, recupera um espaço de magia gasto de 3º nível ou menor. Uma vez por dia (recarrega ao amanhecer).', minLvl: 6 },
      { n: 'Botas do Caminho Sinuoso', d: 'Botas (sintonia): ação bônus para se teletransportar até 4,5 m para um espaço desocupado visível que você ocupou em algum momento do turno atual.', minLvl: 6 },
      { n: 'Defesa Aprimorada', d: 'Armadura ou escudo: +1 na CA (+2 no 10º nível de artífice).' },
      { n: 'Elmo da Prontidão', d: 'Elmo (sintonia): vantagem nas rolagens de iniciativa e não pode ser surpreendido enquanto não estiver incapacitado.', minLvl: 10 },
      { n: 'Escudo de Repulsão', d: 'Escudo (sintonia): +1 adicional na CA. 4 cargas: reação ao ser atingido corpo a corpo, gasta 1 carga para empurrar o atacante até 4,5 m. Recupera 1d4 ao amanhecer.', minLvl: 6 },
      { n: 'Foco Arcano Aprimorado', d: 'Bastão, cajado ou varinha (sintonia): +1 nas jogadas de ataque de magia (+2 no 10º nível) e ignora meia cobertura em ataques mágicos.' },
      { n: 'Replicar Item Mágico', d: 'Aprende a criar um item mágico específico das tabelas de Tasha (por nível 2, 6, 10 ou 14) ou um item comum que não seja poção nem pergaminho. Pode ser escolhida várias vezes.' },
      { n: 'Servo Homúnculo', d: 'Gema de 100 po vira um homúnculo que age após você. Ação bônus para comandá-lo: ataque à distância (9 m) de 1d4 + prof. de energia. Como reação, entrega suas magias de toque a até 36 m.' }
    ] }
];

// ======================================================= CAÇADOR DE SANGUE =======================================================
// Blood Hunter (2020), de Matthew Mercer. Hemocraft usa Inteligência: CD = 8 + proficiência + mod. INT.
CLASSES.push({
  id: 'cacador_sangue', name: 'Caçador de Sangue', en: 'Blood Hunter', src: 'CR', icon: 'cacador_sangue', color: '#9c2b3a', hd: 10,
  primary: 'Força ou Destreza, e Inteligência', saves: ['des', 'int'],
  desc: 'Caçador de monstros que sacrifica a própria vitalidade para lançar maldições e imbuir suas armas com hemocraft.',
  skillsN: 3, skillList: ['acrobacia', 'arcanismo', 'atletismo', 'historia', 'intuicao', 'investigacao', 'religiao', 'sobrevivencia'],
  aprof: ['leve', 'média', 'escudo'], wprof: { simples: true, marcial: true },
  armor: 'Leves, médias e escudos', weapons: 'Simples e marciais', tools: 'Suprimentos de alquimista',
  subclassLevel: 3, subclassType: 'Ordem do Caçador de Sangue',
  asiLevels: [4, 8, 12, 16, 19],
  choices: [{ id: 'estilo', name: 'Estilo de Luta', lvl: 2, counts: [0, ...Array(19).fill(1)], options: 'ESTILOS',
    only: ['arquearia', 'duelismo', 'grandes', 'duas'] }],
  extras: [
    { label: 'Dado de Hemocraft', v: ['d4', 'd4', 'd4', 'd4', 'd6', 'd6', 'd6', 'd6', 'd6', 'd6', 'd8', 'd8', 'd8', 'd8', 'd8', 'd8', 'd10', 'd10', 'd10', 'd10'] },
    { label: 'Maldições Conhecidas', v: [1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5] }
  ],
  resources: [
    { n: 'Maldição de Sangue', max: [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4], rest: 'curto' },
    { n: 'Marca do Castigo', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }
  ],
  features: {
    1: [['Sentido do Caçador', 'Vantagem em Sobrevivência para rastrear fadas, corruptores e mortos-vivos e em testes de Inteligência para lembrar informações sobre eles.'],
        ['Hemocraft', 'Sua magia de sangue usa o dado de hemocraft da tabela. CD de resistência = 8 + proficiência + mod. INT.'],
        ['Maldição de Sangue', 'Conhece maldições e invoca uma por uso (recupera em descanso curto ou longo). Pode amplificá-la perdendo PV iguais a uma rolagem do dado de hemocraft. Sem amplificar, não afeta criaturas sem sangue.']],
    2: [['Estilo de Luta', 'Escolha um estilo de luta: Arquearia, Duelismo, Combate com Armas Grandes ou Combate com Duas Armas.'],
        ['Rito Carmesim', 'Ação bônus: ativa um rito numa arma, perdendo PV iguais a uma rolagem do dado de hemocraft. Até o próximo descanso, os ataques dela são mágicos e causam dano extra igual ao dado, do tipo do rito.']],
    3: [['Ordem do Caçador de Sangue', 'Escolha a ordem à qual se une. Ela concede características nos níveis 3, 7, 11, 15 e 18.']],
    5: [['Ataque Extra', 'Ataca duas vezes ao usar a ação de Ataque.']],
    6: [['Marca do Castigo', 'Ao causar dano com arma sob rito, marca o alvo: sabe sua direção e ele sofre dano psíquico = mod. INT (mín. 1) sempre que ferir você ou alguém a 1,5 m de você. 1× por descanso curto ou longo.'],
        ['Maldição de Sangue (2 usos)', 'Passa a ter dois usos de Maldição de Sangue entre descansos.']],
    7: [['Rito Primal Adicional', 'Aprende mais um rito primal do Rito Carmesim.']],
    9: [['Psicometria Sombria', 'Vantagem em testes de Inteligência (História) sobre o passado sinistro ou trágico de um objeto que esteja tocando ou do local onde está; o mestre pode conceder visões.']],
    10: [['Aprimoramento Sombrio', '+1,5 m de deslocamento. Soma o mod. INT (mín. +1) às resistências de Força, Destreza e Constituição.']],
    13: [['Marca do Aprisionamento', 'O dano da marca dobra (2 × mod. INT). A criatura marcada não pode usar Disparada; se tentar se teletransportar ou sair do plano, sofre 4d6 psíquico e faz resistência de SAB ou a tentativa falha.'],
         ['Maldição de Sangue (3 usos)', 'Passa a ter três usos de Maldição de Sangue entre descansos.']],
    14: [['Alma Endurecida', 'Vantagem em resistências contra ser enfeitiçado e amedrontado.'],
         ['Rito Esotérico', 'Aprende um rito esotérico do Rito Carmesim.']],
    17: [['Maldição de Sangue (4 usos)', 'Passa a ter quatro usos de Maldição de Sangue entre descansos.']],
    20: [['Maestria Sanguínea', 'Uma vez por turno, pode rolar de novo um dado de hemocraft e escolher o resultado. Ao conseguir um crítico com arma sob Rito Carmesim, recupera um uso de Maldição de Sangue.']]
  }
});

SUBCLASSES.cacador_sangue = [
  {
    id: 'caca_fantasmas', name: 'Ordem do Caça-Fantasmas', en: 'Order of the Ghostslayer', src: 'CR',
    desc: 'A ordem mais antiga, dedicada a destruir mortos-vivos e espíritos com ritos radiantes e maldições que alcançam qualquer criatura.',
    resources: [{ n: 'Maldição de Sangue (uso extra)', max: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }],
    features: {
      3: [['Rito da Aurora', 'Aprende este rito esotérico (dano radiante). Ativo: a arma emite luz plena em 6 m, você tem resistência a dano necrótico e rola um dado de hemocraft a mais contra mortos-vivos.'],
          ['Especialista em Maldições', 'Ganha um uso adicional de Maldição de Sangue. Suas maldições podem afetar qualquer criatura, tenha ela sangue ou não.']],
      7: [['Passo Etéreo', 'No início do turno, pode entrar no véu entre os planos por alguns turnos (ligados ao mod. INT): vê e afeta o etéreo e atravessa criaturas e objetos como terreno difícil. Usos limitados por descanso.']],
      11: [['Marca da Ruptura', 'Ao causar dano à criatura marcada com arma sob rito, rola um dado de hemocraft a mais no dano do rito. A criatura marcada não pode atravessar criaturas nem objetos.']],
      15: [['Maldição de Sangue do Exorcista', 'Maldição extra. Ação bônus, 9 m: encerra enfeitiçado, amedrontado ou possessão num alvo. Amplificada: o causador sofre 3d6 psíquico e faz resistência de SAB ou fica atordoado até o fim do seu próximo turno.']],
      18: [['Renascer do Rito', 'Se cair a 0 PV com um ou mais ritos ativos e não morrer na hora, pode encerrar todos os ritos para ficar com 1 PV.']]
    }
  },
  {
    id: 'licantropo', name: 'Ordem do Licantropo', en: 'Order of the Lycan', src: 'CR',
    desc: 'Caçadores que domam a maldição da licantropia para lutar numa forma híbrida feroz e resistente.',
    resources: [{ n: 'Transformação Híbrida', max: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 99, 99, 99], rest: 'curto' }],
    extras: [{ label: 'Garras (forma híbrida)', v: ['—', '—', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8'] }],
    features: {
      3: [['Sentidos Aguçados', 'Vantagem em testes de Sabedoria (Percepção) que dependam de audição ou olfato.'],
          ['Transformação Híbrida', 'Ação: assume a forma híbrida por até 1 hora (ação bônus para reverter). 1× por descanso curto ou longo. Ainda fala, usa equipamento e veste armadura.'],
          ['Poder Feral', 'Na forma híbrida: +1 no dano corpo a corpo (+2 no 11º, +3 no 18º) e vantagem em testes e resistências de Força.'],
          ['Couro Resistente', 'Na forma híbrida: resistência a dano contundente, cortante e perfurante de ataques não mágicos e não prateados. +1 na CA se não usar armadura pesada.'],
          ['Golpes Predatórios', 'Na forma híbrida: garras (golpe desarmado) de 1d6 usando FOR ou DES; ao atacar com elas, um golpe extra como ação bônus. O Rito Carmesim pode ser ativado nas garras.'],
          ['Sede de Sangue', 'Na forma híbrida, no início do turno com menos da metade dos PV: resistência de SAB CD 8 ou deve avançar e atacar a criatura mais próxima.']],
      7: [['Destreza do Perseguidor', '+3 m de deslocamento; +3 m no salto em distância e +0,9 m no salto em altura. Na forma híbrida, bônus no ataque das garras (+1; +2 no 11º; +3 no 18º), que contam como mágicas.']],
      11: [['Transformação Avançada', 'Dois usos da Transformação Híbrida por descanso. Na forma híbrida, no início do turno com menos da metade dos PV (e ao menos 1), recupera 1 + mod. CON PV. Garras passam a 1d8.']],
      15: [['Marca do Voraz', 'Vantagem na resistência da Sede de Sangue. Na forma híbrida, tem vantagem nas jogadas de ataque contra a criatura marcada pela sua Marca do Castigo.']],
      18: [['Maestria da Transformação Híbrida', 'Usa a Transformação Híbrida à vontade e sem limite de duração.'],
           ['Maldição de Sangue do Uivo', 'Maldição extra. Criaturas à sua escolha a até 9 m: resistência de SAB ou amedrontadas até o fim do seu próximo turno (atordoadas se falharem por 5 ou mais). Amplificada: 18 m.']]
    }
  },
  {
    id: 'mutante', name: 'Ordem do Mutante', en: 'Order of the Mutant', src: 'CR',
    desc: 'Alquimistas proibidos que bebem mutagênicos para alterar o próprio corpo, trocando fraquezas por poder.',
    extras: [
      { label: 'Fórmulas Conhecidas', v: ['—', '—', 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8] },
      { label: 'Mutagênicos por Descanso', v: ['—', '—', 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3] }
    ],
    resources: [
      { n: 'Mutagênicos Preparados', max: [0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3], rest: 'curto' },
      { n: 'Metabolismo Estranho', max: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
      { n: 'Mutação Exaltada', max: (l, md) => l >= 18 ? Math.max(1, md.int) : 0, rest: 'longo' }
    ],
    choices: [{ id: 'mutagenicos', name: 'Fórmulas de Mutagênicos', lvl: 3,
      counts: [0, 0, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8],
      options: [
        { n: 'Perspicácia', d: 'Vantagem em testes de Sabedoria. Efeito colateral: desvantagem em testes de Carisma.' },
        { n: 'Blindado', d: 'Resistência a dano cortante. Efeito colateral: vulnerabilidade a dano contundente.' },
        { n: 'Brasas', d: 'Resistência a dano de fogo. Efeito colateral: vulnerabilidade a dano de frio.' },
        { n: 'Celeridade', d: 'Destreza +3 (+4 no 11º, +5 no 18º), podendo passar do máximo. Efeito colateral: desvantagem em resistências de Sabedoria.' },
        { n: 'Crueldade', d: 'Ao usar a ação de Ataque, faz um ataque com arma adicional como ação bônus. Efeito colateral: desvantagem em resistências de Inteligência, Sabedoria e Carisma.', minLvl: 11 },
        { n: 'Agilidade', d: 'Vantagem em testes de Destreza. Efeito colateral: desvantagem em testes de Sabedoria.' },
        { n: 'Erudição', d: 'Vantagem em testes de Inteligência. Efeito colateral: desvantagem em testes de Sabedoria.' },
        { n: 'Éter', d: 'Deslocamento de voo de 6 m por 1 hora. Efeito colateral: desvantagem em testes de Força e Destreza por 1 hora.', minLvl: 11 },
        { n: 'Gélido', d: 'Resistência a dano de frio. Efeito colateral: vulnerabilidade a dano de fogo.' },
        { n: 'Impermeável', d: 'Resistência a dano perfurante. Efeito colateral: vulnerabilidade a dano cortante.' },
        { n: 'Inquebrável', d: 'Resistência a dano contundente. Efeito colateral: vulnerabilidade a dano perfurante.' },
        { n: 'Mobilidade', d: 'Imunidade às condições agarrado e impedido (e paralisado a partir do 11º). Efeito colateral: desvantagem em testes de Força.' },
        { n: 'Olho Noturno', d: 'Visão no escuro de 18 m (ou +18 m se já tiver). Efeito colateral: sensibilidade à luz solar.' },
        { n: 'Potência', d: 'Força +3 (+4 no 11º, +5 no 18º), podendo passar do máximo. Efeito colateral: desvantagem em resistências de Destreza.' },
        { n: 'Precisão', d: 'Seus ataques com arma são críticos com 19 ou 20. Efeito colateral: desvantagem em resistências de Força.', minLvl: 11 },
        { n: 'Rapidez', d: 'Deslocamento +3 m (+4,5 m no 15º). Efeito colateral: desvantagem em testes de Inteligência.' },
        { n: 'Reconstrução', d: 'Por 1 hora, no início do turno recupera PV = proficiência se tiver ao menos 1 PV e menos da metade do máximo. Efeito colateral: −3 m de deslocamento por 1 hora.', minLvl: 7 },
        { n: 'Sagacidade', d: 'Inteligência +3 (+4 no 11º, +5 no 18º), podendo passar do máximo. Efeito colateral: desvantagem em resistências de Carisma.' },
        { n: 'Sedutor', d: 'Vantagem em testes de Carisma. Efeito colateral: desvantagem nas rolagens de iniciativa.' },
        { n: 'Vermelhão', d: 'Ganha um uso adicional de Maldição de Sangue. Efeito colateral: desvantagem em testes de resistência contra a morte.' }
      ] }],
    features: {
      3: [['Fórmulas', 'Conhece 4 fórmulas de mutagênicos; aprende mais uma nos níveis 7, 11, 15 e 18. Ao subir de nível, pode trocar uma fórmula por outra.'],
          ['Mutagenia', 'Ao fim de um descanso curto ou longo, cria 1 mutagênico (2 no 7º, 3 no 15º) que só funciona em você. Ação bônus para beber; efeito e colateral duram até o próximo descanso. Ação: expurga os efeitos.']],
      7: [['Metabolismo Estranho', 'Imunidade a dano de veneno e à condição envenenado. Ação bônus: ignora o efeito colateral de um mutagênico por 1 minuto, 1× por descanso longo.']],
      11: [['Marca do Axioma', 'A criatura marcada perde invisibilidade e disfarces ilusórios. Se estiver metamorfoseada ou tentar mudar de forma: resistência de SAB ou reverte e fica atordoada até o fim do seu próximo turno.']],
      15: [['Maldição de Sangue da Corrosão', 'Maldição extra. Ação bônus, 9 m: alvo fica envenenado; resistência de CON no fim de cada turno dele para encerrar. Amplificada: 4d6 necrótico ao ser amaldiçoado e a cada falha.']],
      18: [['Mutação Exaltada', 'Ação bônus: encerra um mutagênico ativo em você e ganha na hora o efeito de outro cuja fórmula conheça. Usos = mod. INT (mín. 1) por descanso longo.']]
    }
  },
  {
    id: 'alma_profana', name: 'Ordem da Alma Profana', en: 'Order of the Profane Soul', src: 'CR',
    desc: 'Caçadores que firmam pacto com uma entidade menor para somar magia de bruxo à hemocraft.',
    extras: [
      { label: 'Truques', v: ['—', '—', 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
      { label: 'Magias Conhecidas', v: ['—', '—', 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 11] },
      { label: 'Espaços de Pacto', v: ['—', '—', '1 (1º)', '1 (1º)', '1 (1º)', '2 (1º)', '2 (2º)', '2 (2º)', '2 (2º)', '2 (2º)', '2 (2º)', '2 (2º)', '2 (3º)', '2 (3º)', '2 (3º)', '2 (3º)', '2 (3º)', '2 (3º)', '2 (4º)', '2 (4º)'] }
    ],
    resources: [
      { n: 'Espaços de Pacto', max: [0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], rest: 'curto' },
      { n: 'Arcano Revelado', max: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
      { n: 'Arcano Desvelado', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], rest: 'longo' }
    ],
    choices: [{ id: 'patrono', name: 'Patrono Transcendental', lvl: 3, counts: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      options: [
        { n: 'A Arquifada', d: 'Foco do Rito: criatura que sofre seu dano de rito perde invisibilidade e benefício de cobertura parcial até seu próximo turno. Arcano Revelado: Nublar. Arcano Desvelado: Lentidão.' },
        { n: 'O Corruptor', d: 'Foco do Rito: com o Rito da Chama, pode rolar de novo um 1 ou 2 no dado de dano do rito. Arcano Revelado: Raio Ardente. Arcano Desvelado: Bola de Fogo.' },
        { n: 'O Grande Antigo', d: 'Foco do Rito: ao conseguir um crítico com arma, o alvo fica amedrontado até o fim do seu próximo turno. Arcano Revelado: Detectar Pensamentos. Arcano Desvelado: Velocidade.' },
        { n: 'O Imortal', d: 'Foco do Rito: ao reduzir uma criatura hostil a 0 PV com ataque de arma, recupera PV = uma rolagem do dado de hemocraft. Arcano Revelado: Cegueira/Surdez. Arcano Desvelado: Rogar Maldição.' },
        { n: 'O Celestial', d: 'Foco do Rito: ação bônus e um uso de Maldição de Sangue para curar uma criatura a até 18 m (dado de hemocraft + mod. INT). Arcano Revelado: Restauração Menor. Arcano Desvelado: Revivificar.' },
        { n: 'A Lâmina Maldita', d: 'Foco do Rito: ao mirar uma criatura com uma maldição de sangue, seu próximo ataque contra ela causa dano extra = proficiência. Arcano Revelado: Destruição Marcante. Arcano Desvelado: Piscar.' }
      ] }],
    features: {
      3: [['Patrono Transcendental', 'Escolha o patrono do seu pacto: Arquifada, Corruptor, Grande Antigo, Imortal, Celestial ou Lâmina Maldita. Ele define o Foco do Rito e as magias dos Arcanos.'],
          ['Magia de Pacto', 'Conjura magias da lista de bruxo com Inteligência. Truques, magias conhecidas e espaços na tabela: poucos espaços, todos do mesmo nível (máx. 4º), recuperados em descanso curto ou longo.'],
          ['Foco do Rito', 'A arma com Rito Carmesim ativo serve de foco de conjuração para suas magias de bruxo e concede o benefício do seu patrono.']],
      7: [['Frenesi Místico', 'Ao usar a ação para conjurar um truque, pode fazer um ataque com arma como ação bônus.'],
          ['Arcano Revelado', 'Conjura a magia do seu patrono uma vez por descanso longo, gastando um espaço de pacto.']],
      11: [['Marca da Cicatriz Drenante', 'A criatura marcada pela sua Marca do Castigo tem desvantagem nas resistências contra suas magias de bruxo.']],
      15: [['Arcano Desvelado', 'Conjura a segunda magia do seu patrono uma vez por descanso longo, sem gastar espaço de magia.']],
      18: [['Maldição de Sangue do Devorador de Almas', 'Maldição extra. Reação quando criatura (não constructo nem morto-vivo) cai a 0 PV a até 9 m: vantagem nos ataques com arma até o fim do seu próximo turno. Amplificada: recupera um espaço de pacto.']]
    }
  }
];

CLASS_CHOICES.cacador_sangue = [
  { id: 'maldicoes', name: 'Maldições de Sangue', lvl: 1,
    counts: [1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5],
    options: [
      { n: 'Maldição do Ansioso', d: 'Ação bônus, 9 m: até o fim do seu próximo turno, testes de Intimidação contra o alvo têm vantagem. Amplificada: a próxima resistência de Sabedoria dele nesse período tem desvantagem.' },
      { n: 'Maldição da Agonia Inchada', d: 'Ação bônus, 9 m: até o fim do seu próximo turno, desvantagem em testes de FOR e DES e 1d8 necrótico se fizer mais de um ataque no turno. Amplificada: dura 1 min (resistência de CON encerra).' },
      { n: 'Maldição do Aprisionamento', d: 'Ação bônus, 9 m, criatura Grande ou menor: resistência de FOR ou deslocamento 0 e sem reações até o fim do seu próximo turno. Amplificada: qualquer tamanho, dura 1 min (repete a resistência).' },
      { n: 'Maldição da Exposição', d: 'Reação quando uma criatura a até 9 m sofre dano: ela perde por um turno a resistência ao tipo de dano que a feriu. Amplificada: também enfraquece a imunidade a esse tipo de dano.' },
      { n: 'Maldição do Sem-Olhos', d: 'Reação quando uma criatura a até 9 m faz um ataque: subtrai uma rolagem do dado de hemocraft da jogada. Amplificada: vale para todos os ataques dela no turno. Não afeta imunes a cegueira.' },
      { n: 'Maldição da Marionete Caída', d: 'Reação quando uma criatura a até 9 m cai a 0 PV: ela faz um ataque com arma contra um alvo à sua escolha. Amplificada: antes ela se move até metade do deslocamento e soma seu mod. INT ao ataque.' },
      { n: 'Maldição do Marcado', d: 'Ação bônus, 9 m: até o fim do seu turno, rola um dado de hemocraft a mais sempre que causar dano de rito ao alvo. Amplificada: seu próximo ataque contra ele neste turno tem vantagem.' },
      { n: 'Maldição da Mente Confusa', d: 'Ação bônus, 9 m, alvo concentrado em magia: desvantagem na próxima resistência de CON para manter a concentração até o fim do seu próximo turno. Amplificada: em todas essas resistências.' }
    ] },
  { id: 'ritos', name: 'Rito Carmesim (Primal)', lvl: 2,
    counts: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    options: [
      { n: 'Rito da Chama', d: 'O dano extra do Rito Carmesim é de fogo.' },
      { n: 'Rito do Gelo', d: 'O dano extra do Rito Carmesim é de frio.' },
      { n: 'Rito da Tempestade', d: 'O dano extra do Rito Carmesim é elétrico.' }
    ] },
  { id: 'rito_esoterico', name: 'Rito Carmesim (Esotérico)', lvl: 14,
    counts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1],
    options: [
      { n: 'Rito dos Mortos', d: 'O dano extra do Rito Carmesim é necrótico.' },
      { n: 'Rito do Oráculo', d: 'O dano extra do Rito Carmesim é psíquico.' },
      { n: 'Rito do Rugido', d: 'O dano extra do Rito Carmesim é trovejante.' }
    ] }
];
