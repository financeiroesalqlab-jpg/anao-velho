// Textos de apoio: descrições de raças, classes, armaduras, termos de regra e criaturas de referência.
// São resumos escritos para consulta rápida, não o texto dos livros.
'use strict';

const RACE_LORE = {
  anao: 'Povo robusto das montanhas e dos salões subterrâneos, famoso pela teimosia, pela lealdade ao clã e pelo talento com pedra e metal. Aguentam muito castigo e resistem a venenos.',
  elfo: 'Seres graciosos e longevos, ligados à magia e à natureza. Não dormem — entram em transe — e têm sentidos aguçados e resistência a encantamentos.',
  halfling: 'Gente pequena, alegre e surpreendentemente corajosa. A sorte dos halflings é lendária: quase nunca falham feio numa rolagem.',
  humano: 'A raça mais adaptável e ambiciosa. Não tem poderes especiais, mas é boa em tudo: recebe +1 em todos os atributos.',
  humano_variante: 'Versão opcional do humano: troca o +1 em tudo por dois atributos à escolha, uma perícia e um talento já no 1º nível. Ótima para montar um conceito específico desde o começo.',
  draconato: 'Humanoides orgulhosos com sangue de dragão. Escolhem um ancestral dracônico, que define o tipo de dano do sopro e a resistência que recebem.',
  gnomo: 'Pequenos, curiosos e cheios de energia; inventores e ilusionistas natos. A Esperteza Gnômica os protege de boa parte da magia que afeta a mente.',
  meio_elfo: 'Filhos de dois mundos, carismáticos e versáteis. Somam o carisma humano aos sentidos élficos e ganham duas perícias extras à escolha.',
  meio_orc: 'Fortes e resistentes, carregam a fúria dos orcs. Uma vez por descanso longo, ficam de pé com 1 PV em vez de cair, e seus críticos doem mais.',
  tiferino: 'Descendentes de um pacto infernal, com chifres, cauda e olhos marcantes. Resistem a fogo e conjuram magias inatas conforme a linhagem do arquidiabo ancestral.',
  dhampir: 'Meio-vampiros presos entre a vida e a morte: têm a fome, a velocidade e a mordida de um vampiro, mas ainda caminham sob o sol. Andam por paredes e não precisam respirar. Perfeito para Barovia.',
  hexblood: 'Pessoas marcadas pela magia das bruxas (hags), por pacto ou maldição. Têm uma coroa viva de galhos ou chifres, lançam feitiços de azar e podem criar um amuleto para espionar à distância.',
  renascido: 'Alguém que morreu e, de algum modo, voltou — costurado, reanimado ou simplesmente recusando a morte. Quase não precisa comer, dormir ou respirar, e guarda lampejos de uma vida passada.',
  linhagem_personalizada: 'Regra opcional do Caldeirão de Tasha para criar qualquer raça: +2 num atributo, um talento, e visão no escuro ou uma perícia. A opção mais flexível do jogo.',
  aasimar: 'Mortais tocados por um poder celestial. Curam com as mãos, resistem a dano radiante e necrótico e, a partir do 3º nível, revelam uma forma angelical (ou sombria) por um minuto.',
  tabaxi: 'Felinos humanoides viajantes e colecionadores de histórias. Extremamente ágeis: escalam com facilidade e podem dobrar o deslocamento num rompante.',
  goliath: 'Gigantes das montanhas, competitivos e incansáveis. Contam como uma criatura Grande para carregar peso e podem reduzir o dano de um golpe com pura resistência.',
  firbolg: 'Gigantes gentis das florestas, reservados e próximos da natureza. Ficam invisíveis por um instante, disfarçam-se com magia e conversam com plantas e animais.',
  kenku: 'Homens-corvo amaldiçoados a não ter voz própria: falam apenas imitando sons que já ouviram. Excelentes falsificadores, espiões e ladrões.',
  tritao: 'Guardiões das profundezas do oceano. Respiram ar e água, nadam rápido, resistem ao frio e conjuram magias de vento e água.',
  aarakocra: 'Povo-pássaro das alturas. Voam desde o 1º nível (sem armadura média ou pesada), o que muda completamente a forma de explorar e lutar.',
  genasi: 'Mortais com sangue de gênio, ligados a um dos quatro elementos — ar, terra, fogo ou água — que lhes dá magias e resistências próprias.',
  tortle: 'Tartarugas humanoides tranquilas e nômades. O casco dá CA 17 natural, sem precisar de armadura nem de Destreza, e ainda serve de abrigo.',
  harengon: 'Coelhos humanoides da Agrestia das Fadas, sortudos e saltitantes. Somam a proficiência à iniciativa e escapam do perigo com um pulo.',
  fada: 'Pequenos seres feéricos com asas. Voam desde o 1º nível e conjuram magias de fada como Fogo das Fadas e Aumentar/Reduzir.',
  satiro: 'Festeiros feéricos com chifres e pernas de bode. Têm vantagem em resistências contra magia e são músicos e encantadores natos.',
  corujideo: 'Povo-coruja silencioso da Agrestia das Fadas. Voam desde o 1º nível e são furtivos por natureza.',
  githyanki: 'Guerreiros astrais forjados em séculos de guerra contra os devoradores de mentes. Disciplina marcial e magias psiônicas de movimento.',
  githzerai: 'Monges ascetas do Limbo, mestres do autocontrole. Protegem a própria mente e usam magias psiônicas defensivas.',
  changeling: 'Metamorfos que mudam de aparência à vontade. Mestres do disfarce e da intriga social — ninguém sabe quem eles realmente são.',
  leonin: 'Orgulhosos homens-leão das planícies douradas. Velozes, com garras afiadas e um rugido que amedronta inimigos próximos.',
  loxodon: 'Humanoides-elefante serenos e leais. Pele grossa como armadura natural, tromba hábil e mente calma, difícil de encantar ou amedrontar.',
  centauro: 'Metade humanoide, metade cavalo. Muito rápidos, atropelam inimigos numa investida e golpeiam com os cascos.',
  minotauro: 'Guerreiros de cabeça de touro. Investem com os chifres, derrubam e empurram inimigos pelo campo de batalha.',
  vedalken: 'Humanoides azuis, frios e perfeccionistas. Têm vantagem em resistências mentais e um dado extra em perícias e ferramentas que dominam.',
  goblin: 'Pequenos, ágeis e ardilosos. Desengajam ou se escondem como ação bônus e causam dano extra em inimigos maiores.',
  hobgoblin: 'Soldados disciplinados de legiões goblinoides. Treinados com armas e armaduras, convertem a ajuda dos aliados em acertos.',
  bugbear: 'Goblinoides peludos e emboscadores. Braços longos dão alcance extra, e o primeiro golpe de surpresa causa dano adicional.',
  kobold: 'Pequenos reptilianos que se dizem parentes dos dragões. Fracos sozinhos, perigosos em grupo: ganham vantagem quando um aliado está ao lado do alvo.',
  orc: 'Guerreiros ferozes e incansáveis. Avançam como ação bônus em direção ao inimigo e carregam muito peso.',
  povo_lagarto: 'Répteis pragmáticos dos pântanos, com escamas que servem de armadura natural, mordida perigosa e fôlego longo debaixo d\'água.',
  yuan_ti: 'Humanos com sangue de serpente, frios e calculistas. Imunes a veneno e com vantagem em resistências contra magia — uma das raças mais resistentes.',
  forjado_belico: 'Soldados construídos de madeira e metal para uma guerra que já acabou. Não dormem, resistem a veneno e têm +1 na CA.',
  metamorfo: 'Descendentes de licantropos, capazes de despertar a fera interior por um minuto, ganhando PV temporários e um poder conforme a sub-raça.',
  kalashtar: 'Humanos fundidos a um espírito do plano dos sonhos. Resistem a dano psíquico, têm vantagem em resistências de Sabedoria e falam por telepatia.'
};

