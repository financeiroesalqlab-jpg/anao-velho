// Subclasses de Guerreiro, Monge, Paladino e Patrulheiro.
// Observação: alguns recursos trazem `lvl` (nível de classe em que o recurso aparece) quando `max` é 'pb' ou uma habilidade.

// =====================================================================================================================
// GUERREIRO — arquétipo no 3º nível; características nos níveis 3, 7, 10, 15 e 18
// =====================================================================================================================
SUBCLASSES.guerreiro = [
  { id: 'campeao', name: 'Campeão', en: 'Champion', src: 'SRD',
    desc: 'Guerreiro focado em pura excelência física e críticos devastadores.',
    features: {
      3: [['Crítico Aprimorado', 'Seus ataques com arma são críticos com 19 ou 20.']],
      7: [['Atleta Extraordinário', 'Soma metade da proficiência (arredondada para cima) a testes de FOR, DES e CON sem proficiência. Salto em distância com corrida aumenta 30 cm por ponto de mod. FOR.']],
      10: [['Estilo de Luta Adicional', 'Escolha um segundo estilo de luta.']],
      15: [['Crítico Superior', 'Seus ataques com arma são críticos com 18, 19 ou 20.']],
      18: [['Sobrevivente', 'No início de cada turno seu, se tiver pelo menos 1 PV e no máximo metade dos PV, recupera 5 + mod. CON PV.']]
    },
    choices: [
      { id: 'campeao_estilo', name: 'Estilo de Luta Adicional', lvl: 10,
        counts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], options: 'ESTILOS' }
    ] },

  { id: 'mestre_batalha', name: 'Mestre de Batalha', en: 'Battle Master', src: 'PHB',
    desc: 'Estrategista que usa manobras de combate alimentadas por dados de superioridade.',
    features: {
      3: [['Superioridade em Combate', 'Aprende 3 manobras e ganha 4 dados de superioridade d8, recuperados em descanso curto ou longo. Só uma manobra por ataque. CD das manobras = 8 + prof + FOR ou DES.'],
          ['Estudioso da Guerra', 'Proficiência com um tipo de ferramenta de artesão à sua escolha.']],
      7: [['Conheça Seu Inimigo', 'Após 1 minuto observando uma criatura fora de combate, descobre se ela é igual, superior ou inferior a você em duas características (FOR, DES, CON, CA, PV atuais ou níveis de classe).'],
          ['Manobras Adicionais (7º)', 'Aprende mais 2 manobras (5 no total) e ganha o quinto dado de superioridade.']],
      10: [['Superioridade em Combate Aprimorada (d10)', 'Seus dados de superioridade passam a ser d10. Aprende mais 2 manobras (7 no total).']],
      15: [['Implacável', 'Ao rolar iniciativa sem nenhum dado de superioridade restante, recupera 1 dado.'],
           ['Manobras Adicionais (15º)', 'Aprende mais 2 manobras (9 no total) e ganha o sexto dado de superioridade.']],
      18: [['Superioridade em Combate Aprimorada (d12)', 'Seus dados de superioridade passam a ser d12.']]
    },
    resources: [{ n: 'Dados de Superioridade', max: [0, 0, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6], rest: 'curto' }],
    extras: [{ label: 'Dado de Superioridade', v: ['—', '—', 'd8', 'd8', 'd8', 'd8', 'd8', 'd8', 'd8', 'd10', 'd10', 'd10', 'd10', 'd10', 'd10', 'd10', 'd10', 'd12', 'd12', 'd12'] }],
    choices: [
      { id: 'manobras', name: 'Manobras', lvl: 3,
        counts: [0, 0, 3, 3, 3, 3, 5, 5, 5, 7, 7, 7, 7, 7, 9, 9, 9, 9, 9, 9],
        options: [
          { n: 'Aparar', d: 'Reação ao sofrer dano de ataque corpo a corpo: reduz o dano em dado de superioridade + mod. DES.' },
          { n: 'Ataque Ameaçador', d: 'Ao acertar: soma o dado ao dano; o alvo faz resistência de SAB ou fica amedrontado por você até o fim do seu próximo turno.' },
          { n: 'Ataque Amplo', d: 'Ao acertar corpo a corpo: outra criatura a 1,5 m do alvo e no seu alcance sofre dano igual ao dado, se a jogada de ataque original também a acertaria.' },
          { n: 'Ataque de Comandante', d: 'Na ação de Ataque, troca um ataque e usa a ação bônus para que um aliado ataque com arma usando a reação dele, somando o dado ao dano.' },
          { n: 'Ataque de Derrubar', d: 'Ao acertar: soma o dado ao dano; alvo Grande ou menor faz resistência de FOR ou fica caído.' },
          { n: 'Ataque de Empurrão', d: 'Ao acertar: soma o dado ao dano; alvo Grande ou menor faz resistência de FOR ou é empurrado até 4,5 m para longe de você.' },
          { n: 'Ataque de Estocada', d: 'Aumenta em 1,5 m o alcance de um ataque corpo a corpo neste turno; se acertar, soma o dado ao dano.' },
          { n: 'Ataque de Finta', d: 'Ação bônus: escolhe uma criatura a 1,5 m; vantagem no próximo ataque contra ela neste turno e, se acertar, soma o dado ao dano.' },
          { n: 'Ataque de Manobra', d: 'Ao acertar: soma o dado ao dano e um aliado pode usar a reação para se mover até metade do deslocamento sem provocar ataques de oportunidade do alvo.' },
          { n: 'Ataque de Precisão', d: 'Soma o dado a uma jogada de ataque com arma, antes ou depois de rolar, mas antes de aplicar os efeitos do ataque.' },
          { n: 'Ataque Desarmante', d: 'Ao acertar: soma o dado ao dano e o alvo faz resistência de FOR ou larga um objeto que esteja segurando, à sua escolha.' },
          { n: 'Ataque Distrativo', d: 'Ao acertar: soma o dado ao dano e o próximo ataque de outra criatura contra o alvo, até o início do seu próximo turno, tem vantagem.' },
          { n: 'Ataque Provocador', d: 'Ao acertar: soma o dado ao dano; o alvo faz resistência de SAB ou tem desvantagem em ataques contra qualquer um que não seja você até o fim do seu próximo turno.' },
          { n: 'Contragolpe', d: 'Reação quando uma criatura erra um ataque corpo a corpo contra você: faz um ataque corpo a corpo com arma contra ela; se acertar, soma o dado ao dano.' },
          { n: 'Reagrupar', d: 'Ação bônus: um aliado que o veja ou ouça ganha PV temporários iguais ao dado de superioridade + mod. CAR.' },
          { n: 'Trabalho de Pés Evasivo', d: 'Ao se mover: rola o dado e soma o resultado à sua CA até parar de se mover.' },
          { n: 'Arremesso Rápido', d: 'Ação bônus: faz um ataque à distância com arma de arremesso (pode sacá-la junto); se acertar, soma o dado ao dano.', src: 'TCoE' },
          { n: 'Avaliação Tática', d: 'Soma o dado a um teste de Investigação, História ou Intuição.', src: 'TCoE' },
          { n: 'Emboscada', d: 'Soma o dado a um teste de Furtividade ou à jogada de iniciativa, desde que não esteja incapacitado.', src: 'TCoE' },
          { n: 'Firmar Posição', d: 'Reação quando uma criatura entra no alcance da sua arma corpo a corpo: faz um ataque contra ela; se acertar, soma o dado ao dano.', src: 'TCoE' },
          { n: 'Golpe de Agarrar', d: 'Logo após acertar um ataque corpo a corpo no seu turno, ação bônus para tentar agarrar o alvo, somando o dado ao teste de Atletismo.', src: 'TCoE' },
          { n: 'Isca e Troca', d: 'Gasta 1,5 m de movimento para trocar de lugar com um aliado voluntário a 1,5 m, sem provocar ataques; você ou ele soma o dado à CA até o início do seu próximo turno.', src: 'TCoE' },
          { n: 'Presença de Comando', d: 'Soma o dado a um teste de Intimidação, Atuação ou Persuasão.', src: 'TCoE' }
        ] }
    ] },

  { id: 'cavaleiro_arcano', name: 'Cavaleiro Arcano', en: 'Eldritch Knight', src: 'PHB',
    desc: 'Guerreiro que combina o domínio das armas com magias de mago de abjuração e evocação.',
    caster: 'third', castAbility: 'int', list: 'W',
    cantrips: [0, 0, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    known: [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13],
    features: {
      3: [['Conjuração', 'Conjura magias de mago com Inteligência (CD 8 + prof + INT). As magias conhecidas devem ser de abjuração ou evocação, exceto as aprendidas no 3º, 8º, 14º e 20º níveis.'],
          ['Vínculo com Arma', 'Ritual de 1 hora vincula até 2 armas: você não pode ser desarmado delas e, com uma ação bônus, teletransporta uma arma vinculada para a sua mão se estiver no mesmo plano.']],
      7: [['Magia de Guerra', 'Ao usar a ação para conjurar um truque, pode fazer um ataque com arma como ação bônus.']],
      10: [['Golpe Místico', 'Ao acertar uma criatura com um ataque com arma, ela tem desvantagem na próxima resistência contra uma magia sua até o fim do seu próximo turno.']],
      15: [['Investida Arcana', 'Ao usar Surto de Ação, pode se teletransportar até 9 m para um espaço desocupado que veja, antes ou depois da ação adicional.']],
      18: [['Magia de Guerra Aprimorada', 'Ao usar a ação para conjurar uma magia, pode fazer um ataque com arma como ação bônus.']]
    } },

  { id: 'arqueiro_arcano', name: 'Arqueiro Arcano', en: 'Arcane Archer', src: 'XGtE',
    desc: 'Arqueiro de tradição élfica que imbui suas flechas com efeitos mágicos.',
    skills: { n: 1, from: ['arcanismo', 'natureza'], lvl: 3 },
    features: {
      3: [['Conhecimento do Arqueiro Arcano', 'Proficiência em Arcanismo ou Natureza e aprende o truque Prestidigitação Arcana (Prestidigitation) ou Arte Druídica (Druidcraft).'],
          ['Disparo Arcano', 'Conhece 2 opções. Uma vez por turno, ao disparar uma flecha de arco curto ou longo, aplica uma delas (decide ao acertar, salvo indicação). 2 usos por descanso curto. CD = 8 + prof + INT.']],
      7: [['Flecha Mágica', 'Flechas disparadas por você de arco curto ou longo contam como mágicas para superar resistências e imunidades.'],
          ['Disparo Curvo', 'Ao errar um ataque com flecha mágica, ação bônus para rolar o ataque de novo contra outro alvo a até 18 m do original.'],
          ['Disparo Arcano Adicional (7º)', 'Aprende mais uma opção de Disparo Arcano (3 no total).']],
      10: [['Disparo Arcano Adicional (10º)', 'Aprende mais uma opção de Disparo Arcano (4 no total).']],
      15: [['Disparo Sempre Pronto', 'Ao rolar iniciativa sem usos de Disparo Arcano restantes, recupera 1 uso.'],
           ['Disparo Arcano Adicional (15º)', 'Aprende mais uma opção de Disparo Arcano (5 no total).']],
      18: [['Disparos Arcanos Aprimorados', 'Aprende mais uma opção (6 no total) e todas as suas opções de Disparo Arcano passam a causar o dano maior indicado em cada uma.']]
    },
    resources: [{ n: 'Disparo Arcano', max: [0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], rest: 'curto' }],
    choices: [
      { id: 'disparos_arcanos', name: 'Disparos Arcanos', lvl: 3,
        counts: [0, 0, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6],
        options: [
          { n: 'Flecha Agarradora', d: '+2d6 veneno, deslocamento −3 m e 2d6 cortante na 1ª vez por turno em que o alvo se move, por 1 min ou até alguém passar em Atletismo (ação) contra sua CD. 4d6 no 18º.' },
          { n: 'Flecha Debilitante', d: '+2d6 necrótico (4d6 no 18º). Resistência de CON ou o dano dos ataques com arma do alvo cai pela metade até o início do seu próximo turno.' },
          { n: 'Flecha do Banimento', d: 'Resistência de CAR ou o alvo é banido para a Agrestia das Fadas até o fim do próximo turno dele (deslocamento 0, incapacitado). No 18º nível, também +2d6 de energia.' },
          { n: 'Flecha Explosiva', d: 'Logo após o ataque acertar, o alvo e todas as criaturas a até 3 m dele sofrem 2d6 de energia (4d6 no 18º nível).' },
          { n: 'Flecha Perfurante', d: 'Sem jogada de ataque: linha de 9 m × 30 cm que atravessa objetos. Resistência de DES: dano da flecha + 1d6 perfurante (2d6 no 18º), ou metade se passar.' },
          { n: 'Flecha Sedutora', d: '+2d6 psíquico (4d6 no 18º). Resistência de SAB ou o alvo fica enfeitiçado por um aliado seu a até 9 m dele até o início do seu próximo turno (ou até esse aliado feri-lo).' },
          { n: 'Flecha Sombria', d: '+2d6 psíquico (4d6 no 18º). Resistência de SAB ou o alvo não enxerga nada além de 1,5 m até o início do seu próximo turno.' },
          { n: 'Flecha Teleguiada', d: 'Sem ataque: persegue uma criatura vista no último minuto, contornando cantos. Resistência de DES: dano da flecha + 1d6 de energia (2d6 no 18º) e revela onde ela está; metade se passar.' }
        ] }
    ] },

  { id: 'cavaleiro', name: 'Cavaleiro', en: 'Cavalier', src: 'XGtE',
    desc: 'Combatente montado exemplar que marca inimigos e protege quem está ao seu lado.',
    skills: { n: 1, from: ['adestrar', 'historia', 'intuicao', 'atuacao', 'persuasao'], lvl: 3 },
    features: {
      3: [['Proficiência Bônus', 'Proficiência em uma perícia entre Adestrar Animais, História, Intuição, Atuação e Persuasão, ou então um idioma à sua escolha.'],
          ['Nascido para a Sela', 'Vantagem em resistências para não cair da montaria; se cair até 3 m, pousa de pé (se não estiver incapacitado). Montar ou desmontar custa só 1,5 m de movimento.'],
          ['Marca Inabalável', 'Ao acertar corpo a corpo, marca o alvo até o fim do seu próximo turno: a 1,5 m de você, ele tem desvantagem em ataques contra outros alvos. Termina se você ficar incapacitado.'],
          ['Marca Inabalável: Ataque Especial', 'Se o alvo marcado causar dano a outro, no seu próximo turno você faz um ataque como ação bônus com vantagem e + metade do nível de guerreiro no dano. Usos: mod. FOR por descanso longo.']],
      7: [['Manobra de Proteção', 'Reação quando você ou alguém a 1,5 m é atingido (com arma corpo a corpo ou escudo): +1d8 na CA contra o ataque; se ainda acertar, o alvo tem resistência ao dano. Usos: mod. CON por descanso longo.']],
      10: [['Manter a Linha', 'Criaturas provocam ataque de oportunidade ao se moverem 1,5 m ou mais dentro do seu alcance. Se você acertar um ataque de oportunidade, o deslocamento do alvo vira 0 até o fim do turno.']],
      15: [['Investida Feroz', 'Uma vez por turno, se mover 3 m em linha reta antes de atacar e acertar, o alvo faz resistência de FOR (CD 8 + prof + FOR) ou fica caído.']],
      18: [['Defensor Vigilante', 'Ganha uma reação especial em cada turno de outra criatura, usável apenas para ataque de oportunidade (não no mesmo turno em que usar a reação normal).']]
    },
    resources: [{ n: 'Marca Inabalável (ataque especial)', max: 'for', rest: 'longo' },
                { n: 'Manobra de Proteção', max: 'con', rest: 'longo', lvl: 7 }] },

  { id: 'samurai', name: 'Samurai', en: 'Samurai', src: 'XGtE',
    desc: 'Guerreiro de determinação inabalável que transforma espírito de luta em golpes implacáveis.',
    skills: { n: 1, from: ['historia', 'intuicao', 'atuacao', 'persuasao'], lvl: 3 },
    features: {
      3: [['Proficiência Bônus', 'Proficiência em uma perícia entre História, Intuição, Atuação e Persuasão, ou então um idioma à sua escolha.'],
          ['Espírito de Luta', 'Ação bônus: vantagem nos ataques com arma até o fim do turno e 5 PV temporários (10 no 10º nível, 15 no 15º). 3 usos por descanso longo.']],
      7: [['Cortesão Elegante', 'Soma o mod. SAB aos testes de Persuasão. Ganha proficiência em resistências de Sabedoria (ou de Inteligência ou Carisma, se já a tiver).']],
      10: [['Espírito Incansável', 'Ao rolar iniciativa sem usos de Espírito de Luta restantes, recupera 1 uso.']],
      15: [['Golpe Rápido', 'Uma vez por turno, se tiver vantagem num ataque com arma, pode abrir mão da vantagem para fazer um ataque adicional contra o mesmo alvo.']],
      18: [['Força Antes da Morte', 'Ao cair a 0 PV, reação para adiar a inconsciência e fazer um turno extra imediato. Dano nesse turno ainda causa falhas em testes contra a morte. 1 uso por descanso longo.']]
    },
    resources: [{ n: 'Espírito de Luta', max: [0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3], rest: 'longo' },
                { n: 'Força Antes da Morte', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1], rest: 'longo' }],
    extras: [{ label: 'PV temp. (Espírito de Luta)', v: ['—', '—', '5', '5', '5', '5', '5', '5', '5', '10', '10', '10', '10', '10', '15', '15', '15', '15', '15', '15'] }] },

  { id: 'guerreiro_psionico', name: 'Guerreiro Psiônico', en: 'Psi Warrior', src: 'TCoE',
    desc: 'Guerreiro que reforça ataques e defesas com poder psiônico e telecinese.',
    spells: { 18: ['Telekinesis'] },
    features: {
      3: [['Poder Psiônico', 'Dados psiônicos: 2 × proficiência (d6; d8 no 5º, d10 no 11º, d12 no 17º). Recupera todos em descanso longo e, 1×/descanso curto, 1 dado com ação bônus. Poderes usam INT.'],
          ['Campo Protetor', 'Reação quando você ou uma criatura visível a até 9 m sofre dano: gasta 1 dado psiônico e reduz o dano no valor rolado + mod. INT (mínimo 1).'],
          ['Golpe Psiônico', 'Uma vez por turno, após acertar com arma um alvo a até 9 m, gasta 1 dado psiônico para causar dano de energia igual ao dado + mod. INT.'],
          ['Movimento Telecinético', 'Ação: move um objeto solto Grande ou menor, ou uma criatura voluntária, até 9 m para um espaço a até 9 m de você. 1×/descanso curto, ou gaste 1 dado psiônico para usar de novo.']],
      7: [['Salto Psíquico', 'Ação bônus: ganha deslocamento de voo igual ao dobro do seu deslocamento até o fim do turno. 1×/descanso curto, ou gaste 1 dado psiônico para usar de novo.'],
          ['Impulso Telecinético', 'Ao causar dano com Golpe Psiônico, o alvo faz resistência de FOR (CD 8 + prof + INT) ou fica caído ou é movido até 3 m horizontalmente, à sua escolha.']],
      10: [['Mente Protegida', 'Resistência a dano psíquico. Se começar o turno enfeitiçado ou amedrontado, pode gastar 1 dado psiônico para encerrar esses efeitos em você.']],
      15: [['Baluarte de Energia', 'Ação bônus: até mod. INT criaturas à escolha a até 9 m ganham meia cobertura por 1 minuto. 1×/descanso longo, ou gaste 1 dado psiônico para usar de novo.']],
      18: [['Mestre Telecinético', 'Conjura Telecinésia sem espaço nem componentes (INT); enquanto concentra, pode fazer um ataque com arma como ação bônus a cada turno. 1×/descanso longo, ou gaste 1 dado psiônico.']]
    },
    resources: [{ n: 'Dados Psiônicos', max: [0, 0, 4, 4, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12, 12], rest: 'longo' }],
    extras: [{ label: 'Dado Psiônico', v: ['—', '—', 'd6', 'd6', 'd8', 'd8', 'd8', 'd8', 'd8', 'd8', 'd10', 'd10', 'd10', 'd10', 'd10', 'd10', 'd12', 'd12', 'd12', 'd12'] }] },

  { id: 'cavaleiro_runico', name: 'Cavaleiro Rúnico', en: 'Rune Knight', src: 'TCoE',
    desc: 'Guerreiro que entalha runas mágicas dos gigantes no equipamento e cresce em tamanho e poder.',
    features: {
      3: [['Proficiências Bônus', 'Proficiência com ferramentas de ferreiro; aprende a falar, ler e escrever Gigante.'],
          ['Entalhador de Runas', 'Conhece 2 runas (3 no 7º, 4 no 10º, 5 no 15º). Ao fim de um descanso longo, inscreve cada uma num objeto que vista ou empunhe. CD das runas = 8 + prof + CON.'],
          ['Poder do Gigante', 'Ação bônus, 1 min: fica Grande (se houver espaço), tem vantagem em testes e resistências de FOR e, 1×/turno, +1d6 de dano num ataque. Usos: proficiência por descanso longo.']],
      7: [['Escudo Rúnico', 'Reação quando uma criatura visível a até 18 m é atingida por um ataque: o atacante rola o d20 de novo e usa o novo resultado. Usos: proficiência por descanso longo.'],
          ['Runa Adicional (7º)', 'Aprende mais uma runa (3 no total); as runas da Colina e da Tempestade ficam disponíveis.']],
      10: [['Grande Estatura', 'Você cresce 3d4 × 2,5 cm de altura e o dano extra do Poder do Gigante passa a ser 1d8. Aprende mais uma runa (4 no total).']],
      15: [['Mestre das Runas', 'Pode invocar cada runa conhecida duas vezes por descanso curto ou longo, em vez de uma. Aprende mais uma runa (5 no total).']],
      18: [['Colosso Rúnico', 'O dano extra do Poder do Gigante passa a ser 1d10 e você pode ficar Enorme; enquanto Enorme, seu alcance aumenta 1,5 m.']]
    },
    resources: [{ n: 'Poder do Gigante', max: 'pb', rest: 'longo' },
                { n: 'Escudo Rúnico', max: [0, 0, 0, 0, 0, 0, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6], rest: 'longo' }],
    extras: [{ label: 'Dano do Poder do Gigante', v: ['—', '—', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d10', '1d10', '1d10'] }],
    choices: [
      { id: 'runas', name: 'Runas', lvl: 3,
        counts: [0, 0, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5],
        options: [
          { n: 'Runa da Nuvem', d: 'Vantagem em Prestidigitação e Enganação. Invocar (reação, 1×/descanso curto): quando você ou alguém a até 9 m é atingido, redireciona o ataque para outra criatura a até 9 m (exceto o atacante).' },
          { n: 'Runa do Fogo', d: 'Dobra a proficiência com ferramentas. Invocar (1×/descanso curto): ao acertar com arma, +2d6 fogo e resistência de FOR ou impedido por 1 min, 2d6 fogo por turno; repete o teste ao fim de cada turno.' },
          { n: 'Runa do Gelo', d: 'Vantagem em Adestrar Animais e Intimidação. Invocar (ação bônus, 1×/descanso curto): +2 em testes de habilidade e resistências de FOR e CON por 10 minutos.' },
          { n: 'Runa da Pedra', d: 'Vantagem em Intuição e visão no escuro 36 m. Invocar (reação, 1×/descanso curto): criatura que termina o turno a até 9 m faz resistência de SAB ou fica enfeitiçada, incapacitada e parada por 1 min.' },
          { n: 'Runa da Colina', d: 'Vantagem em resistências contra envenenamento e resistência a dano de veneno. Invocar (ação bônus, 1×/descanso curto): resistência a dano contundente, perfurante e cortante por 1 minuto.', minLvl: 7 },
          { n: 'Runa da Tempestade', d: 'Vantagem em Arcanismo e não pode ser surpreendido. Invocar (ação bônus, 1×/descanso curto): por 1 min, usa a reação para dar vantagem ou desvantagem a um teste de criatura a até 18 m.', minLvl: 7 }
        ] }
    ] },

  { id: 'cavaleiro_eco', name: 'Cavaleiro do Eco', en: 'Echo Knight', src: 'EGtW',
    desc: 'Guerreiro que usa dunamis para manifestar ecos de si mesmo vindos de outras linhas do tempo.',
    features: {
      3: [['Manifestar Eco', 'Ação bônus: cria um eco a até 4,5 m (CA 14 + prof, 1 PV, imune a condições, usa suas resistências). Você o move até 9 m no seu turno; é destruído se ficar a mais de 9 m ao fim do seu turno.'],
          ['Manifestar Eco: Usos', 'Ação bônus (4,5 m de movimento): troca de lugar com o eco. Seus ataques da ação de Ataque podem partir do eco, e você pode fazer ataques de oportunidade a partir da posição dele.'],
          ['Desencadear Encarnação', 'Ao usar a ação de Ataque, faz um ataque corpo a corpo adicional a partir da posição do eco. Usos: mod. CON por descanso longo.']],
      7: [['Avatar do Eco', 'Ação: transfere sua consciência para o eco por até 10 min, vendo e ouvindo por ele (você fica cego e surdo). Nesse período o eco pode ficar a até 300 m de você.']],
      10: [['Sombra Mártir', 'Reação antes de uma jogada de ataque contra criatura que você vê: o eco se teletransporta para até 1,5 m do alvo e o ataque passa a mirar o eco. 1 uso por descanso curto.']],
      15: [['Recuperar Potencial', 'Quando o eco é destruído por dano, você ganha 2d6 + mod. CON PV temporários, se não tiver nenhum. Usos: mod. CON por descanso longo.']],
      18: [['Legião de Um', 'Pode manter dois ecos ao mesmo tempo com uma única ação bônus. Ao rolar iniciativa sem usos de Desencadear Encarnação, recupera 1 uso.']]
    },
    resources: [{ n: 'Desencadear Encarnação', max: 'con', rest: 'longo' },
                { n: 'Sombra Mártir', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Recuperar Potencial', max: 'con', rest: 'longo', lvl: 15 }] },

  { id: 'dragao_purpura', name: 'Cavaleiro do Dragão Púrpura', en: 'Purple Dragon Knight (Banneret)', src: 'SCAG',
    desc: 'Líder inspirador cujos feitos em combate revigoram e impulsionam os aliados.',
    skills: { n: 0, from: [], fixed: ['persuasao'], lvl: 7 },
    features: {
      3: [['Grito de Guerra', 'Ao usar Retomar o Fôlego, até 3 aliados a até 18 m que o vejam ou ouçam recuperam PV iguais ao seu nível de guerreiro.']],
      7: [['Emissário Real', 'Proficiência em Persuasão (se já tiver, escolha Adestrar Animais, Intuição, Intimidação ou Atuação). Seu bônus de proficiência é dobrado em testes de Persuasão.']],
      10: [['Surto Inspirador', 'Ao usar Surto de Ação, um aliado a até 18 m que o veja ou ouça pode usar a reação para fazer um ataque com arma. No 18º nível, dois aliados.']],
      15: [['Baluarte', 'Ao usar Indomável para repetir uma resistência de INT, SAB ou CAR, um aliado a até 18 m que falhou contra o mesmo efeito também pode repetir a resistência dele.']],
      18: [['Surto Inspirador Aprimorado', 'Surto Inspirador passa a afetar dois aliados a até 18 m em vez de um.']]
    } }
];

// =====================================================================================================================
// MONGE — tradição no 3º nível; características nos níveis 3, 6, 11 e 17
// =====================================================================================================================
SUBCLASSES.monge = [
  { id: 'mao_aberta', name: 'Caminho da Mão Aberta', en: 'Way of the Open Hand', src: 'SRD',
    desc: 'Mestre das artes marciais desarmadas, capaz de derrubar, empurrar e curar a si mesmo com ki.',
    features: {
      3: [['Técnica da Mão Aberta', 'Ao acertar um ataque da Rajada de Golpes, impõe um efeito: resistência de DES ou cai; resistência de FOR ou é empurrado até 4,5 m; ou o alvo não usa reações até o fim do seu próximo turno.']],
      6: [['Integridade Corporal', 'Ação: recupera PV iguais a 3 × nível de monge. 1 uso por descanso longo.']],
      11: [['Tranquilidade', 'Ao fim de um descanso longo, fica sob efeito de Santuário (CD 8 + prof + SAB) até o início do próximo descanso longo; termina mais cedo como a magia.']],
      17: [['Palma Vibrante', '3 ki ao acertar golpe desarmado: vibrações duram dias = nível de monge. Ação para encerrá-las: resistência de CON ou cai a 0 PV; se passar, sofre 10d10 necrótico. Uma criatura por vez.']]
    },
    resources: [{ n: 'Integridade Corporal', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'sombra', name: 'Caminho da Sombra', en: 'Way of Shadow', src: 'PHB',
    desc: 'Monge furtivo que manipula sombras, se teletransporta entre elas e desaparece na escuridão.',
    spells: { 3: ['Minor Illusion', 'Darkness', 'Darkvision', 'Pass without Trace', 'Silence'] },
    features: {
      3: [['Artes das Sombras', 'Gasta 2 ki para conjurar Escuridão, Visão no Escuro, Passos sem Rastro ou Silêncio, sem componentes materiais. Aprende o truque Ilusão Menor.']],
      6: [['Passo das Sombras', 'Em penumbra ou escuridão, ação bônus: teletransporta-se até 18 m para outro espaço em penumbra ou escuridão que veja; vantagem no primeiro ataque corpo a corpo antes do fim do turno.']],
      11: [['Manto das Sombras', 'Em penumbra ou escuridão, ação: fica invisível até atacar, conjurar uma magia ou entrar em área de luz plena.']],
      17: [['Oportunista', 'Reação: quando uma criatura a 1,5 m de você é atingida por um ataque de outra criatura, você faz um ataque corpo a corpo contra ela.']]
    } },

  { id: 'quatro_elementos', name: 'Caminho dos Quatro Elementos', en: 'Way of the Four Elements', src: 'PHB',
    desc: 'Monge que canaliza ki para dobrar ar, água, fogo e terra em disciplinas elementais.',
    features: {
      3: [['Discípulo dos Elementos', 'Aprende Sintonia Elemental e 1 disciplina (mais uma no 6º, 11º e 17º; pode trocar uma ao aprender outra). Magias de disciplina custam ki e dispensam componentes materiais.'],
          ['Sintonia Elemental', 'Ação, alcance 9 m: efeito sensorial elemental inofensivo; acende ou apaga chama pequena; esfria ou aquece até 0,5 kg de matéria; ou molda terra, fogo, água ou névoa num cubo de 30 cm por 1 min.'],
          ['Conjurar Magias Elementais', 'A partir do 5º nível, pode gastar ki extra para conjurar a magia em nível superior (+1 nível por ki), respeitando o máximo de ki por magia: 3 (5º), 4 (9º), 5 (13º) e 6 (17º).']],
      6: [['Disciplina Elemental Adicional (6º)', 'Aprende mais uma disciplina (2 no total); as disciplinas com requisito de 6º nível ficam disponíveis.']],
      11: [['Disciplina Elemental Adicional (11º)', 'Aprende mais uma disciplina (3 no total); as disciplinas com requisito de 11º nível ficam disponíveis.']],
      17: [['Disciplina Elemental Adicional (17º)', 'Aprende mais uma disciplina (4 no total); as disciplinas com requisito de 17º nível ficam disponíveis.']]
    },
    extras: [{ label: 'Ki máx. por magia', v: ['—', '—', '—', '—', '3', '3', '3', '3', '4', '4', '4', '4', '5', '5', '5', '5', '6', '6', '6', '6'] }],
    choices: [
      { id: 'disciplinas_elementais', name: 'Disciplinas Elementais', lvl: 3,
        counts: [0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
        options: [
          { n: 'Chicote de Água', d: 'Ação, 2 ki: criatura a até 9 m faz resistência de DES; 3d10 contundente (+1d10 por ki extra) e fica caída ou é puxada até 7,5 m para perto. Se passar, metade do dano e nada mais.' },
          { n: 'Golpe das Cinzas Varredoras', d: '2 ki: conjura Mãos Flamejantes (Burning Hands).' },
          { n: 'Investida dos Espíritos do Vendaval', d: '2 ki: conjura Lufada de Vento (Gust of Wind).' },
          { n: 'Moldar o Rio Corrente', d: 'Ação, 1 ki: molda água ou gelo numa área de até 9 m de lado a até 36 m: congela ou descongela, ergue, abaixa ou dá forma ao gelo. Não serve para ferir nem prender criaturas.' },
          { n: 'Presas da Serpente de Fogo', d: '1 ki ao usar a ação de Ataque: golpes desarmados ganham +3 m de alcance neste turno e causam dano de fogo; ao acertar, pode gastar +1 ki para +1d10 de fogo.' },
          { n: 'Punho do Ar Ininterrupto', d: 'Ação, 2 ki: criatura a até 9 m faz resistência de FOR; 3d10 contundente (+1d10 por ki extra), empurrada até 6 m e caída. Se passar, metade do dano e nada mais.' },
          { n: 'Punho dos Quatro Trovões', d: '2 ki: conjura Onda Trovejante (Thunderwave).' },
          { n: 'Aperto do Vento Norte', d: '3 ki: conjura Imobilizar Pessoa (Hold Person).', minLvl: 6 },
          { n: 'Gongo do Cume', d: '3 ki: conjura Despedaçar (Shatter).', minLvl: 6 },
          { n: 'Cavalgar o Vento', d: '4 ki: conjura Voo (Fly) em si mesmo.', minLvl: 11 },
          { n: 'Chamas da Fênix', d: '4 ki: conjura Bola de Fogo (Fireball).', minLvl: 11 },
          { n: 'Postura da Névoa', d: '4 ki: conjura Forma Gasosa (Gaseous Form) em si mesmo.', minLvl: 11 },
          { n: 'Defesa da Montanha Eterna', d: '5 ki: conjura Pele de Pedra (Stoneskin) em si mesmo.', minLvl: 17 },
          { n: 'Onda de Terra Rolante', d: '6 ki: conjura Muralha de Pedra (Wall of Stone).', minLvl: 17 },
          { n: 'Rio de Chama Faminta', d: '5 ki: conjura Muralha de Fogo (Wall of Fire).', minLvl: 17 },
          { n: 'Sopro do Inverno', d: '6 ki: conjura Cone de Frio (Cone of Cold).', minLvl: 17 }
        ] }
    ] },

  { id: 'mestre_bebado', name: 'Caminho do Mestre Bêbado', en: 'Way of the Drunken Master', src: 'XGtE',
    desc: 'Monge de movimentos cambaleantes e imprevisíveis que confundem e frustram os inimigos.',
    skills: { n: 0, from: [], fixed: ['atuacao'], lvl: 3 },
    features: {
      3: [['Proficiências Bônus', 'Proficiência em Atuação e com suprimentos de cervejeiro (se ainda não tiver).'],
          ['Técnica do Bêbado', 'Ao usar Rajada de Golpes, ganha o benefício da ação Desengajar e +3 m de deslocamento de caminhada até o fim do turno.']],
      6: [['Balanço Embriagado: Levantar num Salto', 'Estando caído, levantar-se custa apenas 1,5 m de movimento em vez de metade do deslocamento.'],
          ['Balanço Embriagado: Redirecionar Ataque', 'Reação, 1 ki: quando uma criatura erra um ataque corpo a corpo contra você, o ataque acerta outra criatura à sua escolha a 1,5 m de você (exceto o atacante).']],
      11: [['Sorte de Bêbado', 'Ao fazer um teste de habilidade, jogada de ataque ou resistência com desvantagem, pode gastar 2 ki para cancelar a desvantagem nessa jogada.']],
      17: [['Frenesi Embriagado', 'Ao usar Rajada de Golpes, pode fazer até 3 ataques adicionais (5 no total), desde que cada ataque da Rajada tenha como alvo uma criatura diferente.']]
    } },

  { id: 'kensei', name: 'Caminho do Kensei', en: 'Way of the Kensei', src: 'XGtE',
    desc: 'Monge que trata certas armas como extensão do corpo e da própria arte marcial.',
    features: {
      3: [['Armas de Kensei', 'Escolha 2 armas (uma corpo a corpo e uma à distância), simples ou marciais, sem as propriedades pesada e especial (arco longo é permitido). Ganha proficiência e elas viram armas de monge.'],
          ['Aparar Ágil', 'Se fizer um golpe desarmado na ação de Ataque enquanto empunha uma arma de kensei corpo a corpo, ganha +2 na CA até o início do seu próximo turno.'],
          ['Tiro do Kensei', 'Ação bônus: seus ataques à distância com arma de kensei causam +1d4 de dano até o fim do turno.'],
          ['Caminho do Pincel', 'Proficiência com suprimentos de calígrafo ou de pintor, à sua escolha.']],
      6: [['Armas de Kensei Mágicas', 'Seus ataques com armas de kensei contam como mágicos para superar resistências e imunidades. Escolhe mais uma arma de kensei (3 no total).'],
          ['Golpe Hábil', 'Uma vez por turno, ao acertar com uma arma de kensei, pode gastar 1 ki para causar dano extra igual ao seu dado de Artes Marciais.']],
      11: [['Afiar a Lâmina', 'Ação bônus, 1 a 3 ki: uma arma de kensei ganha bônus de ataque e dano igual ao ki gasto por 1 min (não afeta arma que já tenha bônus mágico). Escolhe mais uma arma de kensei (4).']],
      17: [['Precisão Infalível', 'Uma vez por turno, se errar um ataque com arma de monge no seu turno, pode rolar o ataque de novo. Escolhe mais uma arma de kensei (5 no total).']]
    },
    extras: [{ label: 'Armas de Kensei', v: ['—', '—', '2', '2', '2', '3', '3', '3', '3', '3', '4', '4', '4', '4', '4', '4', '5', '5', '5', '5'] }] },

  { id: 'alma_solar', name: 'Caminho da Alma Solar', en: 'Way of the Sun Soul', src: 'XGtE',
    desc: 'Monge que canaliza a energia vital em raios e explosões de luz radiante.',
    spells: { 6: ['Burning Hands'] },
    features: {
      3: [['Raio Solar Radiante', 'Ataque mágico à distância (9 m, usa DES e proficiência): dano radiante igual ao dado de Artes Marciais + DES. Substitui ataques da ação de Ataque; depois dela, 1 ki dá 2 raios como ação bônus.']],
      6: [['Golpe do Arco Ardente', 'Logo após a ação de Ataque, gasta 2 ki para conjurar Mãos Flamejantes como ação bônus. Cada ki extra sobe 1 nível da magia; o total de ki não passa de metade do nível de monge.']],
      11: [['Explosão Solar Ardente', 'Ação: esfera de 6 m de raio num ponto a até 45 m. Resistência de CON ou 2d6 radiante (nada se passar). Pode gastar até 3 ki para +2d6 por ki.']],
      17: [['Escudo Solar', 'Ação bônus: emite luz plena por 9 m e penumbra por mais 9 m. Quando uma criatura o acerta corpo a corpo com a luz ativa, reação para causar 5 + mod. SAB de dano radiante nela.']]
    },
    extras: [{ label: 'Raio Solar', v: ['—', '—', '1d4', '1d4', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d10', '1d10', '1d10', '1d10'] }] },

  { id: 'misericordia', name: 'Caminho da Misericórdia', en: 'Way of Mercy', src: 'TCoE',
    desc: 'Monge mascarado que manipula a força vital para curar aliados e trazer um fim rápido aos inimigos.',
    skills: { n: 0, from: [], fixed: ['intuicao', 'medicina'], lvl: 3 },
    features: {
      3: [['Implementos da Misericórdia', 'Proficiência em Intuição e Medicina e com kit de herbalismo. Recebe uma máscara característica da tradição.'],
          ['Mão da Cura', 'Ação, 1 ki: toque cura dado de Artes Marciais + mod. SAB PV. Na Rajada de Golpes, pode trocar um dos golpes por esta cura sem gastar ki por ela.'],
          ['Mão da Injúria', 'Uma vez por turno, ao acertar um golpe desarmado, gasta 1 ki para causar dano necrótico extra igual ao dado de Artes Marciais + mod. SAB.']],
      6: [['Toque do Médico', 'Mão da Cura também encerra uma doença ou uma condição: cego, surdo, paralisado, envenenado ou atordoado. Mão da Injúria também deixa o alvo envenenado até o fim do seu próximo turno.']],
      11: [['Rajada de Cura e Injúria', 'Na Rajada de Golpes, pode trocar cada golpe por uma Mão da Cura sem gastar ki por ela, e usar Mão da Injúria em um dos golpes sem gastar ki (ainda 1×/turno).']],
      17: [['Mão da Misericórdia Suprema', 'Ação, 5 ki: toca criatura morta há até 24 horas; ela volta à vida com 4d10 + mod. SAB PV e sem as condições cego, surdo, paralisado, envenenado e atordoado. 1 uso por descanso longo.']]
    },
    resources: [{ n: 'Mão da Misericórdia Suprema', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'eu_astral', name: 'Caminho do Eu Astral', en: 'Way of the Astral Self', src: 'TCoE',
    desc: 'Monge que manifesta a forma astral da própria alma: braços, semblante e corpo espectrais.',
    features: {
      3: [['Braços do Eu Astral', 'Ação bônus, 1 ki, 10 min: braços espectrais. Ao invocar, criaturas à escolha a até 3 m fazem resistência de DES ou sofrem dano de energia igual a 2 rolagens do dado de Artes Marciais.'],
          ['Braços do Eu Astral: Benefícios', 'Usa SAB em testes e resistências de Força. Golpes desarmados com os braços têm +1,5 m de alcance, podem usar SAB no ataque e no dano e causam dano de energia.']],
      6: [['Semblante do Eu Astral', 'Ação bônus, 1 ki, 10 min: enxerga em escuridão normal e mágica até 36 m; vantagem em Intuição e Intimidação; pode falar só para uma criatura a até 18 m ou ser ouvido a até 180 m.']],
      11: [['Corpo do Eu Astral', 'Com braços e semblante ativos: reação ao sofrer dano ácido, de frio, fogo, energia, elétrico ou trovejante para reduzi-lo em 1d10 + mod. SAB; 1×/turno, +1 dado de Artes Marciais com os braços.']],
      17: [['Eu Astral Desperto', 'Ação bônus, 5 ki, 10 min: invoca braços, semblante e corpo de uma vez. +2 na CA e, ao usar Ataque Extra, pode atacar 3 vezes se todos os ataques forem com os braços astrais.']]
    } },

  { id: 'longa_morte', name: 'Caminho da Longa Morte', en: 'Way of the Long Death', src: 'SCAG',
    desc: 'Monge obcecado pelo estudo da morte, que tira força do fim dos outros para adiar o próprio.',
    features: {
      3: [['Toque da Morte', 'Ao reduzir a 0 PV uma criatura a até 1,5 m de você, ganha PV temporários iguais a mod. SAB + nível de monge (mínimo 1).']],
      6: [['Hora da Colheita', 'Ação: cada criatura a até 9 m que possa vê-lo faz resistência de SAB ou fica amedrontada por você até o fim do seu próximo turno.']],
      11: [['Maestria da Morte', 'Ao cair a 0 PV, pode gastar 1 ki (sem ação) para ficar com 1 PV em vez disso.']],
      17: [['Toque da Longa Morte', 'Ação: toca uma criatura a 1,5 m e gasta de 1 a 10 ki. Resistência de CON: 2d10 necrótico por ki gasto, ou metade se passar.']]
    } },

  { id: 'dragao_ascendente', name: 'Caminho do Dragão Ascendente', en: 'Way of the Ascendant Dragon', src: 'FToD',
    desc: 'Monge que emula o poder dos dragões com sopro elemental, asas de ki e uma aura dracônica.',
    features: {
      3: [['Discípulo Dracônico', 'Reação para repetir um teste falho de Intimidação ou Persuasão (após um sucesso assim, só de novo após descanso longo). Golpes desarmados podem causar dano ácido, frio, fogo, elétrico ou veneno.'],
          ['Língua dos Dragões', 'Aprende a falar, ler e escrever Dracônico ou outro idioma à sua escolha.'],
          ['Sopro do Dragão', 'Troca um ataque da ação de Ataque por cone de 6 m ou linha de 9 m × 1,5 m: resistência de DES, 2 dados de Artes Marciais (3 no 11º) do tipo escolhido, metade se passar. Usos: prof/desc. longo, ou 2 ki.']],
      6: [['Asas Desdobradas', 'Ao usar Passo do Vento, ganha deslocamento de voo igual ao de caminhada até o fim do turno. Usos: proficiência por descanso longo.']],
      11: [['Aspecto da Serpe', 'Ação bônus: aura de 3 m por 1 min. Presença Aterradora (ao criar e como ação bônus: uma criatura na aura faz resistência de SAB ou fica amedrontada por 1 min) ou Resistência a um tipo elemental.'],
           ['Aspecto da Serpe: Detalhes', 'Resistência vale para você e aliados na aura (ácido, frio, fogo, elétrico ou veneno). O amedrontado repete o teste ao fim de cada turno. 1 uso por descanso longo, ou gaste 3 ki para usar de novo.']],
      17: [['Aspecto Ascendente', 'Percepção às cegas 3 m. Sopro Ampliado: +1 ki para cone de 18 m ou linha de 27 m com 4 dados de dano. Ao ativar o Aspecto da Serpe, criaturas à escolha na aura: resistência de DES ou 3d10 elemental.']]
    },
    resources: [{ n: 'Sopro do Dragão', max: 'pb', rest: 'longo' },
                { n: 'Asas Desdobradas', max: [0, 0, 0, 0, 0, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6], rest: 'longo' },
                { n: 'Aspecto da Serpe', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] }
];

// =====================================================================================================================
// PALADINO — juramento no 3º nível; características nos níveis 3, 7, 15 e 20; magias de juramento em 3, 5, 9, 13 e 17
// =====================================================================================================================
SUBCLASSES.paladino = [
  { id: 'devocao', name: 'Juramento de Devoção', en: 'Oath of Devotion', src: 'SRD',
    desc: 'O cavaleiro ideal: honestidade, coragem, compaixão e honra a serviço da justiça.',
    spells: { 3: ['Protection from Evil and Good', 'Sanctuary'], 5: ['Lesser Restoration', 'Zone of Truth'], 9: ['Beacon of Hope', 'Dispel Magic'],
              13: ['Freedom of Movement', 'Guardian of Faith'], 17: ['Commune', 'Flame Strike'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Arma Sagrada', 'Ação, 1 min: soma mod. CAR (mínimo +1) às jogadas de ataque com uma arma, que emite luz plena por 6 m (penumbra por mais 6 m) e conta como mágica.'],
          ['Canalizar Divindade: Expulsar o Profano', 'Ação: cada corruptor e morto-vivo a até 9 m que o veja ou ouça faz resistência de SAB ou fica expulso por 1 min ou até sofrer dano.']],
      7: [['Aura de Devoção', 'Você e aliados a até 3 m não podem ser enfeitiçados enquanto você estiver consciente. No 18º nível, o alcance aumenta para 9 m.']],
      15: [['Pureza de Espírito', 'Está sempre sob o efeito de Proteção contra o Bem e o Mal.']],
      20: [['Auréola Sagrada', 'Ação, 1 min: luz plena 9 m (penumbra +9 m); inimigos que começam o turno na luz plena sofrem 10 radiante. Vantagem em resistências contra magias de corruptores e mortos-vivos. 1×/descanso longo.']]
    },
    resources: [{ n: 'Auréola Sagrada', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'ancioes', name: 'Juramento dos Anciões', en: 'Oath of the Ancients', src: 'PHB',
    desc: 'Cavaleiro verde que protege a luz, a vida e a beleza do mundo natural contra as trevas.',
    spells: { 3: ['Ensnaring Strike', 'Speak with Animals'], 5: ['Moonbeam', 'Misty Step'], 9: ['Plant Growth', 'Protection from Energy'],
              13: ['Ice Storm', 'Stoneskin'], 17: ['Commune with Nature', 'Tree Stride'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Fúria da Natureza', 'Ação: vinhas espectrais agarram uma criatura a até 3 m; resistência de FOR ou DES (à escolha dela) ou fica impedida. Ela repete a resistência ao fim de cada turno dela.'],
          ['Canalizar Divindade: Expulsar os Infiéis', 'Ação: cada fada e corruptor a até 9 m que o ouça faz resistência de SAB ou fica expulso por 1 min ou até sofrer dano; a forma verdadeira é revelada enquanto estiver expulso.']],
      7: [['Aura de Proteção Arcana', 'Você e aliados a até 3 m têm resistência a dano causado por magias. No 18º nível, o alcance aumenta para 9 m.']],
      15: [['Sentinela Imortal', 'Ao cair a 0 PV sem morrer de imediato, pode ficar com 1 PV em vez disso (1×/descanso longo). Não sofre os efeitos da velhice nem pode ser envelhecido magicamente.']],
      20: [['Campeão Ancião', 'Ação, 1 min: recupera 10 PV no início de cada turno; conjura magias de paladino de 1 ação como ação bônus; inimigos a até 3 m têm desvantagem contra suas magias e Canalizar Divindade. 1×/desc. longo.']]
    },
    resources: [{ n: 'Sentinela Imortal', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Campeão Ancião', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'vinganca', name: 'Juramento de Vingança', en: 'Oath of Vengeance', src: 'PHB',
    desc: 'Vingador implacável que caça quem cometeu males graves, custe o que custar.',
    spells: { 3: ['Bane', 'Hunter\'s Mark'], 5: ['Hold Person', 'Misty Step'], 9: ['Haste', 'Protection from Energy'],
              13: ['Banishment', 'Dimension Door'], 17: ['Hold Monster', 'Scrying'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Abjurar Inimigo', 'Ação: criatura a até 18 m faz resistência de SAB (corruptores e mortos-vivos com desvantagem) ou fica amedrontada e com deslocamento 0 por 1 min ou até sofrer dano. Se passar, deslocamento pela metade.'],
          ['Canalizar Divindade: Voto de Inimizade', 'Ação bônus: escolhe uma criatura a até 3 m; você tem vantagem nas jogadas de ataque contra ela por 1 min ou até ela cair a 0 PV ou ficar inconsciente.']],
      7: [['Vingador Implacável', 'Ao acertar um ataque de oportunidade, pode se mover até metade do deslocamento logo em seguida, como parte da mesma reação, sem provocar ataques de oportunidade.']],
      15: [['Alma da Vingança', 'Quando a criatura sob seu Voto de Inimizade faz um ataque, você pode usar a reação para fazer um ataque corpo a corpo com arma contra ela, se estiver ao alcance.']],
      20: [['Anjo Vingador', 'Ação, 1 hora: asas (voo 18 m) e aura de 9 m; o inimigo que entra ou começa o turno nela pela 1ª vez faz resistência de SAB ou fica amedrontado 1 min (ataques contra ele têm vantagem). 1×/desc. longo.']]
    },
    resources: [{ n: 'Anjo Vingador', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'conquista', name: 'Juramento de Conquista', en: 'Oath of Conquest', src: 'XGtE',
    desc: 'Conquistador que impõe a ordem pela força e esmaga a vontade dos inimigos com o medo.',
    spells: { 3: ['Armor of Agathys', 'Command'], 5: ['Hold Person', 'Spiritual Weapon'], 9: ['Bestow Curse', 'Fear'],
              13: ['Dominate Beast', 'Stoneskin'], 17: ['Cloudkill', 'Dominate Person'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Presença Conquistadora', 'Ação: cada criatura à sua escolha a até 9 m faz resistência de SAB ou fica amedrontada por 1 min; repete a resistência ao fim de cada turno dela.'],
          ['Canalizar Divindade: Golpe Guiado', 'Ao fazer uma jogada de ataque, ganha +10 nela. Decide depois de ver o dado, mas antes de saber se acertou.']],
      7: [['Aura de Conquista', 'Criatura amedrontada por você tem deslocamento 0 a até 3 m de você e sofre dano psíquico igual a metade do seu nível de paladino ao começar o turno ali. No 18º nível, 9 m.']],
      15: [['Repreensão Desdenhosa', 'Quem o acerta com um ataque sofre dano psíquico igual ao seu mod. CAR (mínimo 1), desde que você não esteja incapacitado.']],
      20: [['Conquistador Invencível', 'Ação, 1 min: resistência a todo dano; um ataque adicional na ação de Ataque; seus ataques corpo a corpo com arma são críticos com 19 ou 20. 1 uso por descanso longo.']]
    },
    resources: [{ n: 'Conquistador Invencível', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'redencao', name: 'Juramento de Redenção', en: 'Oath of Redemption', src: 'XGtE',
    desc: 'Pacificador que usa a violência só como último recurso e acredita que qualquer um pode se redimir.',
    spells: { 3: ['Sanctuary', 'Sleep'], 5: ['Calm Emotions', 'Hold Person'], 9: ['Counterspell', 'Hypnotic Pattern'],
              13: ['Otiluke\'s Resilient Sphere', 'Stoneskin'], 17: ['Hold Monster', 'Wall of Force'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Emissário da Paz', 'Ação bônus: +5 nos testes de Persuasão pelos próximos 10 minutos.'],
          ['Canalizar Divindade: Repreender o Violento', 'Reação logo após um atacante a até 9 m causar dano com um ataque a outra criatura: ele faz resistência de SAB e sofre dano radiante igual ao dano que causou, ou metade se passar.']],
      7: [['Aura do Guardião', 'Reação: quando uma criatura a até 3 m sofre dano, você sofre esse dano no lugar dela (sem outros efeitos); ele não pode ser reduzido nem evitado. No 18º nível, 9 m.']],
      15: [['Espírito Protetor', 'Ao terminar seu turno em combate com menos da metade dos PV e sem estar incapacitado, recupera 1d6 + metade do nível de paladino PV.']],
      20: [['Emissário da Redenção', 'Resistência a todo dano causado por outras criaturas, e quem o fere sofre dano radiante igual a metade do dano causado. Deixa de valer contra quem você atacar ou ferir, até um descanso longo.']]
    } },

  { id: 'gloria', name: 'Juramento de Glória', en: 'Oath of Glory', src: 'TCoE',
    desc: 'Herói atlético destinado a feitos lendários, que inspira os companheiros a alcançar a grandeza.',
    spells: { 3: ['Guiding Bolt', 'Heroism'], 5: ['Enhance Ability', 'Magic Weapon'], 9: ['Haste', 'Protection from Energy'],
              13: ['Compulsion', 'Freedom of Movement'], 17: ['Commune', 'Flame Strike'] },
    speedBonus: 3, speedBonusLvl: 7,
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Atleta Inigualável', 'Ação bônus, 10 min: vantagem em testes de Atletismo e Acrobacia; carrega, empurra, arrasta e levanta o dobro do peso; saltos em distância e em altura aumentam 3 m.'],
          ['Canalizar Divindade: Golpe Inspirador', 'Logo após causar dano com Destruição Divina, ação bônus: distribui 2d8 + nível de paladino PV temporários entre criaturas à escolha a até 9 m (pode incluir você).']],
      7: [['Aura de Celeridade', 'Seu deslocamento de caminhada aumenta 3 m, e aliados que começam o turno a até 1,5 m de você ganham +3 m de deslocamento até o fim desse turno. No 18º nível, o alcance vira 3 m.']],
      15: [['Defesa Gloriosa', 'Reação quando você ou criatura a até 3 m é atingido: soma mod. CAR à CA contra o ataque; se ele errar, você pode atacar o atacante com arma. Usos: mod. CAR por descanso longo.']],
      20: [['Lenda Viva', 'Ação bônus, 1 min: vantagem em testes de Carisma; 1×/turno um ataque com arma que errou acerta; reação para repetir uma resistência falha. 1×/descanso longo ou gastando espaço de 5º nível.']]
    },
    resources: [{ n: 'Defesa Gloriosa', max: 'car', rest: 'longo', lvl: 15 },
                { n: 'Lenda Viva', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'vigilantes', name: 'Juramento dos Vigilantes', en: 'Oath of the Watchers', src: 'TCoE',
    desc: 'Sentinela que protege o mundo mortal das ameaças vindas de outros planos de existência.',
    spells: { 3: ['Alarm', 'Detect Magic'], 5: ['Moonbeam', 'See Invisibility'], 9: ['Counterspell', 'Nondetection'],
              13: ['Aura of Purity', 'Banishment'], 17: ['Hold Monster', 'Scrying'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Vontade do Vigilante', 'Ação: você e até mod. CAR criaturas à escolha a até 9 m têm vantagem em resistências de INT, SAB e CAR por 1 minuto.'],
          ['Canalizar Divindade: Abjurar os Extraplanares', 'Ação: cada aberração, celestial, elemental, fada e corruptor a até 9 m que o ouça faz resistência de SAB ou fica expulso por 1 min ou até sofrer dano.']],
      7: [['Aura do Sentinela', 'Você e criaturas à sua escolha a até 3 m somam o seu bônus de proficiência à iniciativa, desde que você não esteja incapacitado. No 18º nível, 9 m.']],
      15: [['Repreensão Vigilante', 'Reação quando você ou criatura visível a até 9 m passa numa resistência de INT, SAB ou CAR: causa 2d8 + mod. CAR de dano de energia em quem forçou a resistência.']],
      20: [['Baluarte Mortal', 'Ação bônus, 1 min: visão verdadeira 36 m; vantagem em ataques contra extraplanares; ao acertar, resistência de CAR ou a criatura é banida ao plano natal. 1×/desc. longo ou espaço de 5º nível.']]
    },
    resources: [{ n: 'Baluarte Mortal', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'coroa', name: 'Juramento da Coroa', en: 'Oath of the Crown', src: 'SCAG',
    desc: 'Paladino jurado à lei, à civilização e ao soberano, que chama para si os golpes destinados aos aliados.',
    spells: { 3: ['Command', 'Compelled Duel'], 5: ['Warding Bond', 'Zone of Truth'], 9: ['Aura of Vitality', 'Spirit Guardians'],
              13: ['Banishment', 'Guardian of Faith'], 17: ['Circle of Power', 'Geas'] },
    features: {
      3: [['Magias de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Desafio do Campeão', 'Ação bônus: cada criatura à escolha a até 9 m faz resistência de SAB ou não pode se afastar voluntariamente mais de 9 m de você. Termina se você ficar incapacitado ou ela ficar a mais de 9 m.'],
          ['Canalizar Divindade: Virar a Maré', 'Ação bônus: cada criatura à escolha a até 9 m que o ouça e tenha no máximo metade dos PV recupera 1d6 + mod. CAR PV (mínimo 1).']],
      7: [['Lealdade Divina', 'Reação quando uma criatura a até 1,5 m sofre dano: você sofre esse dano no lugar dela; ele não pode ser reduzido nem evitado.']],
      15: [['Santo Inabalável', 'Vantagem em resistências para não ficar paralisado ou atordoado.']],
      20: [['Campeão Exaltado', 'Ação, 1 hora: resistência a dano contundente, perfurante e cortante não mágico; você e aliados a até 9 m têm vantagem em resistências de SAB, e esses aliados, em testes contra a morte. 1×/desc. longo.']]
    },
    resources: [{ n: 'Campeão Exaltado', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] },

  { id: 'quebrador_juramento', name: 'Quebrador de Juramento', en: 'Oathbreaker', src: 'DMG',
    desc: 'Paladino que rompeu seus votos sagrados para servir a uma ambição sombria ou a um poder maligno.',
    spells: { 3: ['Hellish Rebuke', 'Inflict Wounds'], 5: ['Crown of Madness', 'Darkness'], 9: ['Animate Dead', 'Bestow Curse'],
              13: ['Blight', 'Confusion'], 17: ['Contagion', 'Dominate Person'] },
    features: {
      3: [['Magias de Quebrador de Juramento', 'Ganha magias sempre preparadas nos níveis 3, 5, 9, 13 e 17; elas não contam no limite de magias preparadas.'],
          ['Canalizar Divindade: Controlar Mortos-Vivos', 'Ação: um morto-vivo a até 9 m faz resistência de SAB ou obedece a você por 24 horas (ou até você usar esta opção de novo). Não afeta ND igual ou maior que seu nível de paladino.'],
          ['Canalizar Divindade: Aspecto Aterrador', 'Ação: cada criatura à escolha a até 9 m que o veja faz resistência de SAB ou fica amedrontada por 1 min; pode repetir a resistência ao terminar o turno a mais de 9 m de você.']],
      7: [['Aura de Ódio', 'Você e os corruptores e mortos-vivos a até 3 m somam o seu mod. CAR (mínimo +1) ao dano de ataques corpo a corpo com arma. No 18º nível, o alcance aumenta para 9 m.']],
      15: [['Resistência Sobrenatural', 'Resistência a dano contundente, perfurante e cortante de armas não mágicas.']],
      20: [['Senhor do Terror', 'Ação, 1 min: aura de 9 m reduz luz plena a penumbra; inimigo amedrontado que começa o turno nela sofre 4d10 psíquico; ataques baseados em visão contra você e aliados escolhidos têm desvantagem.'],
           ['Senhor do Terror: Ataque Sombrio', 'Enquanto a aura durar, ação bônus: ataque mágico corpo a corpo com as sombras contra uma criatura nela; 3d10 + mod. CAR necrótico. A aura tem 1 uso por descanso longo.']]
    },
    resources: [{ n: 'Senhor do Terror', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], rest: 'longo' }] }
];

// =====================================================================================================================
// PATRULHEIRO — arquétipo no 3º nível; características nos níveis 3, 7, 11 e 15; magias extras em 3, 5, 9, 13 e 17
// =====================================================================================================================
SUBCLASSES.patrulheiro = [
  { id: 'cacador', name: 'Caçador', en: 'Hunter', src: 'SRD',
    desc: 'Patrulheiro especializado em técnicas para abater as ameaças mais perigosas das terras selvagens.',
    features: {
      3: [['Presa do Caçador', 'Escolha uma opção: Matador de Colossos, Exterminador de Gigantes ou Destruidor de Hordas.']],
      7: [['Táticas Defensivas', 'Escolha uma opção: Fuga da Horda, Defesa contra Ataques Múltiplos ou Vontade de Aço.']],
      11: [['Ataque Múltiplo', 'Escolha uma opção: Saraivada ou Ataque Giratório.']],
      15: [['Defesa Superior do Caçador', 'Escolha uma opção: Evasão, Resistir à Maré ou Esquiva Sobrenatural.']]
    },
    choices: [
      { id: 'presa_cacador', name: 'Presa do Caçador', lvl: 3,
        counts: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        options: [
          { n: 'Matador de Colossos', d: 'Uma vez por turno, ao acertar com arma uma criatura que esteja abaixo do máximo de PV, causa +1d8 de dano.' },
          { n: 'Exterminador de Gigantes', d: 'Reação: quando uma criatura Grande ou maior a até 1,5 m acerta ou erra um ataque contra você, você a ataca logo em seguida, se puder vê-la.' },
          { n: 'Destruidor de Hordas', d: 'Uma vez por turno, ao atacar com arma, faz outro ataque com a mesma arma contra uma criatura diferente que esteja a até 1,5 m do alvo original e ao alcance da arma.' }
        ] },
      { id: 'taticas_defensivas', name: 'Táticas Defensivas', lvl: 7,
        counts: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        options: [
          { n: 'Fuga da Horda', d: 'Ataques de oportunidade contra você são feitos com desvantagem.' },
          { n: 'Defesa contra Ataques Múltiplos', d: 'Quando uma criatura o acerta com um ataque, você ganha +4 na CA contra todos os ataques seguintes dela até o fim do turno.' },
          { n: 'Vontade de Aço', d: 'Vantagem em resistências contra ficar amedrontado.' }
        ] },
      { id: 'ataque_multiplo', name: 'Ataque Múltiplo', lvl: 11,
        counts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        options: [
          { n: 'Saraivada', d: 'Ação: faz um ataque à distância contra cada criatura a até 3 m de um ponto dentro do alcance da arma, com uma jogada de ataque e uma munição para cada alvo.' },
          { n: 'Ataque Giratório', d: 'Ação: faz um ataque corpo a corpo contra cada criatura a até 1,5 m de você, com uma jogada de ataque separada para cada alvo.' }
        ] },
      { id: 'defesa_superior', name: 'Defesa Superior do Caçador', lvl: 15,
        counts: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
        options: [
          { n: 'Evasão', d: 'Em efeitos com resistência de DES para metade do dano: não sofre dano se passar e sofre só metade se falhar.' },
          { n: 'Resistir à Maré', d: 'Reação: quando uma criatura hostil erra um ataque corpo a corpo contra você, obriga-a a repetir o mesmo ataque contra outra criatura (não ela mesma) à sua escolha.' },
          { n: 'Esquiva Sobrenatural', d: 'Reação: quando um atacante que você vê o acerta com um ataque, reduz o dano desse ataque à metade.' }
        ] }
    ] },

  { id: 'mestre_feras', name: 'Mestre das Feras', en: 'Beast Master', src: 'PHB',
    desc: 'Patrulheiro unido a um companheiro animal que luta e explora ao seu lado.',
    features: {
      3: [['Companheiro do Patrulheiro', 'Fera Média ou menor de ND 1/4 ou menos. Soma sua proficiência à CA, ataques, dano, resistências e perícias proficientes dela; PV máx. = o normal ou 4 × nível de patrulheiro (o maior).'],
          ['Companheiro: Comandos', 'Age na sua iniciativa. Ação para mandá-lo Atacar, Desengajar, Ajudar ou usar Disparada (sem comando, ele Esquiva); com Ataque Extra, você ainda faz um ataque. Se morrer: 8 horas e 50 po para novo vínculo.'],
          ['Companheiro Primal (opcional, TCoE)', 'Substitui o Companheiro: Fera da Terra, do Mar ou do Céu (CA 13 + prof, PV 5 + 5 × nível). Age no seu turno; ação bônus para comandar (senão Esquiva) ou troque um ataque seu pelo ataque dela.']],
      7: [['Treinamento Excepcional', 'Num turno em que a fera não ataca, ação bônus para mandá-la Desengajar, Ajudar ou usar Disparada. Os ataques da fera contam como mágicos para superar resistências e imunidades.']],
      11: [['Fúria Bestial', 'Quando você manda a fera usar a ação de Ataque, ela faz dois ataques (ou usa Ataques Múltiplos, se tiver).']],
      15: [['Compartilhar Magias', 'Ao conjurar uma magia que tenha você como alvo, pode fazer com que ela afete também o seu companheiro, se ele estiver a até 9 m.']]
    } },

  { id: 'andarilho_sombras', name: 'Andarilho das Sombras', en: 'Gloom Stalker', src: 'XGtE',
    desc: 'Emboscador que se sente em casa nos lugares mais escuros e ataca antes que o inimigo perceba.',
    spells: { 3: ['Disguise Self'], 5: ['Rope Trick'], 9: ['Fear'], 13: ['Greater Invisibility'], 17: ['Seeming'] },
    initBonus: 'sab',
    features: {
      3: [['Magia do Andarilho das Sombras', 'Aprende uma magia extra nos níveis 3, 5, 9, 13 e 17; elas não contam no número de magias conhecidas.'],
          ['Emboscador Temível', 'Soma mod. SAB à iniciativa. No 1º turno de cada combate: +3 m de deslocamento e, se usar a ação de Ataque, um ataque com arma adicional que causa +1d8 de dano se acertar.'],
          ['Visão Umbral', 'Visão no escuro 18 m (ou +9 m, se já tiver). Na escuridão, você fica invisível para criaturas que dependam de visão no escuro para vê-lo.']],
      7: [['Mente de Ferro', 'Proficiência em resistências de Sabedoria (ou de Inteligência ou Carisma, à escolha, se já a tiver).']],
      11: [['Rajada do Perseguidor', 'Uma vez por turno, ao errar um ataque com arma, pode fazer outro ataque com arma como parte da mesma ação.']],
      15: [['Esquiva Sombria', 'Reação: quando uma criatura faz uma jogada de ataque contra você sem ter vantagem, impõe desvantagem nela (antes de saber o resultado).']]
    } },

  { id: 'andarilho_horizonte', name: 'Andarilho do Horizonte', en: 'Horizon Walker', src: 'XGtE',
    desc: 'Guardião das fronteiras entre os planos que se teletransporta pelo campo de batalha.',
    spells: { 3: ['Protection from Evil and Good'], 5: ['Misty Step'], 9: ['Haste'], 13: ['Banishment'], 17: ['Teleportation Circle'] },
    features: {
      3: [['Magia do Andarilho do Horizonte', 'Aprende uma magia extra nos níveis 3, 5, 9, 13 e 17; elas não contam no número de magias conhecidas.'],
          ['Detectar Portal', 'Ação: sente a distância e a direção do portal planar mais próximo num raio de 1,5 km. 1 uso por descanso curto ou longo.'],
          ['Guerreiro Planar', 'Ação bônus: escolhe uma criatura a até 9 m; no próximo ataque com arma que acertá-la neste turno, todo o dano vira de energia e ela sofre +1d8 de energia (2d8 no 11º nível).']],
      7: [['Passo Etéreo', 'Ação bônus: conjura Forma Etérea (Etherealness) sem gastar espaço; a magia termina ao fim do turno atual. 1 uso por descanso curto ou longo.']],
      11: [['Golpe Distante', 'Na ação de Ataque, pode se teletransportar até 3 m antes de cada ataque. Se atacar pelo menos duas criaturas diferentes, faz um ataque adicional contra uma terceira.']],
      15: [['Defesa Espectral', 'Reação ao sofrer dano de um ataque: ganha resistência a todo o dano desse ataque neste turno.']]
    },
    resources: [{ n: 'Detectar Portal', max: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Passo Etéreo', max: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }],
    extras: [{ label: 'Guerreiro Planar', v: ['—', '—', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8'] }] },

  { id: 'matador_monstros', name: 'Matador de Monstros', en: 'Monster Slayer', src: 'XGtE',
    desc: 'Caçador de vampiros, dragões, corruptores e outras ameaças mágicas, treinado para anular seus poderes.',
    spells: { 3: ['Protection from Evil and Good'], 5: ['Zone of Truth'], 9: ['Magic Circle'], 13: ['Banishment'], 17: ['Hold Monster'] },
    features: {
      3: [['Magia do Matador de Monstros', 'Aprende uma magia extra nos níveis 3, 5, 9, 13 e 17; elas não contam no número de magias conhecidas.'],
          ['Sentido do Caçador', 'Ação: descobre as imunidades, resistências e vulnerabilidades a dano de uma criatura visível a até 18 m. Usos: mod. SAB por descanso longo.'],
          ['Presa do Matador', 'Ação bônus: designa uma criatura a até 18 m; a 1ª vez em cada turno que acertá-la com arma, causa +1d6 de dano. Dura até um descanso curto ou longo ou até designar outra.']],
      7: [['Defesa Sobrenatural', 'Soma 1d6 às resistências que o alvo da Presa do Matador o obrigar a fazer e aos testes para escapar de um agarrão dele.']],
      11: [['Nêmesis do Conjurador', 'Reação ao ver uma criatura a até 18 m conjurar uma magia ou se teletransportar: ela faz resistência de SAB (sua CD de magia) ou a magia ou o teletransporte falha. 1×/descanso curto.']],
      15: [['Contra-ataque do Matador', 'Reação quando o alvo da Presa do Matador o obriga a fazer uma resistência: faz um ataque com arma contra ele; se acertar, você passa automaticamente na resistência.']]
    },
    resources: [{ n: 'Sentido do Caçador', max: 'sab', rest: 'longo' },
                { n: 'Nêmesis do Conjurador', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'andarilho_feerico', name: 'Andarilho Feérico', en: 'Fey Wanderer', src: 'TCoE',
    desc: 'Patrulheiro tocado pela Agrestia das Fadas, de encanto sobrenatural e golpes que ferem a mente.',
    spells: { 3: ['Charm Person'], 5: ['Misty Step'], 9: ['Dispel Magic'], 11: ['Summon Fey'], 13: ['Dimension Door'], 17: ['Mislead'] },
    skills: { n: 1, from: ['enganacao', 'atuacao', 'persuasao'], lvl: 3 },
    features: {
      3: [['Golpes Aterradores', 'Ao acertar uma criatura com arma, pode causar +1d4 de dano psíquico (1d6 no 11º nível); cada criatura só sofre esse dano extra uma vez por turno.'],
          ['Magia do Andarilho Feérico', 'Aprende uma magia extra nos níveis 3, 5, 9, 13 e 17; elas não contam no número de magias conhecidas. Ganha também uma marca feérica cosmética.'],
          ['Glamour Sobrenatural', 'Soma mod. SAB (mínimo +1) aos testes de Carisma. Ganha proficiência em Enganação, Atuação ou Persuasão.']],
      7: [['Reviravolta Sedutora', 'Vantagem contra enfeitiçar e amedrontar. Reação quando alguém a até 36 m passa numa resistência dessas: outra criatura a até 36 m faz resistência de SAB ou fica enfeitiçada ou amedrontada 1 min.']],
      11: [['Reforços Feéricos', 'Aprende Convocar Fada (Summon Fey), sem componente material; 1×/descanso longo, conjura sem gastar espaço. Pode conjurá-la sem concentração, com duração de 1 minuto.']],
      15: [['Andarilho Nebuloso', 'Conjura Passo Nebuloso (Misty Step) sem gastar espaço mod. SAB vezes por descanso longo, e pode levar junto uma criatura voluntária a até 1,5 m sempre que conjurar a magia.']]
    },
    resources: [{ n: 'Reforços Feéricos (sem espaço)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Passo Nebuloso gratuito', max: 'sab', rest: 'longo', lvl: 15 }],
    extras: [{ label: 'Golpes Aterradores', v: ['—', '—', '1d4', '1d4', '1d4', '1d4', '1d4', '1d4', '1d4', '1d4', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6'] }] },

  { id: 'guardiao_enxame', name: 'Guardião do Enxame', en: 'Swarmkeeper', src: 'TCoE',
    desc: 'Patrulheiro acompanhado de um enxame de espíritos da natureza que ataca, empurra e o carrega.',
    spells: { 3: ['Mage Hand', 'Faerie Fire'], 5: ['Web'], 9: ['Gaseous Form'], 13: ['Arcane Eye'], 17: ['Insect Plague'] },
    features: {
      3: [['Enxame Reunido', 'Uma vez por turno, logo após acertar um ataque: +1d6 perfurante; ou o alvo faz resistência de FOR (sua CD de magia) ou é movido até 4,5 m na horizontal; ou você se move 1,5 m na horizontal.'],
          ['Magia do Guardião do Enxame', 'Aprende o truque Mãos Mágicas (Mage Hand; a mão é o enxame) e uma magia extra nos níveis 3, 5, 9, 13 e 17; não contam no número de magias conhecidas.']],
      7: [['Maré Rodopiante', 'Ação bônus: ganha deslocamento de voo de 3 m e pode pairar por 1 min ou até ficar incapacitado. Usos: proficiência por descanso longo.']],
      11: [['Enxame Poderoso', 'O dano do Enxame Reunido vira 1d8; o alvo que falha na resistência ao ser movido também pode ficar caído; ao ser movido pelo enxame, você ganha meia cobertura até o início do seu próximo turno.']],
      15: [['Dispersão do Enxame', 'Reação ao sofrer dano: ganha resistência a esse dano e se teletransporta até 9 m para um espaço desocupado que veja. Usos: proficiência por descanso longo.']]
    },
    resources: [{ n: 'Maré Rodopiante', max: [0, 0, 0, 0, 0, 0, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6], rest: 'longo' },
                { n: 'Dispersão do Enxame', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 6, 6, 6, 6], rest: 'longo' }],
    extras: [{ label: 'Dano do Enxame', v: ['—', '—', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d6', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8'] }] },

  { id: 'guardiao_draconico', name: 'Guardião Dracônico', en: 'Drakewarden', src: 'FToD',
    desc: 'Patrulheiro vinculado a um dragonete que cresce com ele até virar montaria voadora.',
    spells: { 3: ['Thaumaturgy'] },
    features: {
      3: [['Dádiva Dracônica', 'Aprende o truque Taumaturgia (Thaumaturgy) como magia de patrulheiro e a falar, ler e escrever Dracônico ou outro idioma à escolha.'],
          ['Companheiro Dragonete', 'Ação: invoca o dragonete a até 9 m (Pequeno, CA 14 + prof, PV 5 + 5 × nível, mordida 1d6 + prof). Escolha a essência: ácido, frio, fogo, elétrico ou veneno. 1×/descanso longo ou espaço de 1º+.'],
          ['Dragonete: Comandos', 'Age logo após você; só Esquiva, a menos que você use ação bônus para comandá-lo. Reação dele: +1d6 da essência num ataque com arma que acerte, feito por criatura a até 9 m dele.']],
      7: [['Vínculo de Presa e Escama', 'O dragonete fica Médio e ganha asas (voo igual à caminhada); serve de montaria, mas não voa montado. A mordida causa +1d6 da essência, e você tem resistência a esse tipo de dano.']],
      11: [['Sopro do Dragonete', 'Ação: você ou o dragonete sopra um cone de 9 m; resistência de DES (sua CD de magia), 8d6 ácido, frio, fogo, elétrico ou veneno (10d6 no 15º), metade se passar. 1×/desc. longo ou espaço de 3º+.']],
      15: [['Vínculo Perfeito', 'O dragonete fica Grande e voa com você montado; a mordida causa +2d6 da essência. Reação a até 9 m um do outro: você ou ele ganha resistência a um dano sofrido. Usos: prof/descanso longo.']]
    },
    resources: [{ n: 'Invocar Dragonete', max: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Sopro do Dragonete', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Resistência Reflexiva', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 6, 6, 6, 6], rest: 'longo' }] }
];
