// Subclasses — parte A: Bárbaro, Bardo, Clérigo e Druida.
// Formato descrito em docs/SCHEMA.md. Nomes de magia sempre em inglês nas listas.
(() => {
  // Auxiliares locais (geram arrays de 20 valores, um por nível de classe)
  const at = (n, v = 1) => Array.from({ length: 20 }, (_, i) => (i + 1 >= n ? v : 0));          // v a partir do nível n
  const pbAt = n => Array.from({ length: 20 }, (_, i) => (i + 1 >= n ? 2 + Math.floor(i / 4) : 0)); // bônus de proficiência a partir do nível n
  const col = f => Array.from({ length: 20 }, (_, i) => f(i + 1));                               // coluna de `extras`

  // =====================================================================================================
  // BÁRBARO — Caminho Primitivo (3º nível; características nos níveis 3, 6, 10 e 14)
  // =====================================================================================================
  SUBCLASSES.barbaro = [
    { id: 'furioso', name: 'Caminho do Furioso', en: 'Path of the Berserker', src: 'SRD',
      desc: 'Bárbaro que se entrega por completo à fúria, trocando exaustão por ataques extras.',
      features: {
        3: [['Frenesi', 'Ao entrar em fúria, pode entrar em frenesi: um ataque corpo a corpo com arma como ação bônus em cada turno seu. Quando a fúria termina, sofre 1 nível de exaustão.']],
        6: [['Fúria Inconsciente', 'Não pode ser enfeitiçado nem amedrontado enquanto estiver em fúria. Se já estava, o efeito fica suspenso até a fúria terminar.']],
        10: [['Presença Intimidante', 'Ação: uma criatura a até 9 m faz resistência de SAB (CD 8 + prof. + CAR) ou fica amedrontada até o fim do seu próximo turno. Pode gastar a ação nos turnos seguintes para manter.']],
        14: [['Retaliação', 'Quando sofre dano de uma criatura a até 1,5 m, pode usar a reação para fazer um ataque corpo a corpo com arma contra ela.']]
      } },

    { id: 'totemico', name: 'Caminho do Guerreiro Totêmico', en: 'Path of the Totem Warrior', src: 'PHB',
      desc: 'Bárbaro guiado por um espírito animal que lhe concede poderes sobrenaturais.',
      features: {
        3: [['Conselheiro Espiritual', 'Pode conjurar Sentido Bestial (Beast Sense) e Falar com Animais (Speak with Animals), mas apenas como rituais.'],
            ['Totem Espiritual', 'Escolha um animal totêmico e ganhe o benefício dele (veja a escolha). Você precisa fazer ou obter um objeto totêmico com partes do animal.']],
        6: [['Aspecto da Fera', 'Ganha um benefício permanente de um animal totêmico à escolha, que pode ser diferente do escolhido no 3º nível (veja a escolha).']],
        10: [['Andarilho Espiritual', 'Pode conjurar Comunhão com a Natureza (Commune with Nature) como ritual; um espírito do seu animal totêmico traz as informações.']],
        14: [['Sintonia Totêmica', 'Ganha um benefício mágico de um animal totêmico à escolha, igual ou diferente dos anteriores (veja a escolha).']]
      },
      choices: [
        { id: 'totem_espiritual', name: 'Totem Espiritual', lvl: 3, counts: at(3),
          options: [
            { n: 'Urso', d: 'Em fúria, tem resistência a todos os tipos de dano, exceto psíquico.' },
            { n: 'Águia', d: 'Em fúria e sem armadura pesada, ataques de oportunidade contra você têm desvantagem e você pode usar Disparada como ação bônus.' },
            { n: 'Lobo', d: 'Em fúria, seus aliados têm vantagem em ataques corpo a corpo contra criaturas hostis a até 1,5 m de você.' },
            { n: 'Alce (SCAG)', d: 'Em fúria e sem armadura pesada, seu deslocamento de caminhada aumenta em 4,5 m.' },
            { n: 'Tigre (SCAG)', d: 'Em fúria, soma 3 m ao seu salto em distância e 0,9 m ao seu salto em altura.' }
          ] },
        { id: 'aspecto_fera', name: 'Aspecto da Fera', lvl: 6, counts: at(6),
          options: [
            { n: 'Urso', d: 'Capacidade de carga dobrada e vantagem em testes de Força para empurrar, puxar, erguer ou quebrar objetos.' },
            { n: 'Águia', d: 'Enxerga a até 1,6 km sem dificuldade, distinguindo detalhes como se estivesse a 30 m. Penumbra não impõe desvantagem em Percepção.' },
            { n: 'Lobo', d: 'Pode rastrear criaturas viajando em ritmo rápido e mover-se furtivamente em ritmo normal.' },
            { n: 'Alce (SCAG)', d: 'Montado ou a pé, dobra o ritmo de viagem seu e de até 10 companheiros a até 18 m, enquanto você não estiver incapacitado.' },
            { n: 'Tigre (SCAG)', d: 'Ganha proficiência em duas perícias dentre Atletismo, Acrobacia, Furtividade e Sobrevivência.' }
          ] },
        { id: 'sintonia_totemica', name: 'Sintonia Totêmica', lvl: 14, counts: at(14),
          options: [
            { n: 'Urso', d: 'Em fúria, criaturas hostis a até 1,5 m têm desvantagem em ataques contra alvos que não sejam você. Não afeta quem não pode vê-lo/ouvi-lo ou é imune a medo.' },
            { n: 'Águia', d: 'Em fúria, ganha deslocamento de voo igual ao de caminhada. Cai se terminar o turno no ar sem nada que o sustente.' },
            { n: 'Lobo', d: 'Em fúria, ao acertar um ataque corpo a corpo com arma, pode usar a ação bônus para derrubar o alvo, se ele for Grande ou menor.' },
            { n: 'Alce (SCAG)', d: 'Em fúria, ação bônus: atravessa o espaço de uma criatura Grande ou menor; ela faz resistência de FOR (CD 8 + prof. + FOR) ou cai e sofre 1d12 + FOR contundente.' },
            { n: 'Tigre (SCAG)', d: 'Em fúria, se mover ao menos 6 m em linha reta até um alvo Grande ou menor antes de atacá-lo corpo a corpo, pode fazer outro ataque corpo a corpo contra ele com a ação bônus.' }
          ] }
      ] },

    { id: 'guardiao_ancestral', name: 'Caminho do Guardião Ancestral', en: 'Path of the Ancestral Guardian', src: 'XGtE',
      desc: 'Bárbaro que invoca os espíritos de seus ancestrais para proteger os aliados.',
      features: {
        3: [['Protetores Ancestrais', 'Em fúria, a primeira criatura que você acertar no turno tem desvantagem em ataques contra outros alvos, e esses alvos têm resistência ao dano dela, até o início do seu próximo turno.']],
        6: [['Escudo Espiritual', 'Em fúria, reação quando uma criatura visível a até 9 m sofre dano: reduz o dano em 2d6 (3d6 no 10º nível, 4d6 no 14º).']],
        10: [['Consultar os Espíritos', 'Conjura Augúrio (Augury) ou Clarividência (Clairvoyance) sem espaço de magia nem componentes, usando Sabedoria. Uma vez por descanso curto ou longo.']],
        14: [['Ancestrais Vingativos', 'Quando o Escudo Espiritual reduz um dano, o atacante sofre dano de energia igual ao valor que foi prevenido.']]
      },
      resources: [{ n: 'Consultar os Espíritos', max: at(10), rest: 'curto' }],
      extras: [{ label: 'Escudo Espiritual', v: col(l => (l >= 14 ? '4d6' : l >= 10 ? '3d6' : l >= 6 ? '2d6' : '—')) }] },

    { id: 'arauto_tempestade', name: 'Caminho do Arauto da Tempestade', en: 'Path of the Storm Herald', src: 'XGtE',
      desc: 'Bárbaro cuja fúria gera uma aura mágica de deserto, mar ou tundra.',
      features: {
        3: [['Aura da Tempestade', 'Em fúria, emana uma aura de 3 m. O efeito do ambiente escolhido ativa ao entrar em fúria e de novo com a ação bônus em cada turno. CD 8 + prof. + CON. Pode trocar o ambiente ao subir de nível.']],
        6: [['Alma da Tempestade: Deserto', 'Resistência a fogo e ignora calor extremo. Ação: incendeia com o toque um objeto inflamável que não esteja sendo vestido ou carregado.'],
            ['Alma da Tempestade: Mar', 'Resistência a dano elétrico, respira debaixo d\'água e ganha deslocamento de natação de 9 m.'],
            ['Alma da Tempestade: Tundra', 'Resistência a frio e ignora frio extremo. Ação: congela por 1 minuto um cubo de água de 1,5 m de lado que toque (falha se houver criatura no cubo).']],
        10: [['Tempestade Protetora', 'Criaturas à sua escolha dentro da aura ganham a mesma resistência a dano que você recebe da Alma da Tempestade (fogo, elétrico ou frio).']],
        14: [['Tempestade Furiosa: Deserto', 'Reação quando uma criatura na aura acerta um ataque em você: ela faz resistência de DES ou sofre dano de fogo igual à metade do seu nível de bárbaro.'],
             ['Tempestade Furiosa: Mar', 'Reação ao acertar um ataque numa criatura dentro da aura: ela faz resistência de FOR ou cai no chão.'],
             ['Tempestade Furiosa: Tundra', 'Sempre que o efeito da aura ativa, escolha uma criatura visível nela: resistência de FOR ou o deslocamento dela cai a 0 até o início do seu próximo turno.']]
      },
      choices: [
        { id: 'ambiente_tempestade', name: 'Ambiente da Tempestade', lvl: 3, counts: at(3),
          options: [
            { n: 'Deserto', d: 'Aura: todas as outras criaturas na aura sofrem 2 de dano de fogo (3 no 5º nível, 4 no 10º, 5 no 15º, 6 no 20º).' },
            { n: 'Mar', d: 'Aura: uma criatura visível na aura faz resistência de DES: 1d6 de dano elétrico, ou metade se passar (2d6 no 10º nível, 3d6 no 15º, 4d6 no 20º).' },
            { n: 'Tundra', d: 'Aura: cada criatura à sua escolha na aura ganha 2 PV temporários (3 no 5º nível, 4 no 10º, 5 no 15º, 6 no 20º).' }
          ] }
      ],
      extras: [{ label: 'Aura (Deserto/Tundra · Mar)', v: col(l => (l < 3 ? '—' : (l >= 20 ? 6 : l >= 15 ? 5 : l >= 10 ? 4 : l >= 5 ? 3 : 2) + ' · ' + (l >= 20 ? 4 : l >= 15 ? 3 : l >= 10 ? 2 : 1) + 'd6')) }] },

    { id: 'fanatico', name: 'Caminho do Fanático', en: 'Path of the Zealot', src: 'XGtE',
      desc: 'Bárbaro movido por fervor divino, difícil de matar e fácil de trazer de volta.',
      features: {
        3: [['Fúria Divina', 'Em fúria, a primeira criatura que você acertar com arma em cada turno seu sofre +1d6 + metade do nível de bárbaro de dano necrótico ou radiante (tipo escolhido ao ganhar a característica).'],
            ['Guerreiro dos Deuses', 'Magias que restauram sua vida (não mortos-vivos), como Revivificar, não exigem componentes materiais quando conjuradas em você.']],
        6: [['Foco Fanático', 'Se falhar numa resistência enquanto estiver em fúria, pode rolar de novo e deve usar o novo resultado. Uma vez por fúria.']],
        10: [['Presença Zelosa', 'Ação bônus: até 10 outras criaturas à escolha a até 18 m que o ouçam ganham vantagem em ataques e resistências até o início do seu próximo turno. Uma vez por descanso longo.']],
        14: [['Fúria Além da Morte', 'Em fúria, chegar a 0 PV não o deixa inconsciente. Ainda faz testes contra a morte e sofre os efeitos de dano a 0 PV, mas só morre quando a fúria termina, se ainda estiver com 0 PV.']]
      },
      resources: [{ n: 'Presença Zelosa', max: at(10), rest: 'longo' }],
      extras: [{ label: 'Fúria Divina', v: col(l => (l >= 3 ? '1d6+' + Math.floor(l / 2) : '—')) }] },

    { id: 'fera', name: 'Caminho da Fera', en: 'Path of the Beast', src: 'TCoE',
      desc: 'Bárbaro cuja fúria manifesta armas naturais e adaptações bestiais.',
      features: {
        3: [['Forma da Fera', 'Ao entrar em fúria, escolha uma arma natural (mordida, garras ou cauda) que dura até a fúria acabar. Conta como arma simples corpo a corpo e usa Força no ataque e no dano.'],
            ['Forma da Fera: Mordida', '1d8 perfurante. Uma vez por turno seu, ao acertar com a mordida estando com menos da metade dos PV, recupera PV iguais ao bônus de proficiência.'],
            ['Forma da Fera: Garras', '1d6 cortante em cada mão. Uma vez por turno, ao atacar com uma garra usando a ação de Ataque, faz um ataque de garra adicional como parte da mesma ação.'],
            ['Forma da Fera: Cauda', '1d8 perfurante, com alcance. Reação quando uma criatura visível a até 3 m acerta um ataque em você: soma 1d8 à sua CA contra esse ataque, podendo fazê-lo errar.']],
        6: [['Alma Bestial', 'Armas naturais contam como mágicas. Após cada descanso, escolha: natação igual à caminhada e respirar na água; escalada igual à caminhada, inclusive em tetos; ou saltos ampliados por um teste de Atletismo.']],
        10: [['Fúria Contagiante', 'Ao acertar com arma natural em fúria, o alvo faz resistência de SAB (CD 8 + prof. + CON) ou, à sua escolha, usa a reação para atacar outra criatura ou sofre 2d12 psíquico. Usos = prof. por descanso longo.']],
        14: [['Chamado da Caçada', 'Ao entrar em fúria, escolha até mod. CON criaturas a até 9 m: você ganha 5 PV temporários por criatura e cada uma soma 1d6 ao dano de um ataque por turno até a fúria acabar. Usos = prof. por descanso longo.']]
      },
      resources: [{ n: 'Fúria Contagiante', max: pbAt(10), rest: 'longo' }, { n: 'Chamado da Caçada', max: pbAt(14), rest: 'longo' }] },

    { id: 'magia_selvagem', name: 'Caminho da Magia Selvagem', en: 'Path of Wild Magic', src: 'TCoE',
      desc: 'Bárbaro cuja fúria libera surtos imprevisíveis de magia selvagem.',
      features: {
        3: [['Percepção Mágica', 'Ação: até o fim do seu próximo turno, sabe a localização de magias e itens mágicos a até 18 m sem cobertura total e a escola de magia de cada um. Usos = prof. por descanso longo.'],
            ['Surto Selvagem', 'Ao entrar em fúria, role 1d8 na tabela de Magia Selvagem (abaixo) para um efeito mágico. Resistências usam CD 8 + prof. + CON.'],
            ['Surto Selvagem: 1 e 2', '1: criaturas à escolha a até 9 m fazem CON ou sofrem 1d12 necrótico; você ganha 1d12 PV temporários. 2: teleporta-se até 9 m; em fúria, pode repetir com a ação bônus em cada turno.'],
            ['Surto Selvagem: 3 e 4', '3: um espírito surge a 1,5 m de criatura a até 9 m e explode no fim do turno (DES ou 1d6 energia a 1,5 m); repete com ação bônus. 4: sua arma causa dano de energia e ganha leve e arremesso (6/18 m), voltando à mão.'],
            ['Surto Selvagem: 5 e 6', '5: até a fúria acabar, quem acertar um ataque em você sofre 1d6 de energia. 6: até a fúria acabar, você e aliados a até 3 m recebem +1 na CA.'],
            ['Surto Selvagem: 7 e 8', '7: o chão a até 4,5 m de você vira terreno difícil para inimigos. 8: uma criatura a até 9 m faz CON ou sofre 1d6 radiante e fica cega até o início do seu próximo turno; repete com ação bônus.']],
        6: [['Magia Fortalecedora', 'Ação: toca uma criatura. Por 10 min ela soma 1d3 a ataques e testes de habilidade; ou ela recupera um espaço de magia de nível igual a 1d3 ou menor (1×/descanso longo por criatura). Usos = prof. por descanso longo.']],
        10: [['Reação Instável', 'Em fúria, logo após sofrer dano ou falhar numa resistência, pode usar a reação para rolar de novo na tabela de Magia Selvagem e substituir o efeito atual.']],
        14: [['Surto Controlado', 'Ao rolar na tabela de Magia Selvagem, role dois dados e escolha qual usar. Se os dois derem o mesmo número, escolha qualquer efeito da tabela.']]
      },
      resources: [{ n: 'Percepção Mágica', max: pbAt(3), rest: 'longo' }, { n: 'Magia Fortalecedora', max: pbAt(6), rest: 'longo' }] },

    { id: 'furioso_batalha', name: 'Caminho do Furioso de Batalha', en: 'Path of the Battlerager', src: 'SCAG',
      desc: 'Bárbaro anão que luta coberto por uma armadura de espinhos.',
      features: {
        3: [['Restrição: Apenas Anões', 'Nos Reinos Esquecidos, só anões seguem este caminho. O Mestre pode remover a restrição.'],
            ['Armadura do Furioso', 'Pode usar armadura de espinhos como arma. Em fúria, ação bônus: ataque corpo a corpo com os espinhos (1d4 + FOR perfurante). Ao agarrar uma criatura com sucesso, ela sofre 3 de dano perfurante.']],
        6: [['Abandono Imprudente', 'Ao usar Ataque Descuidado em fúria, ganha PV temporários iguais ao mod. CON (mínimo 1). Eles somem quando a fúria termina.']],
        10: [['Investida do Furioso', 'Em fúria, pode usar a ação de Disparada como ação bônus.']],
        14: [['Retribuição Espinhosa', 'Quando uma criatura a até 1,5 m acerta um ataque corpo a corpo em você, ela sofre 3 de dano perfurante, se você estiver em fúria, não incapacitado e usando armadura de espinhos.']]
      } }
  ];

  // =====================================================================================================
  // BARDO — Colégio de Bardo (3º nível; características nos níveis 3, 6 e 14)
  // =====================================================================================================
  SUBCLASSES.bardo = [
    { id: 'conhecimento', name: 'Colégio do Conhecimento', en: 'College of Lore', src: 'SRD',
      desc: 'Bardo erudito que acumula perícias, segredos mágicos e palavras afiadas.',
      features: {
        3: [['Proficiências Bônus', 'Ganha proficiência em 3 perícias à sua escolha.'],
            ['Palavras Cortantes', 'Reação quando uma criatura visível a até 18 m faz ataque, teste de habilidade ou dano: gasta uma Inspiração de Bardo e subtrai o dado do resultado. Não afeta quem não pode ouvi-lo ou é imune a encanto.']],
        6: [['Segredos Mágicos Adicionais', 'Aprende 2 magias de qualquer classe, de nível que você possa conjurar (ou truques). Contam como magias de bardo e não entram no limite de magias conhecidas.']],
        14: [['Perícia Inigualável', 'Ao fazer um teste de habilidade, pode gastar uma Inspiração de Bardo e somar o dado ao resultado, depois de rolar e antes de saber se passou.']]
      },
      skills: { n: 3, from: 'any', lvl: 3 } },

    { id: 'bravura', name: 'Colégio da Bravura', en: 'College of Valor', src: 'PHB',
      desc: 'Bardo guerreiro que inspira aliados na linha de frente e luta ao lado deles.',
      features: {
        3: [['Proficiências Bônus', 'Ganha proficiência com armaduras médias, escudos e armas marciais.'],
            ['Inspiração em Combate', 'Quem tiver seu dado de Inspiração pode somá-lo ao dano de um ataque com arma, ou usar a reação ao ser atacado para somá-lo à CA contra aquele ataque, depois de ver a rolagem.']],
        6: [['Ataque Extra', 'Pode atacar duas vezes, em vez de uma, sempre que usar a ação de Ataque no seu turno.']],
        14: [['Magia de Batalha', 'Ao usar a ação para conjurar uma magia de bardo, pode fazer um ataque com arma como ação bônus.']]
      },
      armor: ['média'], shield: true, weapons: 'marcial' },

    { id: 'glamour', name: 'Colégio do Glamour', en: 'College of Glamour', src: 'XGtE',
      desc: 'Bardo tocado pela magia feérica, que fascina plateias e comanda com majestade.',
      features: {
        3: [['Manto de Inspiração', 'Ação bônus, gasta 1 Inspiração: até mod. CAR criaturas a até 18 m ganham 5 PV temporários (8 no 5º nível, 11 no 10º, 14 no 15º) e podem usar a reação para se mover sem provocar ataques de oportunidade.'],
            ['Atuação Fascinante', 'Após atuar por 1 min, até mod. CAR humanoides a até 18 m fazem resistência de SAB ou ficam enfeitiçados por 1 hora, idolatrando você. Quem passa não percebe. Uma vez por descanso curto ou longo.']],
        6: [['Manto de Majestade', 'Ação bônus: conjura Comando (Command) sem espaço e, por 1 min (concentração), pode repeti-lo como ação bônus em cada turno. Criaturas enfeitiçadas por você falham automaticamente. 1×/descanso longo.']],
        14: [['Majestade Inquebrável', 'Ação bônus, 1 min: a 1ª criatura que o atacar no turno faz resistência de CAR; se falhar, escolhe outro alvo; se passar, tem desvantagem contra suas magias no seu próximo turno. 1×/descanso curto ou longo.']]
      },
      resources: [{ n: 'Atuação Fascinante', max: at(3), rest: 'curto' }, { n: 'Manto de Majestade', max: at(6), rest: 'longo' },
        { n: 'Majestade Inquebrável', max: at(14), rest: 'curto' }],
      extras: [{ label: 'PV temp. do Manto', v: col(l => (l >= 15 ? 14 : l >= 10 ? 11 : l >= 5 ? 8 : l >= 3 ? 5 : '—')) }] },

    { id: 'espadas', name: 'Colégio das Espadas', en: 'College of Swords', src: 'XGtE',
      desc: 'Bardo espadachim que transforma proezas com lâminas em espetáculo e combate.',
      features: {
        3: [['Proficiências Bônus', 'Ganha proficiência com armaduras médias e com a cimitarra. Pode usar uma arma corpo a corpo simples ou marcial em que seja proficiente como foco das magias de bardo.'],
            ['Estilo de Luta', 'Adota um estilo de luta: Duelismo ou Combate com Duas Armas (veja a escolha).'],
            ['Floreio de Lâmina', 'Ao usar a ação de Ataque, ganha +3 m de deslocamento até o fim do turno. Uma vez por turno, ao acertar um ataque com arma, pode gastar 1 Inspiração para usar um floreio (abaixo).'],
            ['Floreio Defensivo', 'O alvo sofre dano extra igual ao dado de Inspiração, e você soma o mesmo valor à sua CA até o início do seu próximo turno.'],
            ['Floreio Cortante', 'O alvo e outra criatura à sua escolha a até 1,5 m de você sofrem dano extra igual ao dado de Inspiração.'],
            ['Floreio Móvel', 'Dano extra igual ao dado de Inspiração; empurra o alvo 1,5 m + 0,3 m por ponto rolado no dado. Depois pode usar a reação para se mover até ficar a 1,5 m dele.']],
        6: [['Ataque Extra', 'Pode atacar duas vezes, em vez de uma, sempre que usar a ação de Ataque no seu turno.']],
        14: [['Floreio de Mestre', 'Ao usar um Floreio de Lâmina, pode rolar um d6 e usá-lo em vez de gastar um dado de Inspiração de Bardo.']]
      },
      armor: ['média'],
      choices: [
        { id: 'estilo_espadas', name: 'Estilo de Luta (Colégio das Espadas)', lvl: 3, counts: at(3),
          options: [
            { n: 'Duelismo', d: '+2 no dano com uma arma corpo a corpo empunhada em uma mão, sem outra arma.' },
            { n: 'Combate com Duas Armas', d: 'Soma o modificador de habilidade ao dano do ataque da segunda mão.' }
          ] }
      ] },

    { id: 'sussurros', name: 'Colégio dos Sussurros', en: 'College of Whispers', src: 'XGtE',
      desc: 'Bardo espião que usa segredos, medo e identidades roubadas como armas.',
      features: {
        3: [['Lâminas Psíquicas', 'Ao acertar um ataque com arma, pode gastar 1 Inspiração para causar +2d6 de dano psíquico (3d6 no 5º nível, 5d6 no 10º, 8d6 no 15º). Uma vez por rodada, no seu turno.'],
            ['Palavras de Terror', 'Após falar a sós por 1 min com um humanoide, ele faz resistência de SAB ou fica amedrontado por 1 hora de você ou de outra criatura. Quem passa não percebe. Uma vez por descanso curto ou longo.']],
        6: [['Manto de Sussurros', 'Reação quando um humanoide morre a até 9 m: captura a sombra dele. Ação: assume a aparência dele por 1 hora, com memórias superficiais e +5 em Enganação. Uma vez por descanso curto ou longo.']],
        14: [['Conhecimento Sombrio', 'Ação: uma criatura a até 9 m que o ouça faz resistência de SAB ou fica enfeitiçada por 8 horas, obedecendo por medo de um segredo (não arrisca a vida nem luta por você). Uma vez por descanso longo.']]
      },
      resources: [{ n: 'Palavras de Terror', max: at(3), rest: 'curto' }, { n: 'Manto de Sussurros', max: at(6), rest: 'curto' },
        { n: 'Conhecimento Sombrio', max: at(14), rest: 'longo' }],
      extras: [{ label: 'Lâminas Psíquicas', v: col(l => (l >= 15 ? '8d6' : l >= 10 ? '5d6' : l >= 5 ? '3d6' : l >= 3 ? '2d6' : '—')) }] },

    { id: 'criacao', name: 'Colégio da Criação', en: 'College of Creation', src: 'TCoE',
      desc: 'Bardo que canaliza a Canção da Criação para criar e animar objetos.',
      features: {
        3: [['Nota de Potencial', 'Sua Inspiração cria uma nota: em teste de habilidade, rola o dado duas vezes; em ataque, alvo e criaturas à escolha a 1,5 m dele fazem CON ou sofrem o dado em trovejante; em resistência, PV temporários = dado + CAR.'],
            ['Atuação da Criação', 'Ação: cria um item não mágico Médio ou menor a até 3 m, valendo até 20 po × nível de bardo, por horas iguais à proficiência. 1×/descanso longo ou gastando espaço de 2º nível+. Um item por vez.']],
        6: [['Atuação Animadora', 'Ação: anima um item não mágico Grande ou menor a até 9 m por 1 hora (Item Dançante), comandado com ação bônus, inclusive a da Inspiração. 1×/descanso longo ou gastando espaço de 3º nível+.'],
            ['Atuação da Criação (Grande)', 'O item criado pela Atuação da Criação pode ser de tamanho Grande.']],
        14: [['Crescendo Criativo', 'A Atuação da Criação cria até mod. CAR itens de uma vez (mínimo 2), sem limite de valor em po. Um deles pode ser Enorme; os demais devem ser Pequenos ou Miúdos.']]
      },
      resources: [{ n: 'Atuação da Criação', max: at(3), rest: 'longo' }, { n: 'Atuação Animadora', max: at(6), rest: 'longo' }] },

    { id: 'eloquencia', name: 'Colégio da Eloquência', en: 'College of Eloquence', src: 'TCoE',
      desc: 'Bardo orador cuja lábia quase nunca falha e cuja inspiração nunca se perde.',
      features: {
        3: [['Língua de Prata', 'Em testes de Persuasão e Enganação, um resultado de 9 ou menos no d20 conta como 10.'],
            ['Palavras Perturbadoras', 'Ação bônus, gasta 1 Inspiração: uma criatura visível a até 18 m subtrai o dado da próxima resistência que fizer antes do início do seu próximo turno.']],
        6: [['Inspiração Infalível', 'Quando uma criatura soma seu dado de Inspiração a um ataque, teste ou resistência e ainda assim falha, ela mantém o dado.'],
            ['Fala Universal', 'Ação: até mod. CAR criaturas a até 18 m passam a entender tudo o que você diz por 1 hora, em qualquer idioma. Uma vez por descanso longo, ou gastando um espaço de magia.']],
        14: [['Inspiração Contagiante', 'Reação quando uma criatura a até 18 m tem sucesso usando seu dado de Inspiração: outra criatura a até 18 m de você ganha um dado sem gastar uso. Usos = mod. CAR por descanso longo.']]
      },
      resources: [{ n: 'Fala Universal', max: at(6), rest: 'longo' }, { n: 'Inspiração Contagiante', max: 'car', rest: 'longo', lvl: 14 }] },

    { id: 'espiritos', name: 'Colégio dos Espíritos', en: 'College of Spirits', src: 'VRGtR',
      desc: 'Bardo médium que canaliza histórias e poderes de espíritos do além.',
      features: {
        3: [['Sussurros Guias', 'Aprende o truque Orientação (Guidance), que não conta no limite de truques. Para você, o alcance dele é de 18 m.'],
            ['Foco Espiritual', 'Pode usar como foco de conjuração: vela, bola de cristal, caveira, tabuleiro espírita ou baralho de tarô.'],
            ['Contos do Além', 'Ação bônus, gasta 1 Inspiração: rola o dado na tabela de contos e guarda o conto (um por vez) até usá-lo ou descansar. Ação: aplica o conto a uma criatura a até 9 m. Usa sua CD de magia.'],
            ['Contos 1 a 3', '1: por 10 min, o alvo soma o dado a testes de INT, SAB e CAR. 2: ataque mágico corpo a corpo, 2 dados + CAR de energia. 3: o alvo e outra criatura a 1,5 m dele ganham dado + CAR PV temporários.'],
            ['Contos 4 a 6', '4: o alvo e até mod. CAR criaturas a 9 m dele podem teleportar 9 m com a reação. 5: por 1 min, quem acertar o alvo corpo a corpo sofre o dado em energia. 6: dado + nível de bardo PV temp.; com eles, +3 m e +1 CA.'],
            ['Contos 7 a 9', '7: SAB ou 2 dados psíquico e incapacitado por 1 turno. 8: alvo invisível por 1 turno; se acertar um ataque, causa +dado necrótico e amedronta. 9: criaturas à escolha do alvo a 9 m dele: FOR ou 3 dados trovejante e caem.'],
            ['Contos 10 a 12', '10: cone de 9 m a partir do alvo, DES, 4 dados de fogo (metade se passar). 11: cura 2 dados + CAR e encerra uma condição. 12: INT ou 3 dados psíquico e atordoado até o fim do próximo turno.']],
        6: [['Foco Espiritual (aprimorado)', 'Ao conjurar pelo Foco Espiritual uma magia de bardo que cause dano ou cure, soma 1d6 a uma rolagem de dano ou de cura dela.'],
            ['Sessão Espírita', 'Ritual de 1 hora com até prof. criaturas voluntárias: aprende até o próximo descanso longo uma magia de adivinhação ou necromancia de qualquer classe, de nível até o nº de participantes. 1×/descanso longo.']],
        14: [['Conexão Mística', 'Ao usar Contos do Além, role o dado duas vezes e escolha o resultado. Se os dois forem iguais, escolha qualquer conto da tabela.']]
      },
      spells: { 3: ['Guidance'] },
      resources: [{ n: 'Sessão Espírita', max: at(6), rest: 'longo' }] }
  ];

  // =====================================================================================================
  // CLÉRIGO — Domínio Divino (1º nível; características nos níveis 1, 2, 6, 8 e 17)
  // `spells` = magias de domínio, sempre preparadas (níveis de classe 1, 3, 5, 7 e 9)
  // =====================================================================================================
  const golpeDivino = () => ({ label: 'Golpe Divino', v: col(l => (l >= 14 ? '2d8' : l >= 8 ? '1d8' : '—')) });
  const conjPotente = () => ['Conjuração Potente', 'Soma seu modificador de Sabedoria ao dano que causar com qualquer truque de clérigo.'];

  SUBCLASSES.clerigo = [
    { id: 'vida', name: 'Domínio da Vida', en: 'Life Domain', src: 'SRD',
      desc: 'Clérigo curandeiro por excelência, de armadura pesada e curas ampliadas.',
      features: {
        1: [['Proficiência Bônus', 'Ganha proficiência com armaduras pesadas.'],
            ['Discípulo da Vida', 'Suas magias de 1º nível ou superior que restauram PV curam 2 + nível da magia PV adicionais.']],
        2: [['Canalizar Divindade: Preservar a Vida', 'Ação: distribui até 5 × nível de clérigo PV entre criaturas a até 9 m, sem passar da metade do máximo de PV de cada uma. Não afeta mortos-vivos nem constructos.']],
        6: [['Curandeiro Abençoado', 'Ao conjurar uma magia de 1º nível ou superior que restaure PV de outra criatura, você recupera 2 + nível da magia PV.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano radiante (2d8 no 14º nível).']],
        17: [['Cura Suprema', 'Ao restaurar PV com uma magia, usa o valor máximo de cada dado em vez de rolá-los.']]
      },
      spells: { 1: ['Bless', 'Cure Wounds'], 3: ['Lesser Restoration', 'Spiritual Weapon'], 5: ['Beacon of Hope', 'Revivify'],
        7: ['Death Ward', 'Guardian of Faith'], 9: ['Mass Cure Wounds', 'Raise Dead'] },
      armor: ['pesada'], extras: [golpeDivino()] },

    { id: 'conhecimento', name: 'Domínio do Conhecimento', en: 'Knowledge Domain', src: 'PHB',
      desc: 'Clérigo estudioso que domina perícias de saber e lê mentes.',
      features: {
        1: [['Bênçãos do Conhecimento', 'Aprende 2 idiomas e ganha proficiência em 2 perícias dentre Arcanismo, História, Natureza e Religião. Seu bônus de proficiência é dobrado nessas duas perícias.']],
        2: [['Canalizar Divindade: Conhecimento das Eras', 'Ação: ganha proficiência numa perícia ou ferramenta à sua escolha por 10 minutos.']],
        6: [['Canalizar Divindade: Ler Pensamentos', 'Ação: criatura a até 18 m faz resistência de SAB ou você lê os pensamentos superficiais dela por 1 min; pode encerrar com uma ação para conjurar Sugestão nela sem espaço (falha automática).']],
        8: [conjPotente()],
        17: [['Visões do Passado', 'Meditando por ao menos 1 min (concentração, até mod. SAB min), tem visões da história de um objeto que segura ou dos eventos recentes do local. Uma vez por descanso curto ou longo.']]
      },
      spells: { 1: ['Command', 'Identify'], 3: ['Augury', 'Suggestion'], 5: ['Nondetection', 'Speak with Dead'],
        7: ['Arcane Eye', 'Confusion'], 9: ['Legend Lore', 'Scrying'] },
      skills: { n: 2, from: ['arcanismo', 'historia', 'natureza', 'religiao'], lvl: 1 }, expertise: { n: 2, lvl: 1 },
      resources: [{ n: 'Visões do Passado', max: at(17), rest: 'curto' }] },

    { id: 'luz', name: 'Domínio da Luz', en: 'Light Domain', src: 'PHB',
      desc: 'Clérigo do sol e do fogo, que cega inimigos e queima com radiância.',
      features: {
        1: [['Truque Bônus', 'Aprende o truque Luz (Light), se ainda não o conhecer.'],
            ['Labareda Protetora', 'Reação quando uma criatura visível a até 9 m ataca você: impõe desvantagem na jogada de ataque. Não afeta quem é imune a cegueira. Usos = mod. SAB por descanso longo.']],
        2: [['Canalizar Divindade: Radiância da Aurora', 'Ação: dissipa escuridão mágica a até 9 m; criaturas hostis nesse raio fazem resistência de CON: 2d10 + nível de clérigo radiante, ou metade se passarem. Cobertura total protege.']],
        6: [['Labareda Aprimorada', 'Pode usar a Labareda Protetora também quando uma criatura visível a até 9 m ataca outra criatura que não você.']],
        8: [conjPotente()],
        17: [['Coroa de Luz', 'Ação: por 1 min emite luz plena em 18 m e penumbra por mais 9 m. Inimigos na luz plena têm desvantagem em resistências contra magias que causem dano de fogo ou radiante.']]
      },
      spells: { 1: ['Light', 'Burning Hands', 'Faerie Fire'], 3: ['Flaming Sphere', 'Scorching Ray'], 5: ['Daylight', 'Fireball'],
        7: ['Guardian of Faith', 'Wall of Fire'], 9: ['Flame Strike', 'Scrying'] },
      resources: [{ n: 'Labareda Protetora', max: 'sab', rest: 'longo' }],
      extras: [{ label: 'Radiância da Aurora', v: col(l => (l >= 2 ? '2d10+' + l : '—')) }] },

    { id: 'natureza', name: 'Domínio da Natureza', en: 'Nature Domain', src: 'PHB',
      desc: 'Clérigo guardião do mundo natural, aliado de feras e plantas.',
      features: {
        1: [['Acólito da Natureza', 'Aprende um truque de druida à sua escolha e ganha proficiência em Adestrar Animais, Natureza ou Sobrevivência.'],
            ['Proficiência Bônus', 'Ganha proficiência com armaduras pesadas.']],
        2: [['Canalizar Divindade: Enfeitiçar Animais e Plantas', 'Ação: feras e plantas visíveis a até 9 m fazem resistência de SAB ou ficam enfeitiçadas por 1 min ou até sofrerem dano, amistosas a você e a quem você indicar.']],
        6: [['Amortecer Elementos', 'Reação quando você ou uma criatura a até 9 m sofre dano de ácido, frio, fogo, elétrico ou trovejante: concede resistência contra aquele dano.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano de frio, fogo ou elétrico, à sua escolha (2d8 no 14º nível).']],
        17: [['Mestre da Natureza', 'Ação bônus: dá ordens verbais às criaturas enfeitiçadas pelo seu Enfeitiçar Animais e Plantas, definindo o que cada uma fará no próximo turno dela.']]
      },
      spells: { 1: ['Animal Friendship', 'Speak with Animals'], 3: ['Barkskin', 'Spike Growth'], 5: ['Plant Growth', 'Wind Wall'],
        7: ['Dominate Beast', 'Grasping Vine'], 9: ['Insect Plague', 'Tree Stride'] },
      armor: ['pesada'], skills: { n: 1, from: ['adestrar', 'natureza', 'sobrevivencia'], lvl: 1 }, extras: [golpeDivino()] },

    { id: 'tempestade', name: 'Domínio da Tempestade', en: 'Tempest Domain', src: 'PHB',
      desc: 'Clérigo dos raios e trovões, de armadura pesada e dano elétrico máximo.',
      features: {
        1: [['Proficiências Bônus', 'Ganha proficiência com armas marciais e armaduras pesadas.'],
            ['Ira da Tempestade', 'Reação quando uma criatura visível a até 1,5 m acerta um ataque em você: ela faz resistência de DES e sofre 2d8 elétrico ou trovejante, ou metade se passar. Usos = mod. SAB por descanso longo.']],
        2: [['Canalizar Divindade: Ira Destruidora', 'Ao rolar dano elétrico ou trovejante, pode usar o Canalizar Divindade para causar o dano máximo em vez de rolar.']],
        6: [['Golpe de Relâmpago', 'Ao causar dano elétrico a uma criatura Grande ou menor, pode empurrá-la até 3 m para longe de você.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano trovejante (2d8 no 14º nível).']],
        17: [['Filho da Tempestade', 'Tem deslocamento de voo igual ao de caminhada sempre que não estiver no subterrâneo nem em ambiente fechado.']]
      },
      spells: { 1: ['Fog Cloud', 'Thunderwave'], 3: ['Gust of Wind', 'Shatter'], 5: ['Call Lightning', 'Sleet Storm'],
        7: ['Control Water', 'Ice Storm'], 9: ['Destructive Wave', 'Insect Plague'] },
      armor: ['pesada'], weapons: 'marcial',
      resources: [{ n: 'Ira da Tempestade', max: 'sab', rest: 'longo' }], extras: [golpeDivino()] },

    { id: 'enganacao', name: 'Domínio da Enganação', en: 'Trickery Domain', src: 'PHB',
      desc: 'Clérigo trapaceiro, mestre de ilusões, furtividade e duplicatas.',
      features: {
        1: [['Bênção do Trapaceiro', 'Ação: toca uma criatura voluntária que não seja você; ela tem vantagem em testes de Furtividade por 1 hora ou até você usar esta característica de novo.']],
        2: [['Canalizar Divindade: Invocar Duplicidade', 'Ação: cria uma ilusão de si a até 9 m por 1 min (concentração). Ação bônus move-a 9 m (máx. 36 m de você). Conjura magias a partir dela; vantagem em ataques se ambos estiverem a 1,5 m do alvo.']],
        6: [['Canalizar Divindade: Manto de Sombras', 'Ação: fica invisível até o fim do seu próximo turno. O efeito termina antes se você atacar ou conjurar uma magia.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano de veneno (2d8 no 14º nível).']],
        17: [['Duplicidade Aprimorada', 'Invocar Duplicidade cria até quatro duplicatas. Com a ação bônus, move qualquer número delas até 9 m, no máximo a 36 m de você.']]
      },
      spells: { 1: ['Charm Person', 'Disguise Self'], 3: ['Mirror Image', 'Pass without Trace'], 5: ['Blink', 'Dispel Magic'],
        7: ['Dimension Door', 'Polymorph'], 9: ['Dominate Person', 'Modify Memory'] },
      extras: [golpeDivino()] },

    { id: 'guerra', name: 'Domínio da Guerra', en: 'War Domain', src: 'PHB',
      desc: 'Clérigo combatente, com ataques extras e bônus divinos nas jogadas de ataque.',
      features: {
        1: [['Proficiências Bônus', 'Ganha proficiência com armas marciais e armaduras pesadas.'],
            ['Sacerdote de Guerra', 'Ao usar a ação de Ataque, pode fazer um ataque com arma como ação bônus. Usos = mod. SAB por descanso longo.']],
        2: [['Canalizar Divindade: Golpe Guiado', 'Ao fazer uma jogada de ataque, ganha +10 nela. Decide depois de ver o dado, mas antes de o Mestre dizer se acertou.']],
        6: [['Canalizar Divindade: Bênção do Deus da Guerra', 'Reação quando uma criatura a até 9 m faz uma jogada de ataque: concede +10 nela, depois de ver o dado e antes de saber o resultado.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano do mesmo tipo da arma (2d8 no 14º nível).']],
        17: [['Avatar da Batalha', 'Tem resistência a dano contundente, cortante e perfurante de ataques não mágicos.']]
      },
      spells: { 1: ['Divine Favor', 'Shield of Faith'], 3: ['Magic Weapon', 'Spiritual Weapon'], 5: ['Crusader\'s Mantle', 'Spirit Guardians'],
        7: ['Freedom of Movement', 'Stoneskin'], 9: ['Flame Strike', 'Hold Monster'] },
      armor: ['pesada'], weapons: 'marcial',
      resources: [{ n: 'Sacerdote de Guerra', max: 'sab', rest: 'longo' }], extras: [golpeDivino()] },

    { id: 'forja', name: 'Domínio da Forja', en: 'Forge Domain', src: 'XGtE',
      desc: 'Clérigo artesão do metal e do fogo, que abençoa armas e armaduras.',
      features: {
        1: [['Proficiências Bônus', 'Ganha proficiência com armaduras pesadas e ferramentas de ferreiro.'],
            ['Bênção da Forja', 'Ao fim de um descanso longo, toca uma armadura ou arma simples/marcial não mágica: até o próximo descanso longo ela dá +1 na CA (armadura) ou +1 em ataque e dano (arma). 1×/descanso longo.']],
        2: [['Canalizar Divindade: Bênção do Artesão', 'Ritual de 1 hora: cria um item não mágico que contenha metal (arma, armadura, ferramentas, 10 munições etc.) de até 100 po, consumindo metal de valor igual. Pode copiar um item que você tenha.']],
        6: [['Alma da Forja', 'Ganha resistência a dano de fogo e +1 na CA enquanto estiver usando armadura pesada.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano de fogo (2d8 no 14º nível).']],
        17: [['Santo da Forja e do Fogo', 'Ganha imunidade a dano de fogo. Usando armadura pesada, tem resistência a dano contundente, cortante e perfurante de ataques não mágicos.']]
      },
      spells: { 1: ['Identify', 'Searing Smite'], 3: ['Heat Metal', 'Magic Weapon'], 5: ['Elemental Weapon', 'Protection from Energy'],
        7: ['Fabricate', 'Wall of Fire'], 9: ['Animate Objects', 'Creation'] },
      armor: ['pesada'],
      resources: [{ n: 'Bênção da Forja', max: at(1), rest: 'longo' }], extras: [golpeDivino()] },

    { id: 'sepultura', name: 'Domínio da Sepultura', en: 'Grave Domain', src: 'XGtE',
      desc: 'Clérigo que vigia a fronteira entre a vida e a morte e combate mortos-vivos.',
      features: {
        1: [['Círculo da Mortalidade', 'Ao curar com magia uma criatura com 0 PV, usa o valor máximo dos dados. Aprende Poupar os Moribundos (Spare the Dying), que para você tem alcance de 9 m e pode ser conjurado com ação bônus.'],
            ['Olhos da Sepultura', 'Ação: até o fim do seu próximo turno, sabe a localização de mortos-vivos a até 18 m que não estejam atrás de cobertura total nem protegidos contra adivinhação. Usos = mod. SAB por descanso longo.']],
        2: [['Canalizar Divindade: Caminho para a Sepultura', 'Ação: amaldiçoa uma criatura a até 9 m até o fim do seu próximo turno. O próximo ataque seu ou de um aliado que a acertar a trata como vulnerável a todo o dano dele; então a maldição acaba.']],
        6: [['Sentinela às Portas da Morte', 'Reação quando você ou uma criatura visível a até 9 m sofre um acerto crítico: transforma-o em acerto normal, anulando os efeitos de crítico. Usos = mod. SAB por descanso longo.']],
        8: [conjPotente()],
        17: [['Guardião das Almas', 'Quando um inimigo visível morre a até 18 m, você ou uma criatura a até 18 m recupera PV iguais ao número de Dados de Vida dele. Uma vez por rodada; não funciona se estiver incapacitado.']]
      },
      spells: { 1: ['Spare the Dying', 'Bane', 'False Life'], 3: ['Gentle Repose', 'Ray of Enfeeblement'], 5: ['Revivify', 'Vampiric Touch'],
        7: ['Blight', 'Death Ward'], 9: ['Antilife Shell', 'Raise Dead'] },
      resources: [{ n: 'Olhos da Sepultura', max: 'sab', rest: 'longo' }, { n: 'Sentinela às Portas da Morte', max: 'sab', rest: 'longo', lvl: 6 }] },

    { id: 'ordem', name: 'Domínio da Ordem', en: 'Order Domain', src: 'TCoE',
      desc: 'Clérigo da lei e da disciplina, que comanda aliados e subjuga inimigos.',
      features: {
        1: [['Proficiências Bônus', 'Ganha proficiência com armaduras pesadas e em Intimidação ou Persuasão, à sua escolha.'],
            ['Voz da Autoridade', 'Ao conjurar uma magia com espaço de 1º nível ou superior que tenha um aliado como alvo, ele pode usar a reação para fazer um ataque com arma contra uma criatura visível à sua escolha.']],
        2: [['Canalizar Divindade: Exigência da Ordem', 'Ação: criaturas à sua escolha a até 9 m que o vejam ou ouçam fazem resistência de SAB ou ficam enfeitiçadas até o fim do seu próximo turno ou até sofrerem dano. Pode fazê-las largar o que seguram.']],
        6: [['Encarnação da Lei', 'Ao conjurar com espaço de magia uma magia de encantamento cujo tempo seja 1 ação, pode conjurá-la como ação bônus. Usos = mod. SAB por descanso longo.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano psíquico (2d8 no 14º nível).']],
        17: [['Ira da Ordem', 'Ao causar o dano do Golpe Divino no seu turno, amaldiçoa o alvo até o início do seu próximo turno: o próximo aliado que o acertar causa +2d8 psíquico e a maldição acaba. Uma vez por turno.']]
      },
      spells: { 1: ['Command', 'Heroism'], 3: ['Hold Person', 'Zone of Truth'], 5: ['Mass Healing Word', 'Slow'],
        7: ['Compulsion', 'Locate Creature'], 9: ['Commune', 'Dominate Person'] },
      armor: ['pesada'], skills: { n: 1, from: ['intimidacao', 'persuasao'], lvl: 1 },
      resources: [{ n: 'Encarnação da Lei', max: 'sab', rest: 'longo', lvl: 6 }], extras: [golpeDivino()] },

    { id: 'paz', name: 'Domínio da Paz', en: 'Peace Domain', src: 'TCoE',
      desc: 'Clérigo pacificador que une aliados num vínculo mágico de apoio mútuo.',
      features: {
        1: [['Instrumento da Paz', 'Ganha proficiência em Intuição, Atuação ou Persuasão, à sua escolha.'],
            ['Vínculo Encorajador', 'Ação: une até prof. criaturas voluntárias a até 9 m por 10 min. A até 9 m de outra vinculada, cada uma soma 1d4 a um ataque, teste ou resistência, 1×/turno. Usos = prof. por descanso longo.']],
        2: [['Canalizar Divindade: Bálsamo da Paz', 'Ação: move-se até seu deslocamento sem provocar ataques de oportunidade. Cada criatura de quem passar a 1,5 m durante a ação pode recuperar 2d6 + mod. SAB PV (uma vez cada).']],
        6: [['Vínculo Protetor', 'Quando uma criatura vinculada vai sofrer dano, outra vinculada a até 9 m dela pode usar a reação para se teleportar para até 1,5 m dela e sofrer todo o dano no lugar.']],
        8: [conjPotente()],
        17: [['Vínculo Expansivo', 'O Vínculo Encorajador e o Vínculo Protetor funcionam a até 18 m de distância. Quem usa o Vínculo Protetor para sofrer o dano de outro tem resistência a esse dano.']]
      },
      spells: { 1: ['Heroism', 'Sanctuary'], 3: ['Aid', 'Warding Bond'], 5: ['Beacon of Hope', 'Sending'],
        7: ['Aura of Purity', 'Otiluke\'s Resilient Sphere'], 9: ['Greater Restoration', 'Rary\'s Telepathic Bond'] },
      skills: { n: 1, from: ['intuicao', 'atuacao', 'persuasao'], lvl: 1 },
      resources: [{ n: 'Vínculo Encorajador', max: pbAt(1), rest: 'longo' }] },

    { id: 'crepusculo', name: 'Domínio do Crepúsculo', en: 'Twilight Domain', src: 'TCoE',
      desc: 'Clérigo que protege os aliados na penumbra entre o dia e a noite.',
      features: {
        1: [['Proficiências Bônus', 'Ganha proficiência com armas marciais e armaduras pesadas.'],
            ['Olhos da Noite', 'Visão no escuro de 90 m. Ação: compartilha essa visão com até mod. SAB criaturas voluntárias a até 3 m por 1 hora. Uma vez por descanso longo, ou gastando um espaço de magia.'],
            ['Bênção Vigilante', 'Ação: uma criatura que você toque (pode ser você) tem vantagem na próxima rolagem de iniciativa. Termina após a rolagem ou se você usar de novo.']],
        2: [['Canalizar Divindade: Santuário do Crepúsculo', 'Ação: esfera de penumbra de 9 m centrada em você por 1 min. Quando uma criatura termina o turno nela, você concede 1d6 + nível de clérigo PV temporários ou encerra um efeito de enfeitiçado/amedrontado.']],
        6: [['Passos da Noite', 'Ação bônus, estando em penumbra ou escuridão: ganha deslocamento de voo igual ao de caminhada por 1 min. Usos = prof. por descanso longo.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano radiante (2d8 no 14º nível).']],
        17: [['Mortalha do Crepúsculo', 'Você e seus aliados têm meia cobertura enquanto estiverem dentro da esfera do Santuário do Crepúsculo.']]
      },
      spells: { 1: ['Faerie Fire', 'Sleep'], 3: ['Moonbeam', 'See Invisibility'], 5: ['Aura of Vitality', 'Leomund\'s Tiny Hut'],
        7: ['Aura of Life', 'Greater Invisibility'], 9: ['Circle of Power', 'Mislead'] },
      armor: ['pesada'], weapons: 'marcial',
      resources: [{ n: 'Olhos da Noite (compartilhar)', max: at(1), rest: 'longo' }, { n: 'Passos da Noite', max: pbAt(6), rest: 'longo' }],
      extras: [golpeDivino(), { label: 'PV temp. do Santuário', v: col(l => (l >= 2 ? '1d6+' + l : '—')) }] },

    { id: 'arcano', name: 'Domínio Arcano', en: 'Arcana Domain', src: 'SCAG',
      desc: 'Clérigo que une a fé à magia arcana e aprende magias de mago.',
      features: {
        1: [['Iniciado Arcano', 'Ganha proficiência em Arcanismo e aprende 2 truques da lista de mago, que contam como truques de clérigo para você.']],
        2: [['Canalizar Divindade: Abjuração Arcana', 'Ação: um celestial, elemental, fada ou corruptor a até 9 m faz resistência de SAB ou fica expulso por 1 min ou até sofrer dano. Do 5º nível em diante, é banido por 1 min se for de ND baixo e de outro plano.']],
        6: [['Quebra-Feitiços', 'Ao restaurar PV de um aliado com magia de 1º nível ou superior, pode também encerrar uma magia que o afete, de nível igual ou menor que o espaço usado na cura.']],
        8: [conjPotente()],
        17: [['Maestria Arcana', 'Escolha 4 magias de mago, uma de cada nível: 6º, 7º, 8º e 9º. Elas viram magias de domínio: sempre preparadas e contam como magias de clérigo.']]
      },
      spells: { 1: ['Detect Magic', 'Magic Missile'], 3: ['Magic Weapon', 'Nystul\'s Magic Aura'], 5: ['Dispel Magic', 'Magic Circle'],
        7: ['Arcane Eye', 'Leomund\'s Secret Chest'], 9: ['Planar Binding', 'Teleportation Circle'] },
      skills: { n: 0, fixed: ['arcanismo'], lvl: 1 },
      extras: [{ label: 'Banir (Abjuração Arcana)', v: col(l => (l >= 17 ? 'ND 4' : l >= 14 ? 'ND 3' : l >= 11 ? 'ND 2' : l >= 8 ? 'ND 1' : l >= 5 ? 'ND 1/2' : '—')) }] },

    { id: 'morte', name: 'Domínio da Morte', en: 'Death Domain', src: 'DMG',
      desc: 'Clérigo das forças da morte e da energia necrótica (opção de vilão do Livro do Mestre).',
      features: {
        1: [['Proficiência Bônus', 'Ganha proficiência com armas marciais.'],
            ['Ceifador', 'Aprende um truque de necromancia de qualquer lista. Truques de necromancia que afetam só uma criatura podem ter como alvo duas criaturas no alcance que estejam a até 1,5 m uma da outra.']],
        2: [['Canalizar Divindade: Toque da Morte', 'Ao acertar um ataque corpo a corpo, pode usar o Canalizar Divindade para causar dano necrótico extra igual a 5 + 2 × nível de clérigo.']],
        6: [['Destruição Inescapável', 'O dano necrótico das suas magias de clérigo e das opções de Canalizar Divindade ignora resistência a dano necrótico.']],
        8: [['Golpe Divino', 'Uma vez por turno seu, ao acertar um ataque com arma, causa +1d8 de dano necrótico (2d8 no 14º nível).']],
        17: [['Ceifador Aprimorado', 'Magias de necromancia de 1º a 5º nível que afetam só uma criatura podem ter como alvo duas a até 1,5 m uma da outra. Se a magia consumir componentes materiais, forneça-os para cada alvo.']]
      },
      spells: { 1: ['False Life', 'Ray of Sickness'], 3: ['Blindness/Deafness', 'Ray of Enfeeblement'], 5: ['Animate Dead', 'Vampiric Touch'],
        7: ['Blight', 'Death Ward'], 9: ['Antilife Shell', 'Cloudkill'] },
      weapons: 'marcial',
      extras: [golpeDivino(), { label: 'Toque da Morte', v: col(l => (l >= 2 ? '+' + (5 + 2 * l) : '—')) }] }
  ];

  // =====================================================================================================
  // DRUIDA — Círculo Druídico (2º nível; características nos níveis 2, 6, 10 e 14)
  // =====================================================================================================
  // Opção de terreno do Círculo da Terra: o texto lista as magias de círculo (nomes em inglês);
  // o campo extra `spells` traz as mesmas magias por nível de classe, no formato do gancho `spells` das subclasses.
  const terreno = (n, s3, s5, s7, s9) => ({ n,
    d: 'Magias de círculo — 3º: ' + s3.join(', ') + ' · 5º: ' + s5.join(', ') + ' · 7º: ' + s7.join(', ') + ' · 9º: ' + s9.join(', ') + '.',
    spells: { 3: s3, 5: s5, 7: s7, 9: s9 } });

  SUBCLASSES.druida = [
    { id: 'terra', name: 'Círculo da Terra', en: 'Circle of the Land', src: 'SRD',
      desc: 'Druida místico ligado a um tipo de terreno, com mais magias e recuperação de espaços.',
      features: {
        2: [['Truque Bônus', 'Aprende um truque de druida adicional à sua escolha.'],
            ['Recuperação Natural', 'Num descanso curto, recupera espaços de magia cujos níveis somem até metade do nível de druida (arredondado para cima), nenhum de 6º nível ou superior. Uma vez por descanso longo.']],
        3: [['Magias do Círculo', 'Escolha o terreno ao qual está ligado (veja a escolha). Nos níveis 3, 5, 7 e 9 ganha as magias dele: ficam sempre preparadas, não contam no limite diário e são magias de druida para você.']],
        6: [['Passo da Terra', 'Terreno difícil não mágico não custa movimento extra; atravessa plantas não mágicas sem dano nem lentidão. Vantagem em resistências contra plantas mágicas que impedem o movimento.']],
        10: [['Proteção da Natureza', 'É imune a veneno e doença e não pode ser enfeitiçado nem amedrontado por elementais ou fadas.']],
        14: [['Santuário da Natureza', 'Fera ou planta que o atacar faz resistência de SAB contra sua CD de magia; se falhar, escolhe outro alvo ou erra. Se passar, fica imune a este efeito por 24 horas.']]
      },
      choices: [
        { id: 'terreno_circulo', name: 'Terreno do Círculo', lvl: 3, counts: at(3),
          options: [
            terreno('Ártico', ['Hold Person', 'Spike Growth'], ['Sleet Storm', 'Slow'], ['Freedom of Movement', 'Ice Storm'], ['Commune with Nature', 'Cone of Cold']),
            terreno('Costa', ['Mirror Image', 'Misty Step'], ['Water Breathing', 'Water Walk'], ['Control Water', 'Freedom of Movement'], ['Conjure Elemental', 'Scrying']),
            terreno('Deserto', ['Blur', 'Silence'], ['Create Food and Water', 'Protection from Energy'], ['Blight', 'Hallucinatory Terrain'], ['Insect Plague', 'Wall of Stone']),
            terreno('Floresta', ['Barkskin', 'Spider Climb'], ['Call Lightning', 'Plant Growth'], ['Divination', 'Freedom of Movement'], ['Commune with Nature', 'Tree Stride']),
            terreno('Montanha', ['Spider Climb', 'Spike Growth'], ['Lightning Bolt', 'Meld into Stone'], ['Stone Shape', 'Stoneskin'], ['Passwall', 'Wall of Stone']),
            terreno('Pântano', ['Darkness', 'Melf\'s Acid Arrow'], ['Water Walk', 'Stinking Cloud'], ['Freedom of Movement', 'Locate Creature'], ['Insect Plague', 'Scrying']),
            terreno('Pradaria', ['Invisibility', 'Pass without Trace'], ['Daylight', 'Haste'], ['Divination', 'Freedom of Movement'], ['Dream', 'Insect Plague']),
            terreno('Subterrâneo', ['Spider Climb', 'Web'], ['Gaseous Form', 'Stinking Cloud'], ['Greater Invisibility', 'Stone Shape'], ['Cloudkill', 'Insect Plague'])
          ] }
      ],
      resources: [{ n: 'Recuperação Natural', max: at(2), rest: 'longo' }],
      extras: [{ label: 'Recuperação Natural (níveis)', v: col(l => (l >= 2 ? Math.ceil(l / 2) : '—')) }] },

    { id: 'lua', name: 'Círculo da Lua', en: 'Circle of the Moon', src: 'PHB',
      desc: 'Druida que luta transformado em feras poderosas e, mais tarde, em elementais.',
      features: {
        2: [['Forma Selvagem de Combate', 'Usa a Forma Selvagem com ação bônus em vez de ação. Transformado, pode gastar um espaço de magia com ação bônus para recuperar 1d8 PV por nível do espaço.'],
            ['Formas do Círculo', 'Pode se transformar em feras de ND até 1 (as demais limitações de voo e natação continuam valendo). Do 6º nível em diante, o ND máximo é o nível de druida ÷ 3, arredondado para baixo.']],
        6: [['Golpe Primitivo', 'Seus ataques em forma de fera contam como mágicos para superar resistência e imunidade a ataques e dano não mágicos.']],
        10: [['Forma Selvagem Elemental', 'Pode gastar dois usos da Forma Selvagem de uma vez para se transformar num elemental do ar, da terra, do fogo ou da água.']],
        14: [['Mil Formas', 'Pode conjurar Alterar-se (Alter Self) à vontade.']]
      },
      spells: { 14: ['Alter Self'] },
      extras: [{ label: 'ND máx. (Formas do Círculo)', v: col(l => (l >= 6 ? Math.floor(l / 3) : l >= 2 ? 1 : '—')) }] },

    { id: 'sonhos', name: 'Círculo dos Sonhos', en: 'Circle of Dreams', src: 'XGtE',
      desc: 'Druida ligado à Agrestia das Fadas, que cura à distância e viaja por caminhos ocultos.',
      features: {
        2: [['Bálsamo da Corte do Verão', 'Reserva de d6 igual ao nível de druida. Ação bônus: criatura visível a até 36 m; gasta até metade do nível em dados. Ela recupera o total rolado e ganha 1 PV temporário por dado. Recarrega no descanso longo.']],
        6: [['Lareira de Luar e Sombra', 'Durante um descanso, cria uma esfera invisível de 9 m de raio: você e aliados nela têm +5 em Furtividade e Percepção, e a luz de chamas no interior não é vista de fora. Some se você sair.']],
        10: [['Caminhos Ocultos', 'Ação bônus: teleporta-se até 18 m para um espaço visível. Ou ação: teleporta uma criatura voluntária que toque até 9 m para um espaço visível. Usos = mod. SAB por descanso longo.']],
        14: [['Caminhante dos Sonhos', 'Ao fim de um descanso curto, conjura sem espaço nem componentes: Sonho (com você como mensageiro), Vidência ou Círculo de Teleporte (leva ao local do seu último descanso longo). 1×/descanso longo.']]
      },
      resources: [{ n: 'Bálsamo da Corte do Verão (d6)', max: 'nivel', rest: 'longo' }, { n: 'Caminhos Ocultos', max: 'sab', rest: 'longo', lvl: 10 },
        { n: 'Caminhante dos Sonhos', max: at(14), rest: 'longo' }],
      extras: [{ label: 'Bálsamo: dados por uso', v: col(l => (l >= 2 ? Math.floor(l / 2) : '—')) }] },

    { id: 'pastor', name: 'Círculo do Pastor', en: 'Circle of the Shepherd', src: 'XGtE',
      desc: 'Druida protetor de feras e fadas, que invoca espíritos totêmicos e fortalece suas invocações.',
      features: {
        2: [['Fala das Matas', 'Aprende a falar, ler e escrever Silvestre. Feras entendem o que você diz, e você decifra os sons e gestos delas.'],
            ['Totem Espiritual', 'Ação bônus: invoca um espírito (urso, falcão ou unicórnio) num ponto a até 18 m, com aura de 9 m, por 1 min. Ação bônus move-o até 18 m. Uma vez por descanso curto ou longo.'],
            ['Totem: Espírito do Urso', 'Criaturas à sua escolha na aura quando o espírito aparece ganham 5 + nível de druida PV temporários. Você e aliados têm vantagem em testes e resistências de Força na aura.'],
            ['Totem: Espírito do Falcão', 'Reação quando uma criatura ataca um alvo dentro da aura: concede vantagem nessa jogada de ataque. Você e aliados têm vantagem em testes de Percepção na aura.'],
            ['Totem: Espírito do Unicórnio', 'Você e aliados têm vantagem em testes para detectar criaturas na aura. Ao curar alguém com magia de espaço, cada criatura à sua escolha na aura também recupera PV iguais ao nível de druida.']],
        6: [['Invocador Poderoso', 'Feras e fadas conjuradas ou criadas por suas magias ganham +2 PV por Dado de Vida, e o dano das armas naturais delas conta como mágico.']],
        10: [['Espírito Guardião', 'Quando uma fera ou fada que você invocou ou criou com magia termina o turno dentro da aura do Totem Espiritual, ela recupera PV iguais a metade do nível de druida.']],
        14: [['Invocações Fiéis', 'Ao cair a 0 PV ou ficar incapacitado contra a vontade, recebe o efeito de Conjurar Animais de 9º nível: 4 feras de ND 2 ou menor surgem a até 6 m e o protegem por 1 hora. 1×/descanso longo.']]
      },
      resources: [{ n: 'Totem Espiritual', max: at(2), rest: 'curto' }, { n: 'Invocações Fiéis', max: at(14), rest: 'longo' }],
      extras: [{ label: 'PV temp. (Espírito do Urso)', v: col(l => (l >= 2 ? 5 + l : '—')) }] },

    { id: 'esporos', name: 'Círculo dos Esporos', en: 'Circle of Spores', src: 'TCoE',
      desc: 'Druida dos fungos e da decomposição, que causa dano necrótico e ergue zumbis.',
      features: {
        2: [['Magias do Círculo', 'Aprende o truque Toque Arrepiante (Chill Touch). Nos níveis 3, 5, 7 e 9 ganha magias sempre preparadas, que não contam no limite diário e são magias de druida para você.'],
            ['Halo de Esporos', 'Reação quando uma criatura visível entra num espaço a até 3 m de você ou começa o turno ali: ela faz resistência de CON ou sofre 1d4 necrótico (1d6 no 6º nível, 1d8 no 10º, 1d10 no 14º).'],
            ['Entidade Simbiótica', 'Ação, gasta uma Forma Selvagem: 4 PV temporários por nível de druida. Por 10 min ou enquanto durarem esses PV: rola o dado do Halo duas vezes e ataques corpo a corpo com arma causam +1d6 necrótico.']],
        6: [['Infestação Fúngica', 'Reação quando uma fera ou humanoide Pequeno ou Médio morre a até 3 m: ergue-se como zumbi com 1 PV por 1 hora, age após você e só pode Atacar. Usos = mod. SAB por descanso longo.']],
        10: [['Esporos Espalhados', 'Com a Entidade Simbiótica ativa, ação bônus: cubo de 3 m a até 9 m por 1 min. Quem entra ou começa o turno nele faz a resistência do Halo ou sofre o dano dele. Enquanto durar, não usa a reação do Halo.']],
        14: [['Corpo Fúngico', 'Não pode ser cegado, ensurdecido, amedrontado nem envenenado. Acertos críticos contra você contam como acertos normais, a menos que esteja incapacitado.']]
      },
      spells: { 2: ['Chill Touch'], 3: ['Blindness/Deafness', 'Gentle Repose'], 5: ['Animate Dead', 'Gaseous Form'],
        7: ['Blight', 'Confusion'], 9: ['Cloudkill', 'Contagion'] },
      resources: [{ n: 'Infestação Fúngica', max: 'sab', rest: 'longo', lvl: 6 }],
      extras: [{ label: 'Halo de Esporos', v: col(l => (l >= 14 ? '1d10' : l >= 10 ? '1d8' : l >= 6 ? '1d6' : l >= 2 ? '1d4' : '—')) },
        { label: 'PV temp. (Entidade Simbiótica)', v: col(l => (l >= 2 ? 4 * l : '—')) }] },

    { id: 'estrelas', name: 'Círculo das Estrelas', en: 'Circle of Stars', src: 'TCoE',
      desc: 'Druida que lê as constelações e assume uma forma estrelada de ataque, cura ou foco.',
      features: {
        2: [['Mapa Estelar', 'Serve de foco. Conhece o truque Orientação (Guidance) e tem Raio Guia (Guiding Bolt) sempre preparada, podendo conjurá-la sem espaço de magia. Usos gratuitos = prof. por descanso longo.'],
            ['Forma Estrelada', 'Ação bônus, gasta uma Forma Selvagem: por 10 min seu corpo brilha (luz plena 3 m, penumbra +3 m) e você escolhe uma constelação: Arqueiro, Cálice ou Dragão.'],
            ['Constelação: Arqueiro', 'Ao ativar a forma e com ação bônus nos turnos seguintes: ataque mágico à distância contra criatura a até 18 m, causando 1d8 + mod. SAB de dano radiante.'],
            ['Constelação: Cálice', 'Sempre que conjurar com espaço de magia uma magia que restaure PV, você ou outra criatura a até 9 m de você recupera 1d8 + mod. SAB PV.'],
            ['Constelação: Dragão', 'Em testes de Inteligência ou Sabedoria e em resistências de Constituição para manter a concentração, um resultado de 9 ou menos no d20 conta como 10.']],
        6: [['Presságio Cósmico', 'Após descanso longo, role um dado. Par (Ventura): reação para somar 1d6 a ataque, teste ou resistência de criatura a até 9 m. Ímpar (Infortúnio): subtrai 1d6. Usos = prof. por descanso longo.']],
        10: [['Constelações Cintilantes', 'O 1d8 do Arqueiro e do Cálice vira 2d8; com o Dragão, ganha voo de 6 m e pode pairar. No início de cada turno seu na Forma Estrelada, pode trocar de constelação.']],
        14: [['Repleto de Estrelas', 'Na Forma Estrelada, tem resistência a dano contundente, cortante e perfurante.']]
      },
      spells: { 2: ['Guidance', 'Guiding Bolt'] },
      resources: [{ n: 'Raio Guia (Mapa Estelar)', max: pbAt(2), rest: 'longo' }, { n: 'Presságio Cósmico', max: pbAt(6), rest: 'longo' }],
      extras: [{ label: 'Arqueiro / Cálice', v: col(l => (l >= 10 ? '2d8' : l >= 2 ? '1d8' : '—')) }] },

    { id: 'fogo_selvagem', name: 'Círculo do Fogo Selvagem', en: 'Circle of Wildfire', src: 'TCoE',
      desc: 'Druida do fogo que destrói e renova, acompanhado por um espírito flamejante.',
      features: {
        2: [['Magias do Círculo', 'Nos níveis 2, 3, 5, 7 e 9 ganha magias sempre preparadas, que não contam no limite diário e são magias de druida para você.'],
            ['Invocar Espírito do Fogo Selvagem', 'Ação, gasta uma Forma Selvagem: o espírito surge a até 9 m por 1 hora; criaturas a 3 m dele (menos você) fazem DES ou sofrem 2d6 de fogo. Age após você e só Esquiva, salvo se comandado com ação bônus.'],
            ['Espírito do Fogo Selvagem', 'CA 13, PV 5 + 5 × nível de druida, voo 9 m. Semente de Chamas: ataque à distância (18 m), 1d6 + prof. de fogo. Teleporte Ígneo: leva a si e aliados a 1,5 m por até 4,5 m; DES ou 1d6 + prof. de fogo na origem.']],
        6: [['Vínculo Aprimorado', 'Com o espírito invocado, soma 1d8 a uma rolagem de dano de fogo ou de cura das suas magias. Magias com alcance diferente de pessoal podem se originar de você ou do espírito.']],
        10: [['Chamas Cauterizantes', 'Quando uma criatura Pequena ou maior morre a até 9 m de você ou do espírito, surge uma chama por 1 min. Reação quando alguém entra nela: cura ou causa fogo, 2d10 + mod. SAB. Usos = prof. por descanso longo.']],
        14: [['Renascimento Flamejante', 'Se você cair a 0 PV com o espírito a até 36 m, pode reduzi-lo a 0 PV para recuperar metade dos seus PV e levantar-se imediatamente. Uma vez por descanso longo.']]
      },
      spells: { 2: ['Burning Hands', 'Cure Wounds'], 3: ['Flaming Sphere', 'Scorching Ray'], 5: ['Plant Growth', 'Revivify'],
        7: ['Aura of Life', 'Fire Shield'], 9: ['Flame Strike', 'Mass Cure Wounds'] },
      resources: [{ n: 'Chamas Cauterizantes', max: pbAt(10), rest: 'longo' }, { n: 'Renascimento Flamejante', max: at(14), rest: 'longo' }],
      extras: [{ label: 'PV do Espírito', v: col(l => (l >= 2 ? 5 + 5 * l : '—')) }] }
  ];

  // --fim--
})();