const SUBRACE_LORE = {
  'anao/colina': 'Sábios e resistentes: +1 SAB e 1 PV extra por nível.',
  'anao/montanha': 'Fortes e treinados para a guerra: +2 FOR e proficiência com armaduras leves e médias.',
  'anao/duergar': 'Anões cinzentos do Subterrâneo: visão no escuro superior e magias de aumentar de tamanho e ficar invisível, mas sensíveis à luz do sol.',
  'elfo/alto': 'Estudiosos da magia: +1 INT, um truque de mago e treino com espadas e arcos.',
  'elfo/floresta': 'Ágeis e discretos: +1 SAB, deslocamento maior e facilidade para se esconder na natureza.',
  'elfo/drow': 'Elfos do Subterrâneo: +1 CAR, visão no escuro superior e magias inatas, mas sensíveis à luz do sol.',
  'elfo/eladrin': 'Elfos da Agrestia das Fadas, ligados às estações: teleportam-se curtas distâncias com Passo Feérico.',
  'elfo/shadar_kai': 'Elfos sombrios do Pendor das Sombras: resistem a dano necrótico e se teleportam ficando resistentes a todo dano por um instante.',
  'elfo/marinho': 'Elfos dos oceanos: respiram na água, nadam e falam com criaturas marinhas.',
  'halfling/pes_leves': 'Discretos e simpáticos: +1 CAR e conseguem se esconder atrás de criaturas maiores.',
  'halfling/robusto': 'Mais duros na queda: +1 CON e resistência a veneno.',
  'halfling/fantasmagorico': 'Halflings telepatas: +1 SAB e falam mentalmente com quem estiver por perto.',
  'gnomo/rochas': 'Inventores: +1 CON, conhecimento de itens mágicos e engenhocas mecânicas.',
  'gnomo/floresta': 'Ilusionistas tímidos: +1 DES, o truque Ilusão Menor e conversa com pequenos animais.',
  'gnomo/profundezas': 'Svirfneblin do Subterrâneo: +1 DES, visão no escuro superior e camuflagem em terreno rochoso.',
  'aasimar/protetor': 'Guardiões: +1 SAB e, transformados, ganham asas luminosas e dano radiante extra.',
  'aasimar/flagelo': 'Consumidos pela luz: +1 CON e, transformados, queimam a si mesmos e a todos ao redor.',
  'aasimar/caido': 'Tocados pela sombra: +1 FOR e, transformados, amedrontam os inimigos próximos.',
  'genasi/ar': 'Leves e velozes: +1 DES, prendem a respiração indefinidamente e levitam.',
  'genasi/terra': 'Sólidos: +1 FOR, atravessam terreno difícil de pedra e terra e se camuflam sem deixar rastro.',
  'genasi/fogo': 'Temperamentais: +1 INT, resistência a fogo, visão no escuro e magias de chamas.',
  'genasi/agua': 'Fluidos: +1 SAB, resistência a ácido, respiram na água e moldam a água.',
  'metamorfo/pele_de_fera': 'Urso ou javali: mais PV temporários e +1 na CA enquanto transformado.',
  'metamorfo/dente_longo': 'Lobo ou tigre: ganha um ataque de mordida como ação bônus.',
  'metamorfo/passo_veloz': 'Felino ou rato: mais deslocamento e reposicionamento como reação.',
  'metamorfo/caca_selvagem': 'Rastreador: vantagem em testes de Sabedoria e ninguém ataca você com vantagem de perto.'
};

