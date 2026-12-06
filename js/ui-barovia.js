'use strict';
// ---------------------------------------------------------------- Barovia: dias na campanha e leitura de Tarokka
// O mestre sorteia as cartas; ficam só com ele (campaign_secrets) até revelar uma a uma.
// O texto de cada carta (o lugar, a profecia) é escrito pelo mestre.

const TK_SUITS = [
  { id: 'esp', name: 'Espadas', en: 'Swords', icon: 'sword', cards: [['Vingador', 'Avenger'], ['Paladino', 'Paladin'], ['Soldado', 'Soldier'], ['Mercenário', 'Mercenary'], ['Mirmidão', 'Myrmidon'], ['Berserker', 'Berserker'], ['Encapuzado', 'Hooded One'], ['Ditador', 'Dictator'], ['Torturador', 'Torturer'], ['Guerreiro', 'Warrior']] },
  { id: 'est', name: 'Estrelas', en: 'Stars', icon: 'star', cards: [['Transmutador', 'Transmuter'], ['Adivinho', 'Diviner'], ['Encantador', 'Enchanter'], ['Abjurador', 'Abjurer'], ['Elementalista', 'Elementalist'], ['Evocador', 'Evoker'], ['Ilusionista', 'Illusionist'], ['Necromante', 'Necromancer'], ['Conjurador', 'Conjurer'], ['Mago', 'Wizard']] },
  { id: 'moe', name: 'Moedas', en: 'Coins', icon: 'coins', cards: [['Espadachim', 'Swashbuckler'], ['Filantropo', 'Philanthropist'], ['Negociante', 'Trader'], ['Mercador', 'Merchant'], ['Membro de Guilda', 'Guild Member'], ['Mendigo', 'Beggar'], ['Ladrão', 'Thief'], ['Coletor de Impostos', 'Tax Collector'], ['Avarento', 'Miser'], ['Ladino', 'Rogue']] },
  { id: 'gli', name: 'Glifos', en: 'Glyphs', icon: 'rune', cards: [['Sacerdote', 'Priest'], ['Monge', 'Monk'], ['Missionário', 'Missionary'], ['Curandeiro', 'Healer'], ['Pastor', 'Shepherd'], ['Druida', 'Druid'], ['Anarquista', 'Anarchist'], ['Charlatão', 'Charlatan'], ['Bispo', 'Bishop'], ['Traidor', 'Traitor']] },
];
// baralho comum: 1 a 9 de cada naipe + o mestre do naipe
const TK_COMMON = TK_SUITS.flatMap(s => s.cards.map(([name, en], i) => ({ id: s.id + (i < 9 ? i + 1 : 'M'), name, en, suit: s, n: i < 9 ? String(i + 1) : 'M' })));
// alto baralho (coroa)
const TK_HIGH = [['Artefato', 'Artifact'], ['Besta', 'Beast'], ['Alquebrado', 'Broken One'], ['Senhor Sombrio', 'Dark Lord'], ['Masmorra', 'Donjon'], ['Carrasco', 'Executioner'], ['Fantasma', 'Ghost'],
  ['Cavaleiro', 'Horseman'], ['Inocente', 'Innocent'], ['Marionete', 'Marionette'], ['Brumas', 'Mists'], ['Corvo', 'Raven'], ['Vidente', 'Seer'], ['Tentador', 'Tempter']]
  .map(([name, en]) => ({ id: 'alto-' + en.toLowerCase().replace(/\s+/g, '-'), name, en }));
const TK_CARD = new Map([...TK_COMMON, ...TK_HIGH].map(c => [c.id, c]));
const TK_SLOTS = [
  { id: 'tomo', deck: 'c', name: 'Tomo de Strahd', icon: 'book', hint: 'Onde está o Tomo de Strahd.' },
  { id: 'simbolo', deck: 'c', name: 'Símbolo Sagrado de Ravenkind', icon: 'sun', hint: 'Onde está o Símbolo Sagrado.' },
  { id: 'espada', deck: 'c', name: 'Espada Solar', icon: 'sword', hint: 'Onde está a Espada Solar.' },
  { id: 'aliado', deck: 'h', name: 'Aliado', icon: 'person', hint: 'Quem pode ajudar contra Strahd.' },
  { id: 'strahd', deck: 'h', name: 'Strahd', icon: 'strahd', hint: 'Onde Strahd será enfrentado no castelo.' },
];
const tkLabel = c => c.suit ? `${c.n === 'M' ? 'Mestre de ' + c.suit.name : c.n + ' de ' + c.suit.name}: ${c.name}` : `${c.name} (alto baralho)`;

