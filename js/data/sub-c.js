// Subclasses de Ladino, Feiticeiro, Bruxo e Mago + escolhas de classe de Feiticeiro (Metamagia) e Bruxo (Pacto, Invocações).

// ============================================================ LADINO ============================================================
SUBCLASSES.ladino = [
  { id: 'ladrao', name: 'Ladrão', en: 'Thief', src: 'SRD',
    desc: 'Especialista em furtos, invasões e no uso rápido de objetos e itens mágicos.',
    features: {
      3: [['Mãos Rápidas', 'Ação Ardilosa também permite Prestidigitação, usar ferramentas de ladrão ou a ação Usar Objeto.'],
          ['Andarilho de Telhados', 'Escalar não custa movimento extra; o salto com corrida aumenta em 30 cm por ponto do mod. DES.']],
      9: [['Furtividade Suprema', 'Vantagem em Furtividade se mover no máximo metade do deslocamento no turno.']],
      13: [['Usar Instrumento Mágico', 'Ignora requisitos de classe, raça e nível para usar itens mágicos.']],
      17: [['Reflexos de Ladrão', 'Age duas vezes na primeira rodada de combate (na sua iniciativa e na iniciativa − 10). Não funciona se estiver surpreso.']]
    } },

  { id: 'assassino', name: 'Assassino', en: 'Assassin', src: 'PHB',
    desc: 'Mestre do disfarce, do veneno e do golpe letal contra alvos desprevenidos.',
    features: {
      3: [['Proficiências Bônus', 'Proficiência com kit de disfarce e kit de venenos.'],
          ['Assassinar', 'Vantagem nos ataques contra criaturas que ainda não agiram no combate. Todo acerto contra uma criatura surpresa é um crítico.']],
      9: [['Especialista em Infiltração', 'Gastando 7 dias e 25 po, cria uma identidade falsa completa (documentos, histórico, contatos) que resiste a investigações comuns.']],
      13: [['Impostor', 'Após 3 horas estudando alguém, imita sua fala, escrita e comportamento. Vantagem em Enganação para não ser descoberto.']],
      17: [['Golpe Mortal', 'Ao acertar uma criatura surpresa, ela faz resistência de CON (CD 8 + mod. DES + proficiência); se falhar, o dano do ataque é dobrado.']]
    } },

  { id: 'trapaceiro_arcano', name: 'Trapaceiro Arcano', en: 'Arcane Trickster', src: 'PHB',
    desc: 'Ladino que reforça a lábia e a furtividade com magias de ilusão e encantamento.',
    caster: 'third', castAbility: 'int', list: 'W',
    cantrips: [0, 0, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    known: [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13],
    spells: { 3: ['Mage Hand'] },
    features: {
      3: [['Conjuração', 'Conjura magias de mago com Inteligência (1/3 conjurador). Mage Hand é um dos 3 truques. As magias são de encantamento ou ilusão, exceto uma das do 3º nível e as aprendidas nos níveis 8, 14 e 20.'],
          ['Mãos Mágicas Malandras', 'Sua Mage Hand é invisível e, com ação bônus, guarda ou tira objetos de outra criatura, abre fechaduras e desarma armadilhas à distância (Prestidigitação contra Percepção para não ser notado).']],
      9: [['Emboscada Mágica', 'Se estiver escondido de uma criatura ao conjurar uma magia nela, ela tem desvantagem na resistência contra a magia nesse turno.']],
      13: [['Trapaceiro Versátil', 'Ação bônus: a Mage Hand distrai uma criatura a até 1,5 m dela; você tem vantagem nos ataques contra essa criatura até o fim do turno.']],
      17: [['Ladrão de Magias', 'Reação ao ser alvo de magia: o conjurador faz resistência (hab. de conjuração dele contra sua CD) ou a magia não o afeta e você a rouba por 8 h, se for de nível que conjure. 1×/descanso longo.']]
    },
    resources: [{ n: 'Ladrão de Magias', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'inquisitivo', name: 'Inquisitivo', en: 'Inquisitive', src: 'XGtE',
    desc: 'Detetive que desvenda mentiras e explora as fraquezas que percebe nos inimigos.',
    features: {
      3: [['Ouvido para Mentiras', 'Em testes de Intuição para saber se alguém mente, um resultado de 7 ou menos no d20 conta como 8.'],
          ['Olho para Detalhes', 'Ação bônus: teste de Percepção para achar criatura ou objeto escondido, ou de Investigação para decifrar pistas.'],
          ['Combate Perspicaz', 'Ação bônus: Intuição contra Enganação do alvo. Se vencer, por 1 min pode usar Ataque Furtivo contra ele mesmo sem vantagem (mas não com desvantagem).']],
      9: [['Olho Firme', 'Vantagem em testes de Percepção e Investigação se mover no máximo metade do deslocamento no turno.']],
      13: [['Olho Infalível', 'Ação: sente a presença de ilusões, metamorfos fora da forma original e outras magias de enganar os sentidos a até 9 m. Usos = mod. SAB (mín. 1) por descanso longo.']],
      17: [['Olho para a Fraqueza', 'Enquanto o Combate Perspicaz estiver ativo contra uma criatura, seu Ataque Furtivo contra ela causa +3d6 de dano.']]
    },
    resources: [{ n: 'Olho Infalível', max: 'sab', rest: 'longo', lvl: 13 }] },

  { id: 'mentor', name: 'Mentor', en: 'Mastermind', src: 'XGtE',
    desc: 'Estrategista e manipulador que comanda aliados e intrigas à distância.',
    features: {
      3: [['Mestre da Intriga', 'Proficiência com kit de disfarce, kit de falsificação e um jogo; aprende 2 idiomas. Imita o sotaque e o modo de falar de alguém após ouvi-lo por 1 minuto.'],
          ['Mestre das Táticas', 'Usa a ação Ajudar como ação bônus. Ao ajudar um aliado a atacar, o alvo pode estar a até 9 m de você (se puder vê-lo ou ouvi-lo).']],
      9: [['Manipulador Perspicaz', 'Após 1 min observando ou conversando com uma criatura fora de combate, descobre se ela é igual, superior ou inferior a você em 2 destes: INT, SAB, CAR ou níveis de classe.']],
      13: [['Desorientar', 'Reação ao ser alvo de um ataque enquanto uma criatura a até 1,5 m lhe dá cobertura: o ataque passa a ter essa criatura como alvo.']],
      17: [['Alma da Enganação', 'Seus pensamentos não podem ser lidos (pode apresentar pensamentos falsos). Magias que detectam mentiras indicam que você diz a verdade e nada o força magicamente a dizê-la.']]
    } },

  { id: 'batedor', name: 'Batedor', en: 'Scout', src: 'XGtE',
    desc: 'Explorador ágil das terras selvagens, perito em emboscadas e em escapar do perigo.',
    skills: { fixed: ['natureza', 'sobrevivencia'], lvl: 3 },
    expertise: { n: 2, lvl: 3, fixed: ['natureza', 'sobrevivencia'] },
    features: {
      3: [['Escaramuçador', 'Reação quando um inimigo termina o turno a até 1,5 m: move-se até metade do deslocamento sem provocar ataques de oportunidade.'],
          ['Sobrevivencialista', 'Proficiência em Natureza e Sobrevivência, com o bônus de proficiência dobrado nas duas.']],
      9: [['Mobilidade Superior', 'Seu deslocamento aumenta em 3 m (também o de escalada ou natação, se tiver).']],
      13: [['Mestre da Emboscada', 'Vantagem na iniciativa. A primeira criatura que acertar na 1ª rodada sofre ataques com vantagem de todos até o início do seu próximo turno.']],
      17: [['Golpe Súbito', 'Ao usar a ação Atacar, faz um ataque extra com ação bônus. Esse ataque pode usar Ataque Furtivo mesmo já tendo usado no turno, mas não contra o mesmo alvo.']]
    },
    extras: [{ label: 'Deslocamento (Batedor)', v: ['—', '—', '—', '—', '—', '—', '—', '—', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m', '+3 m'] }] },

  { id: 'espadachim', name: 'Espadachim', en: 'Swashbuckler', src: 'XGtE',
    desc: 'Duelista charmoso e veloz que brilha no combate um contra um.',
    initBonus: 'car',
    features: {
      3: [['Jogo de Pernas Elegante', 'Uma criatura que você atacou corpo a corpo no turno não pode fazer ataques de oportunidade contra você até o fim do turno.'],
          ['Audácia Libertina', 'Soma o mod. CAR à iniciativa. Usa Ataque Furtivo sem vantagem se estiver a 1,5 m do alvo, sem outra criatura a 1,5 m de você e sem desvantagem.']],
      9: [['Panache', 'Ação: Persuasão contra Intuição. Hostil: por 1 min tem desvantagem para atacar outros e não faz ataques de oportunidade contra eles. Não hostil: fica enfeitiçada por 1 min.']],
      13: [['Manobra Elegante', 'Ação bônus: vantagem no próximo teste de Acrobacia ou Atletismo que fizer no mesmo turno.']],
      17: [['Mestre Duelista', 'Ao errar uma jogada de ataque, pode rolá-la de novo com vantagem. Uma vez por descanso curto ou longo.']]
    },
    resources: [{ n: 'Mestre Duelista', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'fantasma', name: 'Fantasma', en: 'Phantom', src: 'TCoE',
    desc: 'Ladino ligado à morte, que colhe fragmentos de alma e caminha como um espectro.',
    features: {
      3: [['Sussurros dos Mortos', 'Ao terminar um descanso curto ou longo, ganha proficiência em uma perícia ou ferramenta à escolha, até trocá-la com esta característica.'],
          ['Lamentos do Túmulo', 'Logo após causar Ataque Furtivo, outra criatura a até 9 m do alvo sofre dano necrótico igual à metade dos dados do Ataque Furtivo (para cima). Usos = proficiência por descanso longo.']],
      9: [['Símbolos dos Mortos', 'Reação quando uma criatura morre a até 9 m: cria uma bugiganga de alma (máx. = proficiência). Com uma: vantagem em testes contra a morte e de CON. Destrua uma para usar Lamentos sem gastar uso ou fazer uma pergunta.']],
      13: [['Caminhada Fantasma', 'Ação bônus, 10 min: voo de 3 m (paira), ataques contra você têm desvantagem e atravessa criaturas e objetos como terreno difícil. 1×/descanso longo ou destruindo uma bugiganga.']],
      17: [['Amigo da Morte', 'Lamentos do Túmulo também causa o dano necrótico ao alvo do Ataque Furtivo. Ao fim de um descanso longo, se não tiver bugigangas de alma, ganha uma.']]
    },
    resources: [{ n: 'Lamentos do Túmulo', max: 'pb', rest: 'longo' },
                { n: 'Caminhada Fantasma', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }],
    extras: [{ label: 'Lamentos do Túmulo', v: ['—', '—', '1d6', '1d6', '2d6', '2d6', '2d6', '2d6', '3d6', '3d6', '3d6', '3d6', '4d6', '4d6', '4d6', '4d6', '5d6', '5d6', '5d6', '5d6'] }] },

  { id: 'lamina_alma', name: 'Lâmina da Alma', en: 'Soulknife', src: 'TCoE',
    desc: 'Ladino psiônico que manifesta lâminas de energia mental e reforça suas perícias com a mente.',
    features: {
      3: [['Poder Psiônico', 'Tem dados de energia psiônica (2 × proficiência; d6, d8 no 5º, d10 no 11º, d12 no 17º). Recupera todos no descanso longo e 1 dado com ação bônus (1×/descanso curto).'],
          ['Perícia Reforçada pela Psique', 'Ao falhar num teste de perícia ou ferramenta em que é proficiente, rola um dado psiônico e soma. Só gasta o dado se o teste virar sucesso.'],
          ['Sussurros Psíquicos', 'Ação: telepatia (até 1,5 km) com até proficiência criaturas visíveis, por um número de horas igual ao dado psiônico rolado. O 1º uso por descanso longo não gasta dado.'],
          ['Lâminas Psíquicas', 'Na ação Atacar, manifesta uma lâmina: 1d6 psíquico + mod., acuidade, arremesso (18/36 m), sem deixar marcas. Depois, ação bônus para atacar com outra lâmina (1d4).']],
      9: [['Lâminas da Alma: Golpes Certeiros', 'Ao errar um ataque com a lâmina psíquica, rola um dado psiônico e soma à jogada. Só gasta o dado se o ataque passar a acertar.'],
          ['Lâminas da Alma: Teletransporte Psíquico', 'Ação bônus: gasta um dado psiônico, arremessa a lâmina e teletransporta-se para um espaço visível a até 3 m × o resultado do dado.']],
      13: [['Véu Psíquico', 'Ação: fica invisível (com o que carrega) por 1 hora, ou até causar dano ou forçar uma resistência. 1×/descanso longo ou gastando um dado psiônico.']],
      17: [['Rasgar Mente', 'Ao causar Ataque Furtivo com a lâmina psíquica: resistência de SAB (CD 8 + prof. + DES) ou atordoado por 1 min (repete no fim de cada turno). 1×/descanso longo ou 3 dados psiônicos.']]
    },
    resources: [{ n: 'Dados Psiônicos', max: [0, 0, 4, 4, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12, 12], rest: 'longo' },
                { n: 'Véu Psíquico', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Rasgar Mente', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1], rest: 'longo' }],
    extras: [{ label: 'Dado Psiônico', v: ['—', '—', 'd6', 'd6', 'd8', 'd8', 'd8', 'd8', 'd8', 'd8', 'd10', 'd10', 'd10', 'd10', 'd10', 'd10', 'd12', 'd12', 'd12', 'd12'] }] }
];

// ========================================================== FEITICEIRO ==========================================================
SUBCLASSES.feiticeiro = [
  { id: 'linhagem_draconica', name: 'Linhagem Dracônica', en: 'Draconic Bloodline', src: 'SRD',
    desc: 'Sua magia vem do sangue de dragões: corpo mais resistente e afinidade com um elemento.',
    hpPerLevel: 1, ac: { base: 13, abil: ['des'] },
    features: {
      1: [['Ancestral Dracônico', 'Escolha um tipo de dragão (define seu tipo de dano). Fala, lê e escreve Dracônico e dobra a proficiência em testes de Carisma ao interagir com dragões.'],
          ['Resiliência Dracônica', '+1 PV por nível de feiticeiro; sem armadura, CA = 13 + mod. DES.']],
      6: [['Afinidade Elemental', 'Soma o mod. CAR a uma rolagem de dano de magias do tipo do seu ancestral; pode gastar 1 ponto de feitiçaria para ter resistência a esse tipo por 1 hora.']],
      14: [['Asas de Dragão', 'Ação bônus: cria asas e ganha deslocamento de voo igual ao seu deslocamento. Não funciona com armadura que não as acomode.']],
      18: [['Presença Dracônica', 'Ação, 5 pontos de feitiçaria: aura de 18 m por 1 min (concentração). Criaturas hostis fazem resistência de SAB ou ficam enfeitiçadas ou amedrontadas (você escolhe).']]
    },
    choices: [{ id: 'ancestral_draconico', name: 'Ancestral Dracônico', lvl: 1,
      counts: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      options: [
        { n: 'Azul', d: 'Dano elétrico.' }, { n: 'Branco', d: 'Dano de frio.' }, { n: 'Bronze', d: 'Dano elétrico.' },
        { n: 'Cobre', d: 'Dano ácido.' }, { n: 'Latão', d: 'Dano de fogo.' }, { n: 'Negro', d: 'Dano ácido.' },
        { n: 'Ouro', d: 'Dano de fogo.' }, { n: 'Prata', d: 'Dano de frio.' }, { n: 'Verde', d: 'Dano de veneno.' },
        { n: 'Vermelho', d: 'Dano de fogo.' }] }] },

  { id: 'magia_selvagem', name: 'Magia Selvagem', en: 'Wild Magic', src: 'PHB',
    desc: 'Sua magia nasce do caos puro e pode explodir em efeitos imprevisíveis.',
    features: {
      1: [['Surto de Magia Selvagem', 'Logo após você conjurar uma magia de feiticeiro de 1º nível ou superior, o Mestre pode pedir um d20; com 1, role na tabela de Surto de Magia Selvagem.'],
          ['Marés do Caos', 'Ganha vantagem em uma jogada de ataque, teste ou resistência. 1×/descanso longo; o Mestre pode recarregar o uso fazendo você rolar um Surto após uma magia.']],
      6: [['Dobrar a Sorte', 'Reação, 2 pontos de feitiçaria: quando uma criatura visível faz ataque, teste ou resistência, role 1d4 e some ou subtraia do resultado dela.']],
      14: [['Caos Controlado', 'Ao rolar na tabela de Surto de Magia Selvagem, role duas vezes e escolha qual resultado usar.']],
      18: [['Bombardeio Mágico', 'Uma vez por turno, ao rolar dano de magia, escolha um dado que tirou o valor máximo, role-o de novo e some ao dano.']]
    },
    resources: [{ n: 'Marés do Caos', max: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'alma_divina', name: 'Alma Divina', en: 'Divine Soul', src: 'XGtE',
    desc: 'Uma centelha divina dá acesso às magias de clérigo e a poderes de cura.',
    features: {
      1: [['Magia Divina', 'Pode aprender magias da lista de clérigo como se fossem de feiticeiro. Ganha uma magia extra conforme a afinidade da sua fonte divina (não conta no limite).'],
          ['Favorecido pelos Deuses', 'Ao falhar numa resistência ou errar um ataque, role 2d4 e some ao total. Uma vez por descanso curto ou longo.']],
      6: [['Cura Potencializada', 'Uma vez por turno, quando você ou um aliado a até 1,5 m rola dados de cura de uma magia, gaste 1 ponto de feitiçaria para rolar de novo quaisquer desses dados.']],
      14: [['Asas Sobrenaturais', 'Ação bônus: manifesta asas espectrais com voo de 9 m, até dispensá-las, ficar incapacitado ou morrer.']],
      18: [['Recuperação Sobrenatural', 'Ação bônus, com menos da metade dos PV: recupera PV iguais à metade do seu máximo. Uma vez por descanso longo.']]
    },
    choices: [{ id: 'afinidade_divina', name: 'Afinidade Divina', lvl: 1,
      counts: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      options: [
        { n: 'Bem', d: 'Aprende Cure Wounds.' }, { n: 'Mal', d: 'Aprende Inflict Wounds.' }, { n: 'Ordem', d: 'Aprende Bless.' },
        { n: 'Caos', d: 'Aprende Bane.' }, { n: 'Neutralidade', d: 'Aprende Protection from Evil and Good.' }] }],
    resources: [{ n: 'Favorecido pelos Deuses', max: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Recuperação Sobrenatural', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1], rest: 'longo' }] },

  { id: 'magia_sombras', name: 'Magia das Sombras', en: 'Shadow Magic', src: 'XGtE',
    desc: 'Poder vindo do Pendor das Sombras: escuridão, um cão sombrio e resistência à morte.',
    spells: { 3: ['Darkness'] },
    features: {
      1: [['Olhos da Escuridão', 'Visão no escuro de 36 m. No 3º nível aprende Darkness (não conta no limite) e pode conjurá-la com 2 pontos de feitiçaria, enxergando através dela.'],
          ['Força do Túmulo', 'Ao cair a 0 PV (exceto por dano radiante ou crítico), faça resistência de CAR (CD 5 + dano sofrido); se passar, fica com 1 PV. Uma vez por descanso longo.']],
      6: [['Cão do Mau Agouro', 'Ação bônus, 3 pontos de feitiçaria: invoca um lobo atroz sombrio que persegue um alvo a até 36 m por 5 min. Com o cão a 1,5 m, o alvo tem desvantagem nas resistências contra suas magias.']],
      14: [['Caminhar nas Sombras', 'Ação bônus, estando em penumbra ou escuridão: teletransporta-se até 36 m para outro espaço visível também em penumbra ou escuridão.']],
      18: [['Forma Umbral', 'Ação bônus, 6 pontos de feitiçaria, 1 min: resistência a todo dano exceto energia e radiante; atravessa criaturas e objetos como terreno difícil (5 de energia se parar dentro).']]
    },
    resources: [{ n: 'Força do Túmulo', max: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'feiticaria_tempestade', name: 'Feitiçaria da Tempestade', en: 'Storm Sorcery', src: 'XGtE',
    desc: 'Magia do ar elemental: ventos, raios e trovões obedecem a você.',
    features: {
      1: [['Orador do Vento', 'Fala, lê e escreve Primordial (e entende seus dialetos: Aquan, Auran, Ignan e Terran).'],
          ['Magia Tempestuosa', 'Ação bônus, logo antes ou depois de conjurar uma magia de 1º nível ou superior: voa 3 m sem provocar ataques de oportunidade.']],
      6: [['Coração da Tempestade', 'Resistência a dano elétrico e trovejante. Ao conjurar magia de 1º+ que cause um desses danos, criaturas à escolha a até 3 m sofrem metade do nível de feiticeiro em dano elétrico ou trovejante.'],
          ['Guia da Tempestade', 'Ação: faz parar a chuva numa esfera de 6 m de raio ao seu redor. Ação bônus: escolhe a direção do vento num raio de 30 m até o fim do seu próximo turno.']],
      14: [['Fúria da Tempestade', 'Reação ao ser atingido corpo a corpo: o atacante sofre dano elétrico igual ao nível de feiticeiro e faz resistência de FOR ou é empurrado 6 m em linha reta.']],
      18: [['Alma do Vento', 'Imune a dano elétrico e trovejante; voo de 18 m. Ação: reduz seu voo a 9 m por 1 hora para dar voo de 9 m a até 3 + mod. CAR criaturas a 9 m. 1×/descanso curto ou longo.']]
    },
    resources: [{ n: 'Alma do Vento (compartilhar voo)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1], rest: 'curto' }],
    extras: [{ label: 'Coração da Tempestade', v: ['—', '—', '—', '—', '—', '3', '3', '4', '4', '5', '5', '6', '6', '7', '7', '8', '8', '9', '9', '10'] }] },

  { id: 'mente_aberrante', name: 'Mente Aberrante', en: 'Aberrant Mind', src: 'TCoE',
    desc: 'Uma influência alienígena deu a você poderes psiônicos e telepáticos.',
    spells: { 1: ['Arms of Hadar', 'Dissonant Whispers', 'Mind Sliver'], 3: ['Calm Emotions', 'Detect Thoughts'], 5: ['Hunger of Hadar', 'Sending'],
      7: ['Evard\'s Black Tentacles', 'Summon Aberration'], 9: ['Rary\'s Telepathic Bond', 'Telekinesis'] },
    features: {
      1: [['Magias Psiônicas', 'Aprende magias extras nos níveis 1, 3, 5, 7 e 9 (não contam no limite). Ao subir de nível, pode trocar uma por adivinhação ou encantamento de feiticeiro, bruxo ou mago.'],
          ['Fala Telepática', 'Ação bônus: liga-se a uma criatura a até 9 m; vocês falam por telepatia a até mod. CAR × 1,5 km, por minutos iguais ao nível de feiticeiro. Uma ligação por vez.']],
      6: [['Feitiçaria Psiônica', 'Pode conjurar suas Magias Psiônicas gastando pontos de feitiçaria iguais ao nível da magia; assim, dispensa componentes verbais, somáticos e materiais não consumidos.'],
          ['Defesas Psíquicas', 'Resistência a dano psíquico e vantagem em resistências contra ficar enfeitiçado ou amedrontado.']],
      14: [['Revelação em Carne', 'Ação bônus, 1+ pontos, 10 min; por ponto, um benefício: ver o invisível a 18 m; voo igual ao deslocamento; natação em dobro e respirar na água; ou corpo maleável que passa por frestas de 2,5 cm.']],
      18: [['Implosão de Dobra', 'Ação: teletransporta-se até 36 m. Criaturas a até 9 m do ponto de saída fazem resistência de FOR: 3d10 de energia e puxadas para lá, ou metade. 1×/descanso longo ou 5 pontos.']]
    },
    resources: [{ n: 'Implosão de Dobra', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1], rest: 'longo' }] },

  { id: 'alma_mecanica', name: 'Alma Mecânica', en: 'Clockwork Soul', src: 'TCoE',
    desc: 'A ordem cósmica de Mechanus ecoa em você, anulando o acaso e protegendo aliados.',
    spells: { 1: ['Alarm', 'Protection from Evil and Good'], 3: ['Aid', 'Lesser Restoration'], 5: ['Dispel Magic', 'Protection from Energy'],
      7: ['Freedom of Movement', 'Summon Construct'], 9: ['Greater Restoration', 'Wall of Force'] },
    features: {
      1: [['Magia Mecânica', 'Aprende magias extras nos níveis 1, 3, 5, 7 e 9 (não contam no limite). Ao subir de nível, pode trocar uma por abjuração ou transmutação de feiticeiro, bruxo ou mago.'],
          ['Restaurar o Equilíbrio', 'Reação: quando uma criatura a até 18 m vai rolar um d20 com vantagem ou desvantagem, anula ambas nessa jogada. Usos = proficiência por descanso longo.']],
      6: [['Bastião da Lei', 'Ação, 1 a 5 pontos de feitiçaria: protege uma criatura a até 9 m com esse número de d8. Ao sofrer dano, ela pode gastar dados para reduzi-lo. Dura até o descanso longo ou novo uso.']],
      14: [['Transe da Ordem', 'Ação bônus, 1 min: ataques contra você não têm vantagem e, em ataques, testes e resistências, 9 ou menos no d20 conta como 10. 1×/descanso longo ou 5 pontos.']],
      18: [['Cavalgada Mecânica', 'Ação, cubo de 9 m: restaura até 100 PV divididos entre criaturas, repara objetos e encerra magias de 6º nível ou menos à sua escolha. 1×/descanso longo ou 7 pontos.']]
    },
    resources: [{ n: 'Restaurar o Equilíbrio', max: 'pb', rest: 'longo' },
                { n: 'Transe da Ordem', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Cavalgada Mecânica', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1], rest: 'longo' }] }
];

CLASS_CHOICES.feiticeiro = [
  { id: 'metamagia', name: 'Metamagia', lvl: 3,
    counts: [0, 0, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
    options: [
      { n: 'Magia Acelerada', en: 'Quickened Spell', d: '2 pontos: uma magia com tempo de conjuração de 1 ação passa a ser conjurada com 1 ação bônus.' },
      { n: 'Magia Cuidadosa', en: 'Careful Spell', d: '1 ponto: ao conjurar magia que exige resistência, até mod. CAR criaturas (mín. 1) passam automaticamente.' },
      { n: 'Magia Distante', en: 'Distant Spell', d: '1 ponto: dobra o alcance de uma magia com alcance de 1,5 m ou mais; uma magia de toque passa a ter alcance de 9 m.' },
      { n: 'Magia Duplicada', en: 'Twinned Spell', d: 'Pontos = nível da magia (1 para truque): uma magia que só pode ter um alvo (e não tem alcance pessoal) atinge uma segunda criatura.' },
      { n: 'Magia Elevada', en: 'Heightened Spell', d: '3 pontos: um alvo da magia tem desvantagem na primeira resistência que fizer contra ela.' },
      { n: 'Magia Estendida', en: 'Extended Spell', d: '1 ponto: dobra a duração de uma magia com duração de 1 minuto ou mais, até o máximo de 24 horas.' },
      { n: 'Magia Potencializada', en: 'Empowered Spell', d: '1 ponto: rola de novo até mod. CAR dados de dano (mín. 1) e fica com os novos. Pode ser combinada com outra Metamagia.' },
      { n: 'Magia Sutil', en: 'Subtle Spell', d: '1 ponto: conjura a magia sem componentes verbais nem somáticos.' },
      { n: 'Magia Buscadora', en: 'Seeking Spell', src: 'TCoE', d: '2 pontos: ao errar uma jogada de ataque de magia, rola o d20 de novo e usa o novo resultado. Pode ser combinada com outra Metamagia.' },
      { n: 'Magia Transmutada', en: 'Transmuted Spell', src: 'TCoE', d: '1 ponto: troca o tipo de dano da magia entre ácido, frio, fogo, elétrico, veneno e trovejante.' }
    ] }
];

// ============================================================= BRUXO ============================================================
SUBCLASSES.bruxo = [
  { id: 'corruptor', name: 'O Corruptor', en: 'The Fiend', src: 'SRD',
    desc: 'Pacto com um ser dos planos inferiores: fogo, vitalidade roubada e sorte infernal.',
    expanded: { 1: ['Burning Hands', 'Command'], 2: ['Blindness/Deafness', 'Scorching Ray'], 3: ['Fireball', 'Stinking Cloud'],
      4: ['Fire Shield', 'Wall of Fire'], 5: ['Flame Strike', 'Hallow'] },
    features: {
      1: [['Bênção do Obscuro', 'Ao reduzir uma criatura hostil a 0 PV, ganha PV temporários iguais ao mod. CAR + nível de bruxo (mín. 1).']],
      6: [['A Sorte do Próprio Obscuro', 'Ao fazer um teste de habilidade ou resistência, soma 1d10 (pode decidir depois de ver a rolagem). Uma vez por descanso curto ou longo.']],
      10: [['Resiliência Infernal', 'Ao fim de cada descanso, escolhe um tipo de dano para ter resistência. Armas mágicas ou de prata ignoram essa resistência.']],
      14: [['Lançar no Inferno', 'Ao acertar um ataque, envia o alvo aos planos inferiores até o fim do seu próximo turno; ele volta sofrendo 10d10 psíquico (se não for corruptor). 1×/descanso longo.']]
    },
    resources: [{ n: 'A Sorte do Próprio Obscuro', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Lançar no Inferno', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'arquifada', name: 'A Arquifada', en: 'The Archfey', src: 'PHB',
    desc: 'Pacto com um senhor das fadas: encantos, ilusões e fugas num piscar de olhos.',
    expanded: { 1: ['Faerie Fire', 'Sleep'], 2: ['Calm Emotions', 'Phantasmal Force'], 3: ['Blink', 'Plant Growth'],
      4: ['Dominate Beast', 'Greater Invisibility'], 5: ['Dominate Person', 'Seeming'] },
    features: {
      1: [['Presença Feérica', 'Ação: criaturas num cubo de 3 m a partir de você fazem resistência de SAB ou ficam enfeitiçadas ou amedrontadas (você escolhe) até o fim do seu próximo turno. 1×/descanso curto.']],
      6: [['Fuga Nebulosa', 'Reação ao sofrer dano: fica invisível e teletransporta-se até 18 m. A invisibilidade dura até o início do seu próximo turno, ou até atacar ou conjurar. 1×/descanso curto.']],
      10: [['Defesas Sedutoras', 'Imune a ser enfeitiçado. Reação quando tentam enfeitiçá-lo: a criatura faz resistência de SAB ou fica enfeitiçada por você por 1 min ou até sofrer dano.']],
      14: [['Delírio Sombrio', 'Ação: criatura a até 18 m faz resistência de SAB ou fica enfeitiçada ou amedrontada por 1 min (concentração), perdida num reino ilusório, até sofrer dano. 1×/descanso curto.']]
    },
    resources: [{ n: 'Presença Feérica', max: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Fuga Nebulosa', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Delírio Sombrio', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'grande_antigo', name: 'O Grande Antigo', en: 'The Great Old One', src: 'PHB',
    desc: 'Pacto com uma entidade alienígena e incompreensível: telepatia e domínio de mentes.',
    expanded: { 1: ['Dissonant Whispers', 'Tasha\'s Hideous Laughter'], 2: ['Detect Thoughts', 'Phantasmal Force'], 3: ['Clairvoyance', 'Sending'],
      4: ['Dominate Beast', 'Evard\'s Black Tentacles'], 5: ['Dominate Person', 'Telekinesis'] },
    features: {
      1: [['Mente Desperta', 'Fala por telepatia com qualquer criatura visível a até 9 m. Não é preciso compartilhar um idioma, mas ela precisa entender pelo menos um.']],
      6: [['Proteção Entrópica', 'Reação ao ser atacado: impõe desvantagem na jogada. Se o ataque errar, seu próximo ataque contra a criatura tem vantagem (até o fim do seu próximo turno). 1×/descanso curto.']],
      10: [['Escudo de Pensamentos', 'Seus pensamentos não podem ser lidos sem permissão. Resistência a dano psíquico; quem lhe causa dano psíquico sofre o mesmo dano.']],
      14: [['Criar Lacaio', 'Ação: toca um humanoide incapacitado, que fica enfeitiçado por você até Remove Curse, o fim da condição ou novo uso. Comunicação telepática com ele no mesmo plano.']]
    },
    resources: [{ n: 'Proteção Entrópica', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'celestial', name: 'O Celestial', en: 'The Celestial', src: 'XGtE',
    desc: 'Pacto com um ser dos planos superiores: luz radiante e uma reserva de cura.',
    expanded: { 1: ['Cure Wounds', 'Guiding Bolt'], 2: ['Flaming Sphere', 'Lesser Restoration'], 3: ['Daylight', 'Revivify'],
      4: ['Guardian of Faith', 'Wall of Fire'], 5: ['Flame Strike', 'Greater Restoration'] },
    spells: { 1: ['Light', 'Sacred Flame'] },
    features: {
      1: [['Truques Bônus', 'Aprende os truques Light e Sacred Flame; contam como truques de bruxo e não entram no limite de truques conhecidos.'],
          ['Luz Curativa', 'Reserva de d6 igual a 1 + nível de bruxo. Ação bônus: cura uma criatura a até 18 m gastando até mod. CAR dados (mín. 1) de uma vez. Recupera tudo no descanso longo.']],
      6: [['Alma Radiante', 'Resistência a dano radiante. Ao causar dano radiante ou de fogo com uma magia, soma o mod. CAR a uma rolagem de dano contra um alvo.']],
      10: [['Resiliência Celestial', 'Ao fim de um descanso curto ou longo, ganha PV temporários = nível de bruxo + mod. CAR; até 5 criaturas visíveis ganham metade do nível de bruxo + mod. CAR.']],
      14: [['Vingança Calcinante', 'Ao fazer um teste contra a morte no início do turno, pode em vez disso levantar com metade dos PV máx.; criaturas à escolha a 9 m sofrem 2d8 + CAR radiante e ficam cegas até o fim do turno. 1×/descanso longo.']]
    },
    resources: [{ n: 'Luz Curativa (d6)', max: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], rest: 'longo' },
                { n: 'Vingança Calcinante', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'lamina_maldita', name: 'A Lâmina Maldita', en: 'The Hexblade', src: 'XGtE',
    desc: 'Pacto com uma força do Pendor das Sombras que forja armas sencientes: combate com Carisma e maldições.',
    armor: ['média'], shield: true, weapons: 'marcial',
    expanded: { 1: ['Shield', 'Wrathful Smite'], 2: ['Blur', 'Branding Smite'], 3: ['Blink', 'Elemental Weapon'],
      4: ['Phantasmal Killer', 'Staggering Smite'], 5: ['Banishing Smite', 'Cone of Cold'] },
    features: {
      1: [['Maldição da Lâmina Maldita', 'Ação bônus: amaldiçoa criatura a até 9 m por 1 min: + proficiência no dano contra ela, crítico com 19–20 e, se ela morrer, você recupera nível de bruxo + mod. CAR PV. 1×/descanso curto.'],
          ['Guerreiro Maldito', 'Proficiência com armaduras médias, escudos e armas marciais. Após um descanso longo, toca uma arma sem a propriedade duas mãos e usa CAR no ataque e dano com ela (e com armas de pacto).']],
      6: [['Espectro Amaldiçoado', 'Ao matar um humanoide, ergue-o como espectro até o fim do seu próximo descanso longo: PV temporários = metade do nível de bruxo e + mod. CAR nos ataques. 1×/descanso longo.']],
      10: [['Armadura de Maldições', 'Quando o alvo da sua Maldição acerta um ataque em você, role um d6: com 4 ou mais, o ataque erra.']],
      14: [['Mestre das Maldições', 'Quando a criatura amaldiçoada morre, pode transferir a Maldição para outra criatura a até 9 m, em vez de recuperar PV.']]
    },
    resources: [{ n: 'Maldição da Lâmina Maldita', max: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' },
                { n: 'Espectro Amaldiçoado', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'insondavel', name: 'O Insondável', en: 'The Fathomless', src: 'TCoE',
    desc: 'Pacto com uma entidade das profundezas do oceano: tentáculos espectrais, frio e água.',
    expanded: { 1: ['Create or Destroy Water', 'Thunderwave'], 2: ['Gust of Wind', 'Silence'], 3: ['Lightning Bolt', 'Sleet Storm'],
      4: ['Control Water', 'Summon Elemental'], 5: ['Bigby\'s Hand', 'Cone of Cold'] },
    spells: { 10: ['Evard\'s Black Tentacles'] },
    features: {
      1: [['Tentáculo das Profundezas', 'Ação bônus: tentáculo de 3 m num ponto a até 18 m por 1 min. Ao criar e com ação bônus (move 9 m): ataque mágico corpo a corpo, 1d8 de frio (2d8 no 10º) e −3 m de deslocamento. Usos = proficiência/descanso longo.'],
          ['Dádiva do Mar', 'Deslocamento de natação de 12 m e respira debaixo da água.']],
      6: [['Alma Oceânica', 'Resistência a dano de frio. Totalmente submerso, entende e é entendido por qualquer criatura também submersa.'],
          ['Espiral Guardiã', 'Reação quando você ou uma criatura a até 3 m do tentáculo sofre dano: reduz o dano em 1d8 (2d8 no 10º nível).']],
      10: [['Tentáculos Agarradores', 'Aprende Evard\'s Black Tentacles (não conta no limite) e a conjura 1×/descanso longo sem espaço. Ao conjurá-la, ganha PV temporários = nível de bruxo e dano não quebra sua concentração nela.']],
      14: [['Mergulho Insondável', 'Ação: teletransporta você e até 5 criaturas voluntárias a 9 m para um corpo de água (ou até 9 m dele) que já viu, a até 1,5 km. 1×/descanso curto.']]
    },
    resources: [{ n: 'Tentáculo das Profundezas', max: 'pb', rest: 'longo' },
                { n: 'Tentáculos Agarradores (sem espaço)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Mergulho Insondável', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }],
    extras: [{ label: 'Dano do Tentáculo', v: ['1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '1d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8', '2d8'] }] },

  { id: 'genio', name: 'O Gênio', en: 'The Genie', src: 'TCoE',
    desc: 'Pacto com um gênio nobre: um receptáculo mágico, dano elemental e, por fim, desejos.',
    expanded: { 1: ['Detect Evil and Good'], 2: ['Phantasmal Force'], 3: ['Create Food and Water'], 4: ['Phantasmal Killer'], 5: ['Creation'], 9: ['Wish'] },
    features: {
      1: [['Receptáculo do Gênio', 'Objeto Minúsculo que serve de foco arcano (CA = sua CD de magia; PV = nível de bruxo + proficiência). Se for destruído ou perdido, refaz com 1 hora de ritual.'],
          ['Repouso Engarrafado', 'Ação: entra no receptáculo (espaço extradimensional) por até 2 × proficiência horas; sai com ação bônus. Uma vez por descanso longo.'],
          ['Ira do Gênio', 'Uma vez por turno, ao acertar um ataque, causa dano extra igual à proficiência, do tipo do seu patrono (contundente, trovejante, fogo ou frio).']],
      6: [['Dádiva Elemental', 'Resistência ao tipo de dano do seu patrono. Ação bônus: ganha voo de 9 m (paira) por 10 min. Usos do voo = proficiência por descanso longo.']],
      10: [['Refúgio no Santuário', 'Ao entrar no receptáculo, leva até 5 criaturas voluntárias a 9 m. Quem ficar 10 min dentro ganha um descanso curto e soma a sua proficiência aos PV recuperados com dados de vida nele.']],
      14: [['Desejo Limitado', 'Ação: produz o efeito de uma magia de 6º nível ou menos (tempo de conjuração 1 ação) de qualquer classe, sem componentes. Recarrega após 1d4 descansos longos.']]
    },
    choices: [{ id: 'tipo_genio', name: 'Tipo de Gênio', lvl: 1,
      counts: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      options: [
        { n: 'Dao (terra)', d: 'Dano contundente. Magias: Sanctuary, Spike Growth, Meld into Stone, Stone Shape, Wall of Stone.',
          expanded: { 1: ['Sanctuary'], 2: ['Spike Growth'], 3: ['Meld into Stone'], 4: ['Stone Shape'], 5: ['Wall of Stone'] } },
        { n: 'Djinni (ar)', d: 'Dano trovejante. Magias: Thunderwave, Gust of Wind, Wind Wall, Greater Invisibility, Seeming.',
          expanded: { 1: ['Thunderwave'], 2: ['Gust of Wind'], 3: ['Wind Wall'], 4: ['Greater Invisibility'], 5: ['Seeming'] } },
        { n: 'Efreeti (fogo)', d: 'Dano de fogo. Magias: Burning Hands, Scorching Ray, Fireball, Fire Shield, Flame Strike.',
          expanded: { 1: ['Burning Hands'], 2: ['Scorching Ray'], 3: ['Fireball'], 4: ['Fire Shield'], 5: ['Flame Strike'] } },
        { n: 'Marid (água)', d: 'Dano de frio. Magias: Fog Cloud, Blur, Sleet Storm, Control Water, Cone of Cold.',
          expanded: { 1: ['Fog Cloud'], 2: ['Blur'], 3: ['Sleet Storm'], 4: ['Control Water'], 5: ['Cone of Cold'] } }] }],
    resources: [{ n: 'Repouso Engarrafado', max: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Dádiva Elemental (voo)', max: [0, 0, 0, 0, 0, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6], rest: 'longo' },
                { n: 'Desejo Limitado (volta após 1d4 descansos longos)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'morto_vivo', name: 'O Morto-Vivo', en: 'The Undead', src: 'VRGtR',
    desc: 'Pacto com um ser que venceu a morte: forma aterrorizante, necrose e projeção do espírito.',
    expanded: { 1: ['Bane', 'False Life'], 2: ['Blindness/Deafness', 'Phantasmal Force'], 3: ['Phantom Steed', 'Speak with Dead'],
      4: ['Death Ward', 'Greater Invisibility'], 5: ['Antilife Shell', 'Cloudkill'] },
    features: {
      1: [['Forma do Pavor', 'Ação bônus, 1 min: 1d10 + nível de bruxo PV temporários; imune a amedrontado; 1×/turno ao acertar, o alvo faz resistência de SAB ou fica amedrontado até o fim do seu próximo turno. Usos = proficiência/descanso longo.']],
      6: [['Toque Tumular', 'Não precisa comer, beber nem respirar. 1×/turno, ao acertar um ataque, pode trocar o tipo de dano para necrótico; na Forma do Pavor, rola um dado de dano adicional ao fazê-lo.']],
      10: [['Casca Necrótica', 'Resistência a necrótico (imunidade na Forma do Pavor). Ao cair a 0 PV, pode ficar com 1 PV e explodir: 2d10 + nível de bruxo necrótico a 9 m; ganha 1 de exaustão. Volta após 1d4 descansos longos.']],
      14: [['Projeção Espiritual', 'Ação, 1 hora (concentração): seu espírito deixa o corpo, voa, atravessa objetos e criaturas e tem resistência a dano contundente, cortante e perfurante. 1×/descanso longo.']]
    },
    resources: [{ n: 'Forma do Pavor', max: 'pb', rest: 'longo' },
                { n: 'Casca Necrótica (volta após 1d4 descansos longos)', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Projeção Espiritual', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'imortal', name: 'O Imortal', en: 'The Undying', src: 'SCAG',
    desc: 'Pacto com um ser que desvendou a vida eterna: resistência à morte, à doença e ao tempo.',
    expanded: { 1: ['False Life', 'Ray of Sickness'], 2: ['Blindness/Deafness', 'Silence'], 3: ['Feign Death', 'Speak with Dead'],
      4: ['Aura of Life', 'Death Ward'], 5: ['Contagion', 'Legend Lore'] },
    spells: { 1: ['Spare the Dying'] },
    features: {
      1: [['Entre os Mortos', 'Aprende o truque Spare the Dying e tem vantagem em resistências contra doenças. Mortos-vivos precisam passar em resistência de SAB para atacá-lo (até você atacá-los).']],
      6: [['Desafiar a Morte', 'Recupera 1d8 + mod. CON PV (mín. 1) ao passar num teste contra a morte ou ao estabilizar uma criatura com Spare the Dying. Uma vez por descanso longo.']],
      10: [['Natureza Imortal', 'Prende a respiração indefinidamente; não precisa comer, beber nem dormir. Envelhece 1 ano a cada 10 e é imune a envelhecimento mágico.']],
      14: [['Vida Indestrutível', 'Ação bônus: recupera 1d8 + nível de bruxo PV; também pode reimplantar um membro decepado segurando-o no lugar. Uma vez por descanso curto ou longo.']]
    },
    resources: [{ n: 'Desafiar a Morte', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Vida Indestrutível', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] }
];

CLASS_CHOICES.bruxo = [
  { id: 'pacto', name: 'Dádiva do Pacto', lvl: 3,
    counts: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    options: [
      { n: 'Pacto da Corrente', en: 'Pact of the Chain', d: 'Aprende Find Familiar (ritual; não conta no limite). O familiar pode ser diabrete, pseudodragão, quasit ou sprite. Na ação Atacar, troca um ataque seu por um ataque do familiar (reação dele).' },
      { n: 'Pacto da Lâmina', en: 'Pact of the Blade', d: 'Ação: cria uma arma corpo a corpo de pacto, mágica, com a qual é proficiente. Some se ficar 1 min a mais de 1,5 m de você. Pode vincular uma arma mágica com ritual de 1 hora.' },
      { n: 'Pacto do Tomo', en: 'Pact of the Tome', d: 'Recebe o Livro das Sombras com 3 truques de qualquer classe, conjurados à vontade como truques de bruxo (não contam no limite) enquanto o livro estiver com você.' },
      { n: 'Pacto do Talismã', en: 'Pact of the Talisman', src: 'TCoE', d: 'Recebe um talismã: quem o usa pode somar 1d4 a um teste de habilidade em que falhou. Usos = proficiência por descanso longo. Pode entregá-lo a outra criatura.' }
    ] },
  { id: 'invocacoes', name: 'Invocações Místicas', lvl: 2,
    counts: [0, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8],
    options: [
      // ---- PHB ----
      { n: 'Armadura de Sombras', en: 'Armor of Shadows', d: 'Conjura Mage Armor em si mesmo à vontade, sem gastar espaço nem componentes materiais.' },
      { n: 'Atolar a Mente', en: 'Mire the Mind', minLvl: 5, d: 'Conjura Slow uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Correntes de Carceri', en: 'Chains of Carceri', minLvl: 15, req: 'Pacto da Corrente', d: 'Conjura Hold Monster à vontade em celestiais, corruptores ou elementais, sem espaço nem componentes. Cada criatura só pode ser alvo de novo após um descanso longo seu.' },
      { n: 'Escultor da Carne', en: 'Sculptor of Flesh', minLvl: 7, d: 'Conjura Polymorph uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Fala Bestial', en: 'Beast Speech', d: 'Conjura Speak with Animals à vontade, sem gastar espaço.' },
      { n: 'Influência Sedutora', en: 'Beguiling Influence', d: 'Ganha proficiência nas perícias Enganação e Persuasão.' },
      { n: 'Lacaios do Caos', en: 'Minions of Chaos', minLvl: 9, d: 'Conjura Conjure Elemental uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Ladrão dos Cinco Destinos', en: 'Thief of Five Fates', d: 'Conjura Bane uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Lâmina Sedenta', en: 'Thirsting Blade', minLvl: 5, req: 'Pacto da Lâmina', d: 'Ataca duas vezes, em vez de uma, com a arma de pacto ao usar a ação Atacar.' },
      { n: 'Lança Mística', en: 'Eldritch Spear', req: 'Truque Eldritch Blast', d: 'O alcance do seu Eldritch Blast passa a ser de 90 m.' },
      { n: 'Livro de Segredos Antigos', en: 'Book of Ancient Secrets', req: 'Pacto do Tomo', d: 'Anota no Livro das Sombras 2 magias de 1º nível com a marca ritual, de qualquer classe, e as conjura como rituais. Pode copiar outros rituais que encontrar (2 h e 50 po por nível).' },
      { n: 'Máscara das Muitas Faces', en: 'Mask of Many Faces', d: 'Conjura Disguise Self à vontade, sem gastar espaço.' },
      { n: 'Mestre das Mil Formas', en: 'Master of Myriad Forms', minLvl: 15, d: 'Conjura Alter Self à vontade, sem gastar espaço.' },
      { n: 'Olhar de Duas Mentes', en: 'Gaze of Two Minds', d: 'Ação: toca um humanoide voluntário e percebe pelos sentidos dele até o fim do seu próximo turno (ação para manter), no mesmo plano. Fica cego e surdo ao próprio redor.' },
      { n: 'Olhos do Guardião das Runas', en: 'Eyes of the Rune Keeper', d: 'Consegue ler qualquer tipo de escrita.' },
      { n: 'Palavra Terrível', en: 'Dreadful Word', minLvl: 7, d: 'Conjura Confusion uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Passo Ascendente', en: 'Ascendant Step', minLvl: 9, d: 'Conjura Levitate em si mesmo à vontade, sem gastar espaço nem componentes materiais.' },
      { n: 'Rajada Agonizante', en: 'Agonizing Blast', req: 'Truque Eldritch Blast', d: 'Soma o mod. CAR ao dano de cada raio do Eldritch Blast que acertar.' },
      { n: 'Rajada Repulsora', en: 'Repelling Blast', req: 'Truque Eldritch Blast', d: 'Cada raio do Eldritch Blast que acertar pode empurrar a criatura até 3 m em linha reta para longe de você.' },
      { n: 'Salto Sobrenatural', en: 'Otherworldly Leap', minLvl: 9, d: 'Conjura Jump em si mesmo à vontade, sem gastar espaço nem componentes materiais.' },
      { n: 'Sinal de Mau Agouro', en: 'Sign of Ill Omen', minLvl: 5, d: 'Conjura Bestow Curse uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Sorvedor de Vida', en: 'Lifedrinker', minLvl: 12, req: 'Pacto da Lâmina', d: 'Ao acertar com a arma de pacto, causa dano necrótico extra igual ao mod. CAR (mín. 1).' },
      { n: 'Sussurros do Túmulo', en: 'Whispers of the Grave', minLvl: 9, d: 'Conjura Speak with Dead à vontade, sem gastar espaço.' },
      { n: 'Sussurros Enfeitiçantes', en: 'Bewitching Whispers', minLvl: 7, d: 'Conjura Compulsion uma vez por descanso longo, usando um espaço de magia de bruxo.' },
      { n: 'Uno com as Sombras', en: 'One with Shadows', minLvl: 5, d: 'Em penumbra ou escuridão, usa a ação para ficar invisível até se mover ou realizar uma ação ou reação.' },
      { n: 'Vigor Abissal', en: 'Fiendish Vigor', d: 'Conjura False Life em si mesmo à vontade, como magia de 1º nível, sem gastar espaço nem componentes materiais.' },
      { n: 'Visão da Bruxa', en: 'Witch Sight', minLvl: 15, d: 'Vê a forma verdadeira de metamorfos e de criaturas ocultas por ilusão ou transmutação a até 9 m, se estiverem na sua linha de visão.' },
      { n: 'Visão Diabólica', en: 'Devil\'s Sight', d: 'Enxerga normalmente na escuridão, mágica ou não, a até 36 m.' },
      { n: 'Visão Mística', en: 'Eldritch Sight', d: 'Conjura Detect Magic à vontade, sem gastar espaço.' },
      { n: 'Visões de Reinos Distantes', en: 'Visions of Distant Realms', minLvl: 15, d: 'Conjura Arcane Eye à vontade, sem gastar espaço.' },
      { n: 'Visões Nebulosas', en: 'Misty Visions', d: 'Conjura Silent Image à vontade, sem gastar espaço nem componentes materiais.' },
      { n: 'Voz do Mestre das Correntes', en: 'Voice of the Chain Master', req: 'Pacto da Corrente', d: 'Comunica-se por telepatia com o familiar, percebe pelos sentidos dele e fala através dele com a sua voz, a qualquer distância no mesmo plano.' },
      // ---- XGtE ----
      { n: 'Arma de Pacto Aprimorada', en: 'Improved Pact Weapon', src: 'XGtE', req: 'Pacto da Lâmina', d: 'A arma de pacto serve de foco e ganha +1 no ataque e no dano (se já não tiver bônus mágico). Pode ser arco curto, arco longo, besta leve ou besta pesada.' },
      { n: 'Aspecto da Lua', en: 'Aspect of the Moon', src: 'XGtE', req: 'Pacto do Tomo', d: 'Não precisa dormir e não pode ser posto para dormir. No descanso longo, pode passar as 8 horas em atividade leve, como ler o Livro das Sombras ou vigiar.' },
      { n: 'Dádiva das Profundezas', en: 'Gift of the Depths', src: 'XGtE', minLvl: 5, d: 'Respira debaixo da água e ganha natação igual ao deslocamento. Conjura Water Breathing uma vez por descanso longo sem gastar espaço.' },
      { n: 'Dádiva dos Eternos', en: 'Gift of the Ever-Living Ones', src: 'XGtE', req: 'Pacto da Corrente', d: 'Sempre que recuperar PV com o familiar a até 30 m, os dados de cura assumem o valor máximo.' },
      { n: 'Fuga do Trapaceiro', en: 'Trickster\'s Escape', src: 'XGtE', minLvl: 7, d: 'Conjura Freedom of Movement em si mesmo uma vez por descanso longo, sem gastar espaço.' },
      { n: 'Garra de Hadar', en: 'Grasp of Hadar', src: 'XGtE', req: 'Truque Eldritch Blast', d: 'Uma vez por turno, ao acertar uma criatura com Eldritch Blast, pode puxá-la até 3 m em linha reta na sua direção.' },
      { n: 'Golpe Místico', en: 'Eldritch Smite', src: 'XGtE', minLvl: 5, req: 'Pacto da Lâmina', d: '1×/turno, ao acertar com a arma de pacto, gasta um espaço de bruxo: +1d8 de energia, mais 1d8 por nível do espaço; derruba o alvo se for Enorme ou menor.' },
      { n: 'Lança da Letargia', en: 'Lance of Lethargy', src: 'XGtE', req: 'Truque Eldritch Blast', d: 'Uma vez por turno, ao acertar uma criatura com Eldritch Blast, reduz o deslocamento dela em 3 m até o fim do seu próximo turno.' },
      { n: 'Maldição Enlouquecedora', en: 'Maddening Hex', src: 'XGtE', minLvl: 5, req: 'Magia Hex ou característica de bruxo que amaldiçoa', d: 'Ação bônus: o alvo amaldiçoado por você a até 9 m e criaturas à sua escolha a 1,5 m dele sofrem dano psíquico igual ao mod. CAR (mín. 1).' },
      { n: 'Maldição Implacável', en: 'Relentless Hex', src: 'XGtE', minLvl: 7, req: 'Magia Hex ou característica de bruxo que amaldiçoa', d: 'Ação bônus: teletransporta-se até 9 m para um espaço desocupado visível a até 1,5 m do alvo amaldiçoado por você.' },
      { n: 'Manto de Moscas', en: 'Cloak of Flies', src: 'XGtE', minLvl: 5, d: 'Ação bônus: aura de 1,5 m; vantagem em Intimidação, desvantagem nos outros testes de CAR; quem começa o turno nela sofre mod. CAR de veneno. 1×/descanso curto.' },
      { n: 'Mortalha de Sombra', en: 'Shroud of Shadow', src: 'XGtE', minLvl: 15, d: 'Conjura Invisibility à vontade, sem gastar espaço.' },
      { n: 'Olhar Fantasmagórico', en: 'Ghostly Gaze', src: 'XGtE', minLvl: 7, d: 'Ação: por 1 min (concentração) enxerga através de objetos sólidos a até 9 m, com visão no escuro nesse alcance. Uma vez por descanso curto ou longo.' },
      { n: 'Tumba de Levistus', en: 'Tomb of Levistus', src: 'XGtE', minLvl: 5, d: 'Reação ao sofrer dano: 10 PV temporários por nível de bruxo; até o fim do seu próximo turno fica vulnerável a fogo, incapacitado e com deslocamento 0. 1×/descanso curto.' },
      // ---- TCoE ----
      { n: 'Dádiva dos Protetores', en: 'Gift of the Protectors', src: 'TCoE', minLvl: 9, req: 'Pacto do Tomo', d: 'Até proficiência criaturas assinam uma página do livro. Quando uma delas cai a 0 PV sem morrer, fica com 1 PV. Uma vez por descanso longo.' },
      { n: 'Escriba Distante', en: 'Far Scribe', src: 'TCoE', minLvl: 5, req: 'Pacto do Tomo', d: 'Até proficiência criaturas assinam uma página do livro. Você conjura Sending para qualquer uma delas sem gastar espaço nem componentes materiais.' },
      { n: 'Investidura do Mestre das Correntes', en: 'Investment of the Chain Master', src: 'TCoE', req: 'Pacto da Corrente', d: 'Familiar ganha voo ou natação de 12 m, ataques mágicos e usa sua CD de magia. Ação bônus: manda-o atacar. Reação: dá a ele resistência ao dano que sofreu.' },
      { n: 'Mente Mística', en: 'Eldritch Mind', src: 'TCoE', d: 'Vantagem nas resistências de Constituição para manter a concentração em magias.' },
      { n: 'Proteção do Talismã', en: 'Protection of the Talisman', src: 'TCoE', minLvl: 7, req: 'Pacto do Talismã', d: 'Quem usa o talismã pode somar 1d4 a uma resistência em que falhou. Usos = proficiência por descanso longo.' },
      { n: 'Repreensão do Talismã', en: 'Rebuke of the Talisman', src: 'TCoE', req: 'Pacto do Talismã', d: 'Reação quando quem usa o talismã é atingido por um atacante visível a até 9 m de você: causa proficiência de dano psíquico e o empurra até 3 m.' },
      { n: 'Servidão Imortal', en: 'Undying Servitude', src: 'TCoE', minLvl: 5, d: 'Conjura Animate Dead uma vez por descanso longo, sem gastar espaço.' },
      { n: 'Vínculo do Talismã', en: 'Bond of the Talisman', src: 'TCoE', minLvl: 12, req: 'Pacto do Talismã', d: 'Ação: você se teletransporta para junto de quem usa o talismã, ou essa criatura para junto de você (mesmo plano). Usos = proficiência por descanso longo.' }
    ] }
];

// ============================================================== MAGO ============================================================
SUBCLASSES.mago = [
  { id: 'abjuracao', name: 'Escola de Abjuração', en: 'School of Abjuration', src: 'PHB',
    desc: 'Especialista em magias de proteção, banimento e anulação.',
    features: {
      2: [['Abjuração Instruída', 'Copiar magias de abjuração para o grimório custa metade do ouro e do tempo.'],
          ['Proteção Arcana', 'Ao conjurar abjuração de 1º+, cria uma proteção com PV = 2 × nível de mago + mod. INT que absorve o dano que você sofre (1×/descanso longo). Abjurações de 1º+ recarregam 2 × nível da magia.']],
      6: [['Proteção Projetada', 'Reação quando uma criatura visível a até 9 m sofre dano: sua Proteção Arcana absorve esse dano no lugar dela.']],
      10: [['Abjuração Aprimorada', 'Soma o bônus de proficiência aos testes de habilidade exigidos por magias de abjuração (como Counterspell e Dispel Magic).']],
      14: [['Resistência a Magia', 'Vantagem em resistências contra magias e resistência ao dano causado por magias.']]
    },
    resources: [{ n: 'Criar Proteção Arcana', max: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }],
    extras: [{ label: 'PV da Proteção Arcana', v: ['—', '4 + INT', '6 + INT', '8 + INT', '10 + INT', '12 + INT', '14 + INT', '16 + INT', '18 + INT', '20 + INT', '22 + INT', '24 + INT', '26 + INT', '28 + INT', '30 + INT', '32 + INT', '34 + INT', '36 + INT', '38 + INT', '40 + INT'] }] },

  { id: 'adivinhacao', name: 'Escola de Adivinhação', en: 'School of Divination', src: 'PHB',
    desc: 'Vidente que enxerga o futuro e substitui jogadas pelos seus presságios.',
    features: {
      2: [['Adivinhação Instruída', 'Copiar magias de adivinhação para o grimório custa metade do ouro e do tempo.'],
          ['Portento', 'Após um descanso longo, role 2d20 e guarde os resultados. Antes de um ataque, teste ou resistência seu ou de criatura visível, substitua a rolagem por um deles (1 por turno).']],
      6: [['Adivinhação Especialista', 'Ao conjurar adivinhação de 2º nível ou superior com um espaço, recupera um espaço gasto de nível menor que o da magia (máximo 5º nível).']],
      10: [['O Terceiro Olho', 'Ação: até o próximo descanso, ganha um: visão no escuro 18 m, ver o Plano Etéreo a 18 m, ler qualquer idioma ou ver criaturas invisíveis a 3 m. 1×/descanso curto.']],
      14: [['Portento Maior', 'Rola 3d20 para o Portento, em vez de 2.']]
    },
    resources: [{ n: 'Portento (d20 guardados)', max: [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3], rest: 'longo' },
                { n: 'O Terceiro Olho', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'conjuracao', name: 'Escola de Conjuração', en: 'School of Conjuration', src: 'PHB',
    desc: 'Invocador que cria objetos, convoca criaturas e se teletransporta.',
    features: {
      2: [['Conjuração Instruída', 'Copiar magias de conjuração para o grimório custa metade do ouro e do tempo.'],
          ['Conjuração Menor', 'Ação: conjura a até 3 m um objeto inanimado não mágico que já viu (até 90 cm de lado e 5 kg). Brilha fracamente e some em 1 hora, ao sofrer dano ou se usar de novo.']],
      6: [['Transposição Benigna', 'Ação: teletransporta-se até 9 m, ou troca de lugar com uma criatura Pequena ou Média voluntária. 1×/descanso longo, ou recarrega ao conjurar conjuração de 1º+.']],
      10: [['Conjuração Focada', 'Sofrer dano não quebra sua concentração em magias de conjuração.']],
      14: [['Invocações Duráveis', 'Toda criatura que você invoca ou cria com uma magia de conjuração recebe 30 PV temporários.']]
    },
    resources: [{ n: 'Transposição Benigna', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'encantamento', name: 'Escola de Encantamento', en: 'School of Enchantment', src: 'PHB',
    desc: 'Manipulador de mentes que fascina, desvia ataques e apaga memórias.',
    features: {
      2: [['Encantamento Instruído', 'Copiar magias de encantamento para o grimório custa metade do ouro e do tempo.'],
          ['Olhar Hipnótico', 'Ação: criatura a 1,5 m faz resistência de SAB ou fica enfeitiçada, incapacitada e com deslocamento 0 até o fim do seu próximo turno (ação para manter). 1×/descanso longo por criatura.']],
      6: [['Charme Instintivo', 'Reação quando uma criatura a até 9 m o ataca: ela faz resistência de SAB ou desvia o ataque para a criatura mais próxima no alcance. Se passar, fica imune até o seu descanso longo.']],
      10: [['Encantamento Dividido', 'Ao conjurar uma magia de encantamento de 1º nível ou superior que tenha um único alvo, pode escolher um segundo alvo.']],
      14: [['Alterar Memórias', 'Um alvo enfeitiçado por seu encantamento não percebe o feitiço. Ação: ele faz resistência de INT ou esquece até 1 + mod. CAR horas (mín. 1) do tempo em que esteve enfeitiçado.']]
    } },

  { id: 'evocacao', name: 'Escola de Evocação', en: 'School of Evocation', src: 'SRD',
    desc: 'Mestre das magias de energia destrutiva, capaz de poupar aliados das explosões.',
    features: {
      2: [['Evocação Instruída', 'Copiar magias de evocação para o grimório custa metade do ouro e do tempo.'],
          ['Esculpir Magias', 'Ao conjurar uma evocação, escolhe 1 + nível da magia criaturas: elas passam automaticamente na resistência e não sofrem dano se sofreriam metade.']],
      6: [['Truque Potente', 'Seus truques de dano causam metade do dano (sem efeitos adicionais) mesmo quando o alvo passa na resistência.']],
      10: [['Evocação Potencializada', 'Soma o mod. INT a uma rolagem de dano de qualquer magia de evocação de mago que conjurar.']],
      14: [['Sobrecarga', 'Maximiza o dano de uma magia de mago de 1º a 5º nível. A partir do 2º uso antes de um descanso longo, sofre 2d12 necrótico por nível da magia (+1d12 por nível a cada uso extra).']]
    } },

  { id: 'ilusao', name: 'Escola de Ilusão', en: 'School of Illusion', src: 'PHB',
    desc: 'Ilusionista que molda imagens falsas e, no auge, as torna parcialmente reais.',
    spells: { 2: ['Minor Illusion'] },
    features: {
      2: [['Ilusão Instruída', 'Copiar magias de ilusão para o grimório custa metade do ouro e do tempo.'],
          ['Ilusão Menor Aprimorada', 'Aprende Minor Illusion (ou outro truque de mago, se já a conhecer); não conta no limite. Ao conjurá-la, cria som e imagem na mesma conjuração.']],
      6: [['Ilusões Maleáveis', 'Ação: muda a natureza de uma ilusão sua com duração de 1 minuto ou mais, desde que possa vê-la.']],
      10: [['Eu Ilusório', 'Reação ao ser alvo de uma jogada de ataque: uma duplicata ilusória faz o ataque errar automaticamente. Uma vez por descanso curto ou longo.']],
      14: [['Realidade Ilusória', 'Ao conjurar ilusão de 1º+, ação bônus enquanto ela durar: torna real por 1 min um objeto inanimado e não mágico da ilusão. Não pode causar dano direto.']]
    },
    resources: [{ n: 'Eu Ilusório', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'necromancia', name: 'Escola de Necromancia', en: 'School of Necromancy', src: 'PHB',
    desc: 'Manipulador das forças da vida e da morte, com servos mortos-vivos mais fortes.',
    spells: { 6: ['Animate Dead'] },
    features: {
      2: [['Necromancia Instruída', 'Copiar magias de necromancia para o grimório custa metade do ouro e do tempo.'],
          ['Colheita Sinistra', '1×/turno, ao matar criatura com magia de 1º+: recupera 2 × nível da magia em PV (3 × se for necromancia). Não funciona contra constructos e mortos-vivos.']],
      6: [['Servos Mortos-Vivos', 'Adiciona Animate Dead ao grimório e anima um corpo a mais com ela. Mortos-vivos criados por sua necromancia ganham + nível de mago em PV máx. e + proficiência no dano de arma.']],
      10: [['Habituado à Morte-Viva', 'Resistência a dano necrótico e seu máximo de PV não pode ser reduzido.']],
      14: [['Comandar Mortos-Vivos', 'Ação: morto-vivo a até 18 m faz resistência de CAR contra sua CD ou passa a obedecê-lo. INT 8+ tem vantagem; INT 12+ repete a resistência a cada hora.']]
    } },

  { id: 'transmutacao', name: 'Escola de Transmutação', en: 'School of Transmutation', src: 'PHB',
    desc: 'Alquimista arcano que altera a matéria e guarda poder numa pedra de transmutador.',
    spells: { 10: ['Polymorph'] },
    features: {
      2: [['Transmutação Instruída', 'Copiar magias de transmutação para o grimório custa metade do ouro e do tempo.'],
          ['Alquimia Menor', '10 min por cubo de 30 cm: transforma um objeto de madeira, pedra, ferro, cobre ou prata em outro desses materiais por 1 hora (concentração).']],
      6: [['Pedra do Transmutador', 'Em 8 horas cria uma pedra que dá um benefício a quem a portar (veja as opções). Pode trocar o benefício ao conjurar uma transmutação de 1º nível ou superior.']],
      10: [['Metamorfo', 'Adiciona Polymorph ao grimório. Conjura-a sem espaço, só em si mesmo, virando uma fera de ND 1 ou menor. Uma vez por descanso curto ou longo.']],
      14: [['Mestre Transmutador', 'Ação: consome a pedra para um efeito: transmutar um objeto não mágico (cubo de 1,5 m); curar todos os PV, maldições, doenças e venenos; Raise Dead sem espaço; ou rejuvenescer 3d10 anos.']]
    },
    choices: [{ id: 'pedra_transmutador', name: 'Pedra do Transmutador', lvl: 6,
      counts: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      options: [
        { n: 'Visão no Escuro', d: 'O portador ganha visão no escuro de 18 m.' },
        { n: 'Velocidade', d: 'O deslocamento do portador aumenta em 3 m enquanto não estiver sobrecarregado.' },
        { n: 'Constituição', d: 'O portador ganha proficiência em resistências de Constituição.' },
        { n: 'Resistência Elemental', d: 'O portador ganha resistência a ácido, frio, fogo, elétrico ou trovejante (escolhido ao selecionar o benefício).' }] }],
    resources: [{ n: 'Metamorfo', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'magia_guerra', name: 'Magia de Guerra', en: 'War Magic', src: 'XGtE',
    desc: 'Mago de batalha que mistura evocação e abjuração para atacar e se defender.',
    initBonus: 'int',
    features: {
      2: [['Deflexão Arcana', 'Reação ao ser atingido por ataque ou falhar numa resistência: +2 na CA contra o ataque ou +4 na resistência. Até o fim do seu próximo turno, só pode conjurar truques.'],
          ['Perspicácia Tática', 'Soma o mod. INT às jogadas de iniciativa.']],
      6: [['Surto de Poder', 'Guarda surtos (máx. = mod. INT; começa com 1 após descanso longo; +1 ao anular magia com Counterspell ou Dispel Magic). 1×/turno gasta um: + metade do nível de mago em dano de energia numa magia.']],
      10: [['Magia Durável', 'Enquanto mantém concentração numa magia, tem +2 na CA e em todas as resistências.']],
      14: [['Véu Defletor', 'Ao usar a Deflexão Arcana, até 3 criaturas à escolha a até 18 m sofrem dano de energia igual à metade do nível de mago.']]
    },
    resources: [{ n: 'Surtos de Poder (volta a 1 no descanso longo)', max: 'int', rest: 'longo', lvl: 6 }],
    extras: [{ label: 'Dano do Surto de Poder', v: ['—', '—', '—', '—', '—', '3', '3', '4', '4', '5', '5', '6', '6', '7', '7', '8', '8', '9', '9', '10'] }] },

  { id: 'lamina_cantante', name: 'Lâmina Cantante', en: 'Bladesinging', src: 'TCoE',
    desc: 'Tradição élfica que une esgrima, dança e magia num estilo de combate ágil.',
    armor: ['leve'], skills: { fixed: ['atuacao'], lvl: 2 },
    features: {
      2: [['Treinamento em Guerra e Canção', 'Proficiência com armaduras leves, com um tipo de arma corpo a corpo de uma mão à escolha e na perícia Atuação.'],
          ['Canção da Lâmina', 'Ação bônus, 1 min, sem armadura média/pesada, escudo ou arma em duas mãos: + mod. INT na CA e na concentração, +3 m de deslocamento, vantagem em Acrobacia. Usos = proficiência/descanso longo.']],
      6: [['Ataque Extra', 'Ataca duas vezes ao usar a ação Atacar; pode substituir um desses ataques pela conjuração de um truque.']],
      10: [['Canção de Defesa', 'Durante a Canção da Lâmina, reação ao sofrer dano: gasta um espaço de magia e reduz o dano em 5 × o nível do espaço.']],
      14: [['Canção da Vitória', 'Durante a Canção da Lâmina, soma o mod. INT (mín. +1) ao dano dos ataques corpo a corpo com arma.']]
    },
    resources: [{ n: 'Canção da Lâmina', max: 'pb', rest: 'longo' }] },

  { id: 'ordem_escribas', name: 'Ordem dos Escribas', en: 'Order of Scribes', src: 'TCoE',
    desc: 'Mago erudito cujo grimório desperto ganha consciência e conjura à distância.',
    features: {
      2: [['Pena Mágica', 'Ação bônus: cria uma pena mágica que dispensa tinta. Com ela, copiar uma magia leva 2 min por nível. Pode apagar o que escreveu com ela (ação bônus, a 1,5 m).'],
          ['Grimório Desperto', 'O grimório é um foco arcano. Ao conjurar com espaço, pode trocar o tipo de dano pelo de outra magia do grimório do mesmo nível. 1×/descanso longo, conjura um ritual no tempo normal da magia.']],
      6: [['Mente Manifesta', 'Ação bônus: projeta a mente do grimório a até 18 m (move 9 m com ação bônus); vê e ouve por ela e pode conjurar a partir dela proficiência vezes por dia. 1×/descanso longo ou gastando um espaço.']],
      10: [['Escriba Mestre', 'Após um descanso longo, cria um pergaminho de uma magia de 1º ou 2º nível do grimório, conjurada 1 nível acima; só você usa e ele some no próximo descanso. Criar pergaminhos custa metade.']],
      14: [['Uno com a Palavra', 'Vantagem em Arcanismo. Reação ao sofrer dano com a Mente Manifesta ativa: anula o dano, mas perde 3d6 níveis de magias do grimório por 1d6 descansos longos. 1×/descanso longo.']]
    },
    resources: [{ n: 'Ritual rápido (Grimório Desperto)', max: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Mente Manifesta', max: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' },
                { n: 'Conjurar pela Mente Manifesta', max: [0, 0, 0, 0, 0, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6], rest: 'longo' },
                { n: 'Uno com a Palavra', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] },

  { id: 'cronurgia', name: 'Magia de Cronurgia', en: 'Chronurgy Magic', src: 'EGtW',
    desc: 'Mago dunamântico que dobra o fluxo do tempo e as probabilidades.',
    initBonus: 'int',
    features: {
      2: [['Mudança Cronal', 'Reação: após você ou uma criatura visível a até 9 m fazer um ataque, teste ou resistência, força uma nova rolagem, que deve ser usada. Duas vezes por descanso longo.'],
          ['Consciência Temporal', 'Soma o mod. INT às jogadas de iniciativa.']],
      6: [['Estase Momentânea', 'Ação: criatura Grande ou menor a até 18 m faz resistência de CON ou fica incapacitada e com deslocamento 0 até o fim do seu próximo turno ou sofrer dano. Usos = mod. INT (mín. 1)/descanso longo.']],
      10: [['Suspensão Arcana', 'Ao conjurar magia de 4º nível ou menos (1 ação), guarda-a numa conta por 1 hora; quem a segura libera a magia com uma ação, usando seu ataque e CD. 1×/descanso curto.']],
      14: [['Convergência de Futuros', 'Reação: quando você ou uma criatura visível a até 18 m faz ataque, teste ou resistência, decide se o resultado é sucesso ou falha. Ganha 1 nível de exaustão, que só sai com descanso longo.']]
    },
    resources: [{ n: 'Mudança Cronal', max: [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], rest: 'longo' },
                { n: 'Estase Momentânea', max: 'int', rest: 'longo', lvl: 6 },
                { n: 'Suspensão Arcana', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], rest: 'curto' }] },

  { id: 'graviturgia', name: 'Magia de Graviturgia', en: 'Graviturgy Magic', src: 'EGtW',
    desc: 'Mago dunamântico que manipula a gravidade, o peso e a queda das coisas.',
    features: {
      2: [['Ajustar Densidade', 'Ação: altera o peso de objeto ou criatura Grande ou menor (Enorme no 10º) a até 9 m por 1 min (concentração). Metade: +3 m de deslocamento, salto em dobro, desvantagem em FOR. Dobro: −3 m, vantagem em FOR.']],
      6: [['Poço Gravitacional', 'Ao conjurar uma magia numa criatura, pode movê-la 1,5 m para um espaço desocupado, se ela for voluntária, for atingida pelo ataque ou falhar na resistência.']],
      10: [['Atração Violenta', 'Reação: +1d10 no dano de arma de uma criatura a até 18 m que acertou um ataque, ou +2d10 no dano de queda de uma criatura a até 18 m. Usos = mod. INT (mín. 1) por descanso longo.']],
      14: [['Horizonte de Eventos', 'Ação, 1 min (concentração), aura de 9 m: hostis que começam o turno nela fazem resistência de FOR: 2d10 de energia e deslocamento 0; se passarem, metade e movimento custa o triplo. 1×/descanso longo ou espaço de 3º+.']]
    },
    resources: [{ n: 'Atração Violenta', max: 'int', rest: 'longo', lvl: 10 },
                { n: 'Horizonte de Eventos', max: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], rest: 'longo' }] }
];