const CLASS_LORE = {
  barbaro: { papel: 'Linha de frente · dano e resistência', dif: 'Simples', estilo: 'Entre em Fúria e vá para cima: você recebe metade do dano físico e bate mais forte. Não usa armadura pesada nem magia — só precisa de uma arma grande.', dica: 'Bom para quem está começando ou quer um personagem direto ao ponto.' },
  bardo: { papel: 'Suporte · social · conjurador completo', dif: 'Moderada', estilo: 'Distribui Inspiração de Bardo para os aliados, conjura magias de controle e cura, e é o melhor do grupo em perícias e conversa.', dica: 'Excelente para quem gosta de interpretar e resolver problemas sem lutar.' },
  clerigo: { papel: 'Cura · suporte · conjurador completo', dif: 'Moderada', estilo: 'Prepara magias divinas todo dia, cura e protege o grupo, e o Domínio escolhido muda bastante o estilo (de curandeiro a guerreiro de armadura pesada).', dica: 'Em Barovia, Expulsar Mortos-Vivos e as magias contra mortos-vivos valem ouro.' },
  druida: { papel: 'Controle · suporte · conjurador completo', dif: 'Complexa', estilo: 'Magias de natureza que controlam o campo de batalha e, a partir do 2º nível, Forma Selvagem para virar animais.', dica: 'Exige conhecer as formas de animais e administrar magias de concentração.' },
  guerreiro: { papel: 'Linha de frente · dano constante', dif: 'Simples', estilo: 'O melhor com armas e armaduras: mais ataques por turno do que qualquer classe, Surto de Ação para agir duas vezes e Retomar o Fôlego para se curar.', dica: 'Funciona tanto corpo a corpo (Força) quanto com arco (Destreza).' },
  monge: { papel: 'Combatente móvel · controle', dif: 'Moderada', estilo: 'Luta sem armadura, com vários golpes por turno, e gasta Ki para atacar mais, esquivar ou atordoar inimigos.', dica: 'Depende de três atributos (DES, SAB e CON); é ágil, mas não aguenta ficar parado apanhando.' },
  paladino: { papel: 'Linha de frente · dano explosivo · suporte', dif: 'Moderada', estilo: 'Guerreiro de armadura pesada que gasta espaços de magia em Destruição Divina para causar muito dano, cura com as mãos e protege aliados com auras.', dica: 'Um dos melhores contra mortos-vivos e corruptores — encaixa muito bem em Curse of Strahd.' },
  patrulheiro: { papel: 'Dano à distância · exploração', dif: 'Moderada', estilo: 'Especialista em arco ou duas armas, rastreio e sobrevivência, com magias de natureza a partir do 2º nível.', dica: 'Brilha em viagens e caçadas; escolha inimigos e terrenos que apareçam na campanha.' },
  ladino: { papel: 'Dano preciso · perícias · furtividade', dif: 'Simples', estilo: 'Um ataque por turno, mas com Ataque Furtivo devastador sempre que tiver vantagem ou um aliado ao lado do alvo. Ação Ardilosa para se esconder e fugir.', dica: 'O especialista do grupo em fechaduras, armadilhas e infiltração.' },
  feiticeiro: { papel: 'Dano mágico · conjurador completo', dif: 'Moderada', estilo: 'Conhece poucas magias, mas as modifica com Metamagia (duplicar, acelerar, ampliar) usando Pontos de Feitiçaria.', dica: 'Escolha as magias com cuidado: trocar depois é lento.' },
  bruxo: { papel: 'Dano mágico constante · utilidade', dif: 'Moderada', estilo: 'Poucos espaços de magia, mas sempre no nível máximo e recuperados em descanso curto. Rajada Mística e Invocações dão poder o tempo todo.', dica: 'Peça descansos curtos ao grupo — é assim que você recupera suas magias.' },
  mago: { papel: 'Controle · utilidade · conjurador completo', dif: 'Complexa', estilo: 'A maior lista de magias do jogo, guardadas num grimório que cresce ao longo da aventura. Frágil, mas com resposta para quase tudo.', dica: 'Fique atrás da linha de frente e copie toda magia que encontrar.' },
  artifice: { papel: 'Suporte · utilidade · meio-conjurador', dif: 'Complexa', estilo: 'Cria itens mágicos temporários (Infusões) para si e para o grupo, usa ferramentas como foco e conjura desde o 1º nível.', dica: 'Combine as infusões com as necessidades do grupo a cada descanso longo.' },
  cacador_sangue: { papel: 'Linha de frente · caçador de monstros', dif: 'Moderada', estilo: 'Sacrifica os próprios pontos de vida para imbuir a arma com Ritos Carmesins e lançar Maldições de Sangue nos inimigos.', dica: 'Classe de terceiros (Critical Role), feita sob medida para campanhas de terror gótico. Combine com o mestre antes de usar.' }
};