function tkPick(t, slot) {
  const used = new Set(Object.values(t.slots).map(s => s.card));
  const pool = (slot.deck === 'h' ? TK_HIGH : TK_COMMON).filter(c => !used.has(c.id));
  const r = new Uint32Array(1); crypto.getRandomValues(r);
  return pool[r[0] % pool.length].id;
}
function tkNew() {
  const t = { at: Date.now(), slots: {} };
  TK_SLOTS.forEach(sl => { t.slots[sl.id] = { card: tkPick(t, sl), text: '', shown: false }; });
  return t;
}

// carta virada (frente) ou de costas
const TK_SEEN = new Set();   // cartas já mostradas nesta tela (anima só a que acabou de ser revelada)
let TK_SEEN_AT = null;
function tkCardHtml(card, key, shown) {
  if (!card) return `<div class="tk-card back"><span class="tk-back">${icon('eye')}</span></div>`;
  const flip = shown && key && !TK_SEEN.has(key) ? ' flip' : '';
  if (shown && key) TK_SEEN.add(key);
  const ic = card.suit ? card.suit.icon : 'crown';
  return `<div class="tk-card face${card.suit ? '' : ' high'}${flip}"><span class="tk-n">${card.suit ? card.n : '♛'}</span>${icon(ic)}
    <b>${esc(card.name)}</b><small>${esc(card.en)}</small><em>${card.suit ? esc(card.suit.name) : 'Alto baralho'}</em></div>`;
}

function tarokkaCard(a) {
  const adm = isAdmin(), t = a.tarokka;
  const head = `<h2>${icon('card')} Leitura de Tarokka</h2>`;
  if (!t || !t.slots) {
    return `<div class="card tk">${head}${adm ? `<p class="muted">A vidente tira cinco cartas: três do baralho comum (onde estão o Tomo de Strahd, o Símbolo Sagrado e a Espada Solar) e duas do alto baralho (o aliado e onde enfrentar Strahd).
      As cartas ficam só com você; depois você escreve o que cada uma diz e revela aos jogadores uma de cada vez.</p>
      <button class="primary" data-act="tkDraw">${icon('card')} Tirar as cartas</button>` : '<p class="muted">A leitura das cartas ainda não foi feita.</p>'}</div>`;
  }
  if (TK_SEEN_AT !== t.at) {   // primeira vez que esta leitura aparece: nada anima
    TK_SEEN.clear(); TK_SEEN_AT = t.at;
    TK_SLOTS.forEach(sl => { if (adm || (t.slots[sl.id] || {}).shown) TK_SEEN.add(t.at + sl.id); });
  }
  const slots = TK_SLOTS.map(sl => {
    const s = t.slots[sl.id] || {}, card = TK_CARD.get(s.card);
    if (!adm) {
      return `<div class="tk-slot${s.shown ? ' on' : ''}"><div class="tk-h">${icon(sl.icon)}<b>${esc(sl.name)}</b></div>
        ${tkCardHtml(s.shown ? card : null, t.at + sl.id, s.shown)}
        <div class="tk-txt">${s.shown ? (s.text ? `<p>${esc(s.text)}</p>` : '<p class="muted small">Carta revelada.</p>') : '<p class="muted small">Ainda oculta.</p>'}</div></div>`;
    }
    return `<div class="tk-slot${s.shown ? ' on' : ''}"><div class="tk-h">${icon(sl.icon)}<b>${esc(sl.name)}</b><small>${esc(sl.hint)}</small></div>
      ${tkCardHtml(card, t.at + sl.id, true)}
      <div class="tk-txt"><small class="muted">${card ? esc(tkLabel(card)) : ''}</small>
        <textarea data-ttext="${sl.id}" placeholder="O que a carta revela: o lugar, a pessoa, a frase da vidente…">${esc(s.text || '')}</textarea>
        <div class="tk-btns"><button class="${s.shown ? 'ghost' : 'primary'} mini" data-act="tkReveal" data-s="${sl.id}">${icon(s.shown ? 'lock' : 'eye')} ${s.shown ? 'Esconder' : 'Revelar'}</button>
          ${s.shown ? '<span class="tag ok">Jogadores veem</span>' : `<button class="ghost mini" data-act="tkSwap" data-s="${sl.id}"${tipText('Trocar carta', 'Tira outra carta do mesmo baralho para esta posição.')}>Trocar carta</button>`}</div></div></div>`;
  }).join('');
  const nShown = TK_SLOTS.filter(sl => (t.slots[sl.id] || {}).shown).length;
  return `<div class="card tk">${head}
    ${adm ? `<p class="muted small">Só você vê as cartas e os textos até revelar. ${nShown}/${TK_SLOTS.length} reveladas.</p>` : ''}
    <div class="tk-grid">${slots}</div>
    ${adm ? `<div class="tk-foot"><button class="ghost" data-act="tkRevealAll" data-v="${nShown < TK_SLOTS.length ? 1 : 0}">${nShown < TK_SLOTS.length ? 'Revelar todas' : 'Esconder todas'}</button>
      <button class="ghost danger" data-act="tkDraw">Nova leitura</button></div>` : ''}</div>`;
}