const ALIGN_DESC = {
  'Leal e Bom': 'Faz o que é certo conforme a lei e a honra. O herói clássico que protege os inocentes.',
  'Neutro e Bom': 'Ajuda os outros da melhor forma que puder, sem se prender a regras nem se rebelar contra elas.',
  'Caótico e Bom': 'Segue a própria consciência para fazer o bem, mesmo que isso contrarie as leis.',
  'Leal e Neutro': 'Age de acordo com a lei, a tradição ou um código pessoal, acima de bem e mal.',
  'Neutro': 'Evita tomar partido e faz o que parece melhor no momento.',
  'Caótico e Neutro': 'Segue os próprios impulsos e valoriza a liberdade acima de tudo.',
  'Leal e Mau': 'Toma o que quer dentro de um código, tradição ou hierarquia — o tirano metódico.',
  'Neutro e Mau': 'Faz o que for vantajoso para si, sem remorso nem lealdade.',
  'Caótico e Mau': 'Age com violência arbitrária, movido por ganância, ódio ou sede de sangue.'
};

const ARMOR_DESC = {
  nenhuma: 'Sem armadura: CA 10 + modificador de Destreza. Algumas classes (bárbaro, monge) e raças têm fórmulas melhores.',
  acolchoada: 'Camadas de tecido acolchoado. Barata, mas barulhenta.',
  couro: 'Peitoral e ombreiras de couro fervido em óleo. Leve e discreta.',
  couro_batido: 'Couro reforçado com rebites. A melhor armadura leve.',
  peles: 'Peles grossas de animais. Rústica, comum entre bárbaros e druidas.',
  camisao: 'Camisão de malha: anéis de metal usados entre camadas de roupa. Não atrapalha a furtividade.',
  brunea: 'Cota de escamas: casaco de couro coberto de escamas de metal.',
  peitoral: 'Peitoral de metal com couro flexível. Boa proteção sem atrapalhar a furtividade.',
  meia: 'Meia-armadura: placas de metal cobrindo quase todo o corpo. A melhor armadura média.',
  aneis: 'Cota de anéis: couro com anéis pesados costurados. A armadura pesada mais simples.',
  malha: 'Cota de malha: anéis de metal entrelaçados cobrindo o corpo todo.',
  talas: 'Cota de talas: tiras verticais de metal rebitadas sobre couro.',
  placas: 'Armadura de placas completa. A melhor proteção que existe — e a mais cara.'
};
const ARMOR_TYPE_DESC = {
  leve: 'Armadura leve: soma todo o seu modificador de Destreza à CA.',
  'média': 'Armadura média: soma o modificador de Destreza à CA, até o máximo de +2.',
  pesada: 'Armadura pesada: não soma Destreza à CA. Algumas exigem Força mínima.'
};

const SAVE_DESC = {
  for: 'Resistir a ser empurrado, derrubado, agarrado ou preso por força bruta.',
  des: 'Esquivar de explosões, armadilhas e sopros — como Bola de Fogo.',
  con: 'Aguentar veneno, doença, frio e exaustão; e manter a concentração numa magia ao sofrer dano.',
  int: 'Resistir a ilusões e ataques psíquicos que exigem raciocínio.',
  sab: 'Resistir a encantamentos, medo e controle mental — a resistência mais comum contra magia.',
  car: 'Resistir a banimento, possessão e efeitos que atacam a sua identidade.'
};

const DAMAGE_DESC = {
  cortante: 'Lâminas e garras.', perfurante: 'Flechas, lanças, presas.', contundente: 'Martelos, quedas, socos.',
  fogo: 'Chamas e calor.', frio: 'Gelo e frio extremo.', 'elétrico': 'Raios e descargas.', 'ácido': 'Substâncias corrosivas.', veneno: 'Toxinas; muitas criaturas são imunes.',
  'necrótico': 'Energia que drena a vida; típico de mortos-vivos.', radiante: 'Luz sagrada; excelente contra mortos-vivos e vampiros.', 'psíquico': 'Ataque direto à mente.',
  trovejante: 'Ondas de choque sonoras.', 'energia': 'Força mágica pura; quase nada resiste.', cura: 'Recupera pontos de vida.'
};

const TAB_DESC = {
  origem: 'Nome, raça, antecedente e personalidade.',
  classe: 'Classe, nível, subclasse e as escolhas de classe (estilos, invocações, manobras…).',
  atributos: 'Os seis valores de habilidade, aumentos por nível e talentos.',
  pericias: 'Proficiências em perícias, especialização e todos os testes para rolar.',
  equip: 'Armadura, escudo, armas, ataques, mochila e moedas.',
  magias: 'Truques, magias conhecidas ou preparadas e espaços de magia.',
  caracteristicas: 'Tudo o que seu personagem sabe fazer: traços de raça, antecedente, talentos e características de classe.',
  progressao: 'A tabela da classe do 1º ao 20º nível.',
  jogo: 'Painel para usar durante a sessão: vida, condições, descansos, ataques, recursos e magias.',
  ficha: 'Ficha resumida para imprimir ou salvar em PDF.'
};