// ---------------------------------------------------------------- dias em Barovia
const CLK_TIMES = [['manha', 'Manhã', 'sun'], ['tarde', 'Tarde', 'sun'], ['noite', 'Noite', 'moon']];
const clkTime = a => CLK_TIMES.find(x => x[0] === (a.clock || {}).time) || CLK_TIMES[0];
const clockText = a => `Dia ${a.clock.day} em Barovia · ${clkTime(a)[1].toLowerCase()}`;
function clockCard(a) {
  const adm = isAdmin(), k = a.clock;
  if (!k) return adm ? `<div class="card clk"><h2>${icon('hourglass')} Dias em Barovia</h2>
    <p class="muted">Conte os dias que o grupo passa em Barovia e a hora do dia. Os jogadores veem no topo da campanha.</p>
    <button class="primary" data-act="clkStart">${icon('sun')} Começar no dia 1, manhã</button></div>` : '';
  const tm = clkTime(a);
  return `<div class="card clk ${tm[0]}"><h2>${icon(tm[2])} Dia ${k.day} em Barovia <small class="muted">${esc(tm[1])}</small></h2>
    ${adm ? `<div class="clk-row"><button class="mini ghost" data-act="clkDay" data-d="-1"${k.day <= 1 ? ' disabled' : ''}>−1 dia</button>
      <b class="clk-day">Dia ${k.day}</b><button class="mini ghost" data-act="clkDay" data-d="1">+1 dia</button></div>
      <div class="chips clk-times">${CLK_TIMES.map(([id, label, ic]) => `<button class="chip ${tm[0] === id ? 'on' : ''}" data-act="clkSet" data-t="${id}">${icon(ic)} ${label}</button>`).join('')}</div>
      <div class="clk-row"><button class="primary" data-act="clkNext">${icon('next')} Avançar para ${tm[0] === 'noite' ? 'o dia ' + (k.day + 1) : CLK_TIMES[CLK_TIMES.indexOf(tm) + 1][1].toLowerCase()}</button>
        <button class="mini ghost" data-act="clkStop">Parar de contar</button></div>`
      : `<p class="muted small">${tm[0] === 'noite' ? 'A noite em Barovia é perigosa.' : 'O sol nunca aparece de verdade em Barovia, mas o dia é menos perigoso que a noite.'}</p>`}</div>`;
}

function baroviaTab(a) { return clockCard(a) + tarokkaCard(a); }

Object.assign(ACT, {
  tkDraw() {
    const a = curAdv();
    if (a.tarokka && !confirm('Fazer uma nova leitura? As cartas e os textos atuais serão substituídos.')) return false;
    a.tarokka = tkNew();
    toast('Cartas tiradas. Só você as vê até revelar.');
  },
  tkReveal(el) { const s = curAdv().tarokka.slots[el.dataset.s]; s.shown = !s.shown; },
  tkRevealAll(el) { const t = curAdv().tarokka; Object.values(t.slots).forEach(s => { s.shown = el.dataset.v === '1'; }); },
  tkSwap(el) {
    const t = curAdv().tarokka, sl = TK_SLOTS.find(x => x.id === el.dataset.s), old = t.slots[sl.id].card;
    t.slots[sl.id].card = tkPick(t, sl);
    if (t.slots[sl.id].card === old) return false;
  },
  clkStart() { curAdv().clock = { day: 1, time: 'manha' }; },
  clkDay(el) { const k = curAdv().clock; k.day = Math.max(1, k.day + +el.dataset.d); },
  clkSet(el) { curAdv().clock.time = el.dataset.t; },
  clkNext() {
    const k = curAdv().clock, i = CLK_TIMES.findIndex(x => x[0] === k.time);
    if (i >= CLK_TIMES.length - 1) { k.day++; k.time = 'manha'; } else k.time = CLK_TIMES[i + 1][0];
    toast(clockText(curAdv()) + '.');
  },
  clkStop() { if (!confirm('Parar de contar os dias? O contador some da campanha.')) return false; curAdv().clock = null; },
});