const DIE_DESC = {
  4: 'Adagas, Mísseis Mágicos, Bênção.', 6: 'Espadas curtas, Ataque Furtivo, Bola de Fogo.', 8: 'Espadas longas, arcos longos, Curar Ferimentos.',
  10: 'Alabardas, Rajada Mística, Retomar o Fôlego.', 12: 'Machados grandes; o Dado de Vida do bárbaro.', 20: 'O dado principal: ataques, testes de habilidade e resistências.', 100: 'Porcentagem: tabelas aleatórias e surtos de magia selvagem.'
};

// Glossário de regras rápidas (botão "Regras")
const RULES = [
  ['Teste de habilidade', 'Role 1d20 + modificador do atributo (+ proficiência, se tiver a perícia). Igualar ou superar a CD definida pelo mestre é sucesso.'],
  ['Classe de Dificuldade (CD)', 'O número a ser alcançado. Referência: 10 fácil, 15 médio, 20 difícil, 25 muito difícil.'],
  ['Vantagem e desvantagem', 'Role 2d20 e fique com o maior (vantagem) ou o menor (desvantagem). Se tiver as duas ao mesmo tempo, elas se cancelam. Aqui: Shift + clique = vantagem, Ctrl + clique = desvantagem.'],
  ['Ataque', '1d20 + bônus de ataque contra a CA do alvo. 20 natural sempre acerta e é crítico (dobra os dados de dano). 1 natural sempre erra.'],
  ['Teste de resistência', '1d20 + modificador (+ proficiência, se a classe der) contra a CD de uma magia, armadilha ou efeito.'],
  ['Seu turno', 'Você pode se mover até o seu deslocamento e fazer 1 ação. Algumas habilidades usam a ação bônus (no máximo 1 por turno). Fora do seu turno, você tem 1 reação por rodada.'],
  ['Ações comuns', 'Atacar, Conjurar Magia, Disparada (dobra o deslocamento), Desengajar (não provoca ataques de oportunidade), Esquivar (ataques contra você têm desvantagem), Ajudar, Esconder-se, Preparar, Usar Objeto.'],
  ['Ataque de oportunidade', 'Quando um inimigo sai do seu alcance sem Desengajar, você pode usar a reação para fazer um ataque corpo a corpo contra ele.'],
  ['Concentração', 'Só uma magia de concentração por vez. Ao sofrer dano, faça resistência de Constituição (CD 10 ou metade do dano, o que for maior); se falhar, a magia termina.'],
  ['Espaços de magia', 'Conjurar uma magia de 1º nível ou mais gasta um espaço daquele nível ou superior. Truques não gastam nada. Rituais podem ser conjurados em 10 minutos a mais sem gastar espaço.'],
  ['Descanso curto', 'Pelo menos 1 hora. Gaste Dados de Vida para recuperar PV (dado + CON) e recupere os recursos marcados como "descanso curto".'],
  ['Descanso longo', '8 horas. Recupera todos os PV, todos os espaços de magia e recursos, e metade dos Dados de Vida (mínimo 1). Apenas um a cada 24 horas.'],
  ['0 pontos de vida', 'Você cai inconsciente e, a cada turno, faz um teste contra a morte (1d20): 10 ou mais é sucesso. Três sucessos estabilizam; três falhas matam. 20 natural: volta com 1 PV. 1 natural: conta como duas falhas. Qualquer cura levanta você.'],
  ['Cobertura', 'Meia cobertura: +2 na CA e em resistências de Destreza. Três quartos: +5. Total: não pode ser alvo direto.'],
  ['Resistência e vulnerabilidade', 'Resistência a um tipo de dano: sofre metade. Vulnerabilidade: sofre o dobro. Imunidade: não sofre nada.'],
  ['Inspiração', 'Prêmio do mestre por boa interpretação. Gaste para ter vantagem em uma rolagem. Você tem ou não tem — não acumula.'],
  ['Lutar com duas armas', 'Com uma arma leve em cada mão, use a ação bônus para atacar com a segunda — sem somar o modificador ao dano (a menos que tenha o estilo de luta).'],
  ['Agarrar e empurrar', 'Troque um ataque por um teste de Atletismo contra Atletismo ou Acrobacia do alvo. Sucesso: ele fica agarrado (deslocamento 0), ou é derrubado ou empurrado 1,5 m.']
];

// Criaturas de referência para o rastreador de combate: [nome, CA, PV, iniciativa, bônus de ataque, dano, tipo de dano]
// Valores típicos do SRD 5.1 — ajuste à vontade ao adicionar.
const MONSTERS = [
  ['Lobo', 13, 11, 2, 4, '2d4+2', 'perfurante'], ['Lobo atroz', 14, 37, 2, 5, '2d6+3', 'perfurante'], ['Lobisomem', 12, 58, 1, 4, '2d4+2', 'cortante'],
  ['Zumbi', 8, 22, -2, 3, '1d6+1', 'contundente'], ['Esqueleto', 13, 13, 2, 4, '1d6+2', 'perfurante'], ['Carniçal', 12, 22, 2, 4, '2d4+2', 'cortante'], ['Lívido', 13, 36, 3, 5, '2d6+3', 'cortante'],
  ['Inumano', 14, 45, 2, 4, '1d8+2', 'cortante'], ['Múmia', 11, 58, -1, 5, '2d6+3', 'contundente'], ['Cria vampírica', 15, 82, 3, 6, '2d4+3', 'cortante'], ['Vampiro', 16, 144, 4, 9, '1d8+4', 'contundente'],
  ['Sombra', 12, 16, 2, 4, '2d6+2', 'necrótico'], ['Espectro', 12, 22, 2, 4, '3d6', 'necrótico'], ['Fantasma', 11, 45, 1, 5, '4d6+3', 'necrótico'], ['Aparição', 13, 67, 3, 6, '4d8+3', 'necrótico'], ['Fogo-fátuo', 19, 22, 9, 4, '2d8', 'elétrico'],
  ['Morcego gigante', 13, 22, 3, 4, '1d6+2', 'perfurante'], ['Enxame de morcegos', 12, 22, 2, 4, '2d4', 'perfurante'], ['Enxame de ratos', 10, 24, 0, 2, '2d6', 'perfurante'], ['Enxame de corvos', 12, 24, 2, 4, '2d6', 'perfurante'],
  ['Rato gigante', 12, 7, 2, 4, '1d4+2', 'perfurante'], ['Aranha gigante', 14, 26, 3, 5, '1d8+3', 'perfurante'], ['Urso-coruja', 13, 59, 1, 7, '2d8+5', 'cortante'],
  ['Bruxa verde', 17, 82, 1, 6, '2d8+4', 'cortante'], ['Bruxa da noite', 17, 112, 2, 7, '2d8+4', 'cortante'], ['Espantalho', 11, 36, 1, 3, '2d4+1', 'cortante'], ['Gárgula', 15, 52, 0, 4, '1d6+2', 'perfurante'],
  ['Armadura animada', 18, 33, 0, 4, '1d6+2', 'contundente'], ['Golem de carne', 9, 93, -1, 7, '2d8+4', 'contundente'], ['Ogro', 11, 59, -1, 6, '2d8+4', 'contundente'], ['Troll', 15, 84, 1, 7, '2d6+4', 'cortante'],
  ['Goblin', 15, 7, 2, 4, '1d6+2', 'cortante'], ['Orc', 13, 15, 1, 5, '1d12+3', 'cortante'],
  ['Plebeu', 10, 4, 0, 2, '1d4', 'contundente'], ['Guarda', 16, 11, 1, 3, '1d6+1', 'perfurante'], ['Bandido', 12, 11, 1, 3, '1d6+1', 'cortante'], ['Capitão bandido', 15, 65, 3, 5, '1d6+3', 'cortante'],
  ['Batedor', 13, 16, 2, 4, '1d8+2', 'perfurante'], ['Cultista', 12, 9, 1, 3, '1d6+1', 'cortante'], ['Fanático de culto', 13, 33, 2, 4, '1d4+2', 'perfurante'], ['Sacerdote', 13, 27, 0, 2, '1d6', 'contundente'],
  ['Nobre', 15, 9, 1, 3, '1d8+1', 'perfurante'], ['Berserker', 13, 67, 1, 5, '1d12+3', 'cortante'], ['Veterano', 17, 58, 1, 5, '1d8+3', 'cortante'], ['Mago', 12, 40, 2, 5, '1d4+2', 'perfurante'], ['Assassino', 15, 78, 3, 6, '1d6+3', 'perfurante']
];
