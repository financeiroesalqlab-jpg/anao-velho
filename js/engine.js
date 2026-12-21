// Motor de regras: transforma as escolhas do personagem em números da ficha.
'use strict';

const mod = s => Math.floor((s - 10) / 2);
const sgn = n => (n >= 0 ? '+' : '') + n;
const fmtM = m => String(Math.round(m * 10) / 10).replace('.', ',') + ' m';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ordinal = n => n + 'º';
const avgHit = k => k.hd / 2 + 1;

const SPELL_N = new Map(), SPELL_EN = new Map(), FEAT_ID = new Map();
function indexData() {
  SPELLS.sort((a, b) => a.l - b.l || a.n.localeCompare(b.n, 'pt'));
  SPELLS.forEach(s => { SPELL_N.set(s.n, s); SPELL_EN.set(s.en, s); });
  FEATS.sort((a, b) => a.name.localeCompare(b.name, 'pt'));
  FEATS.forEach(f => FEAT_ID.set(f.id, f));
  BACKGROUNDS.sort((a, b) => a.name.localeCompare(b.name, 'pt'));
  for (const list of Object.values(SUBCLASSES)) list.sort((a, b) => a.name.localeCompare(b.name, 'pt'));
}
// resolve nome em inglês -> magia; devolve um objeto mínimo se não estiver no banco
const spellEn = en => SPELL_EN.get(en) || { n: en, en, l: -1, missing: true };

// ---------------------------------------------------------------- personagem
function blankChar() {
  return {
    v: 2, id: uid(), name: 'Novo personagem', player: '', alignment: '', notes: '', profs: '', portrait: '',
    race: 'humano', sub: null, dragon: 'vermelho', flexAsi: false, flexMode: '2-1', flexPicks: [], raceSkills: [], raceFeat: null, raceCantrip: null,
    bg: '', bgCustom: '', bgSkills: [],
    cls: 'guerreiro', subclass: null, level: 1,
    method: 'pointbuy', base: { for: 8, des: 8, con: 8, int: 8, sab: 8, car: 8 },
    clsSkills: [], bonusSkills: [], exp: [],
    hpGains: [], asi: {}, choices: {},
    armor: 'nenhuma', shield: false, acBonus: 0,
    weapons: [], inventory: [], coins: { pl: 0, po: 0, pe: 0, pp: 0, pc: 0 },
    spells: [], cantrips: [], extraSpells: [], tomo: [], arcanum: {}, secrets: false, xf: {},
    play: { hp: null, temp: 0, concDC: 0, slots: {}, pact: 0, res: {}, cond: [], exh: 0, ds: 0, df: 0, insp: false, hd: 0, conc: '' },
    persona: { tracos: '', ideais: '', vinculos: '', defeitos: '' }
  };
}

// converte personagens da versão 1 e completa campos novos
// personagem novo, ainda em criação (mostra os passos e o botão "Criar ficha")
const newDraft = () => Object.assign(blankChar(), { draft: true });
function migrateChar(c) {
  const b = blankChar();
  if (!c.v) {
    const old = c.skills || {};
    c.clsSkills = old.cls || []; c.exp = old.exp || [];
    if (c.background || (old.other || []).length) { c.bg = 'outro'; c.bgCustom = c.background || ''; c.bgSkills = (old.other || []).slice(0, 2); c.bonusSkills = (old.other || []).slice(2); }
    c.choices = {};
    const st = id => (FIGHTING_STYLES.find(s => s.id === id) || {}).n;
    if (c.style) c.choices.estilo = [st(c.style)].filter(Boolean);
    c.flexPicks = (c.raceChoice || []).slice();
    const k = CLASSES.find(x => x.id === c.cls);
    if (k && c.level >= k.subclassLevel) c.subclass = ({ barbaro: 'furioso', bardo: 'conhecimento', clerigo: 'vida', druida: 'terra', guerreiro: 'campeao', monge: 'mao_aberta',
      paladino: 'devocao', patrulheiro: 'cacador', ladino: 'ladrao', feiticeiro: 'linhagem_draconica', bruxo: 'corruptor', mago: 'evocacao' })[c.cls] || null;
    for (const e of Object.values(c.asi || {})) if (e.type === 'feat' && e.feat && !FEAT_ID.has(e.feat)) { e.featName = e.feat; e.feat = ''; }
    delete c.skills; delete c.background; delete c.style; delete c.style2; delete c.raceChoice;
    c.v = 2;
  }
  const out = Object.assign(b, c);
  out.play = Object.assign(blankChar().play, c.play || {});
  out.coins = Object.assign(blankChar().coins, c.coins || {});
  out.persona = Object.assign(blankChar().persona, c.persona || {});
  if (!RACES.some(r => r.id === out.race)) out.race = RACES[0].id;
  if (!CLASSES.some(k => k.id === out.cls)) out.cls = CLASSES[0].id;
  return out;
}

// ---------------------------------------------------------------- consultas básicas
const getRace = c => RACES.find(r => r.id === c.race) || RACES[0];
const getSubrace = c => { const subs = getRace(c).subraces || []; return subs.find(s => s.id === c.sub) || subs[0] || null; };
const getClass = c => CLASSES.find(k => k.id === c.cls) || CLASSES[0];
const subclassList = k => SUBCLASSES[k.id] || [];
const getSubclass = c => { const k = getClass(c); return c.level >= k.subclassLevel ? subclassList(k).find(s => s.id === c.subclass) || null : null; };
const asiLevels = k => k.asiLevels || DEFAULT_ASI;
const normChoice = x => !x ? null : typeof x === 'number' ? { n: x, from: 'any' } : { n: x.n || 0, from: x.from || 'any' };

function getBg(c) {
  if (c.bg === 'outro') return { id: 'outro', name: c.bgCustom || 'Antecedente personalizado', custom: true, skills: [], skillChoice: { n: 2, from: 'any' } };
  return BACKGROUNDS.find(b => b.id === c.bg) || null;
}

function raceProps(c) {
  const r = getRace(c), s = getSubrace(c), parts = s ? [r, s] : [r];
  const cat = k => parts.flatMap(p => p[k] || []);
  const asi = {};
  parts.forEach(p => Object.entries(p.asi || {}).forEach(([a, v]) => { asi[a] = (asi[a] || 0) + v; }));
  return {
    race: r, sub: s, name: s ? s.name : r.name, asi, asiFlex: parts.some(p => p.asiFlex), asiChoice: (s && s.asiChoice) || r.asiChoice || null,
    traits: cat('traits'), skillProf: cat('skillProf'), skillChoice: normChoice((s && s.skillChoice) || r.skillChoice), resist: cat('resist'),
    darkvision: Math.max(0, ...parts.map(p => p.darkvision || 0)), speed: (s && s.speed) || r.speed || 9, speeds: Object.assign({}, r.speeds, s && s.speeds),
    spells: cat('spells'), attacks: cat('attacks'), resources: cat('resources'), hpPerLevel: parts.reduce((n, p) => n + (p.hpPerLevel || 0), 0), ac: (s && s.ac) || r.ac || null,
    cantripChoice: (s && s.cantripChoice) || r.cantripChoice || null, feat: parts.some(p => p.feat), dragonChoice: parts.some(p => p.dragonChoice),
    size: (s && s.size) || r.size, langs: (s && s.langs) || r.langs
  };
}

// vagas de bônus racial: fixas ou à escolha (flexPicks[i] guarda a habilidade escolhida para a vaga i)
function raceBonusSlots(c, rp) {
  if (rp.asiFlex) return (c.flexMode === '1-1-1' ? [1, 1, 1] : [2, 1]).map(v => ({ amount: v, exclude: [] }));
  const fixed = Object.entries(rp.asi).map(([a, v]) => ({ amount: v, fixed: a }));
  const ch = rp.asiChoice ? Array.from({ length: rp.asiChoice.count || 1 }, () => ({ amount: rp.asiChoice.amount || 1, exclude: (rp.asiChoice.exclude || Object.keys(rp.asi)).slice() })) : [];
  const all = [...fixed, ...ch];
  if (c.flexAsi) return all.map(s => ({ amount: s.amount, exclude: [] })).sort((a, b) => b.amount - a.amount);
  return all;
}
function racialBonus(c, rp) {
  const out = {};
  raceBonusSlots(c, rp).forEach((s, i) => { const a = s.fixed || c.flexPicks[i]; if (a) out[a] = (out[a] || 0) + s.amount; });
  return out;
}

// talentos do personagem: [{feat, abil, name, from}]
function charFeats(c, k, rp, L) {
  const out = [];
  const push = (e, from) => {
    if (!e) return;
    const feat = FEAT_ID.get(e.feat || e.id);
    if (feat) out.push({ feat, abil: e.featAbil || e.abil || (feat.asi && feat.asi.from.length === 1 ? feat.asi.from[0] : ''), name: feat.name, from });
    else if (e.featName) out.push({ feat: null, name: e.featName, from });
  };
  if (rp.feat && c.raceFeat) push(c.raceFeat, rp.race.name);
  for (const lv of asiLevels(k)) if (lv <= L && c.asi[lv] && c.asi[lv].type === 'feat') push(c.asi[lv], ordinal(lv) + ' nível');
  return out;
}

function featuresAt(c, lv) {
  const k = getClass(c);
  const sc = subclassList(k).find(s => s.id === c.subclass);
  const list = (k.features[lv] || []).map(([name, desc]) => ({ lvl: lv, name, desc }));
  if (sc && lv >= k.subclassLevel) (sc.features[lv] || []).forEach(([name, desc]) => list.push({ lvl: lv, name, desc, sub: sc.name }));
  if (asiLevels(k).includes(lv)) list.push({ lvl: lv, name: 'Incremento no Valor de Habilidade', asi: true,
    desc: 'Aumente um atributo em 2, ou dois atributos em 1 (máximo 20). Alternativamente, escolha um talento.' });
  return list;
}
function featuresUpTo(c, L) { const out = []; for (let lv = 1; lv <= L; lv++) out.push(...featuresAt(c, lv)); return out; }

function asiText(e) {
  if (!e) return '';
  if (e.type === 'asi2') return `+2 ${ABIL_SHORT[e.a] || '?'}`;
  if (e.type === 'asi11') return `+1 ${ABIL_SHORT[e.a] || '?'}, +1 ${ABIL_SHORT[e.b] || '?'}`;
  const f = FEAT_ID.get(e.feat);
  return 'Talento: ' + (f ? f.name + (e.featAbil ? ` (+1 ${ABIL_SHORT[e.featAbil]})` : '') : e.featName || '—');
}

// grupos de escolha (estilos, invocações, manobras…) disponíveis no nível atual
function choiceGroups(c, L) {
  const k = getClass(c), sc = getSubclass(Object.assign({}, c, { level: L }));
  const raw = [...(k.choices || []), ...(CLASS_CHOICES[k.id] || []), ...((sc && sc.choices) || [])];
  return raw.map(g => {
    let options = g.options;
    if (options === 'ESTILOS') options = FIGHTING_STYLES.filter(s => (!g.only || g.only.includes(s.id)) && (!s.only || s.only.includes(k.id))).map(s => ({ n: s.n, d: s.d, id: s.id, src: s.src }));
    const count = (g.counts || [])[L - 1] || 0;
    const picked = (c.choices[g.id] || []).filter(n => options.some(o => o.n === n));
    return { id: g.id, name: g.name, count, options, picked, sub: sc && (sc.choices || []).includes(g) ? sc.name : null };
  }).filter(g => g.count > 0);
}
const pickedStyles = groups => groups.flatMap(g => g.picked.map(n => (FIGHTING_STYLES.find(s => s.n === n) || {}).id).filter(Boolean));

function resValue(max, L, md, pb) {
  if (typeof max === 'function') return max(L, md, pb);
  if (Array.isArray(max)) return max[L - 1] || 0;
  if (max === 'pb') return pb;
  if (max === 'nivel') return L;
  if (md[max] !== undefined) return Math.max(1, md[max]);
  return +max || 0;
}
const extraValue = (x, L) => (x.f ? x.f(L) : (x.v || [])[L - 1]) ?? '—';

// ---------------------------------------------------------------- conjuração
function spellInfo(c, k, sc, md, pb, L) {
  const def = k.caster ? k : sc && sc.caster ? sc : null;
  if (!def) return null;
  const type = def.caster, ability = def.castAbility, m = md[ability];
  const info = { type, ability, dc: 8 + pb + m, atk: pb + m, mod: m, slots: [], pact: null, arcanum: [], list: def.list, mode: def.mode || (def.known ? 'known' : 'prepared'), third: type === 'third' };
  if (type === 'full') info.slots = FULL_SLOTS[L - 1].slice();
  if (type === 'half') info.slots = L >= 2 ? FULL_SLOTS[Math.ceil(L / 2) - 1].slice() : [];
  if (type === 'artificer') info.slots = FULL_SLOTS[Math.ceil(L / 2) - 1].slice();
  if (type === 'third') info.slots = L >= 3 ? FULL_SLOTS[Math.ceil(L / 3) - 1].slice() : [];
  if (type === 'pact') {
    info.pact = { n: L >= 17 ? 4 : L >= 11 ? 3 : L >= 2 ? 2 : 1, lvl: Math.min(5, Math.ceil(L / 2)) };
    info.arcanum = [[11, 6], [13, 7], [15, 8], [17, 9]].filter(([lv]) => L >= lv).map(([, s]) => s);
  }
  info.maxLevel = info.pact ? info.pact.lvl : info.slots.length;
  info.cantrips = def.cantrips ? def.cantrips[L - 1] || 0 : 0;
  if (info.mode === 'known') { info.limit = def.known ? def.known[L - 1] || 0 : 0; info.limitLabel = 'Magias conhecidas'; }
  else {
    const half = type === 'half' || type === 'artificer';
    info.limit = info.maxLevel ? Math.max(1, m + (half ? Math.floor(L / 2) : L)) : 0;
    info.limitLabel = 'Magias preparadas';
  }
  info.always = [];
  info.expanded = [];
  if (sc) {
    for (const [lv, arr] of Object.entries(sc.spells || {})) if (L >= +lv) info.always.push(...arr.map(spellEn));
    for (const [lv, arr] of Object.entries(sc.expanded || {})) if (info.maxLevel >= +lv) info.expanded.push(...arr.map(spellEn));
    // opções escolhidas (terreno do Círculo da Terra, tipo de gênio…) também podem trazer magias
    for (const g of sc.choices || []) {
      if (!Array.isArray(g.options)) continue;
      for (const o of g.options) {
        if (!(c.choices[g.id] || []).includes(o.n)) continue;
        for (const [lv, arr] of Object.entries(o.spells || {})) if (L >= +lv) info.always.push(...arr.map(spellEn));
        for (const [lv, arr] of Object.entries(o.expanded || {})) if (info.maxLevel >= +lv) info.expanded.push(...arr.map(spellEn));
      }
    }
  }
  info.always = info.always.filter(s => !s.missing);
  info.expanded = info.expanded.filter(s => !s.missing);
  info.alwaysNames = new Set(info.always.map(s => s.n));
  info.expandedNames = new Set(info.expanded.map(s => s.n));
  return info;
}

// dano de truque escala nos níveis 5, 11 e 17
function spellDamage(s, L, castMod) {
  if (!s.dmg) return null;
  let dmg = s.dmg;
  if (s.scale && s.l === 0) {
    const mult = L >= 17 ? 4 : L >= 11 ? 3 : L >= 5 ? 2 : 1;
    dmg = dmg.replace(/^(\d+)d/, (_, n) => (+n * mult) + 'd');
  }
  return dmg.replace('MOD', String(Math.max(0, castMod || 0))).replace('+0', '');
}
// dano/cura conjurando num espaço acima do nível da magia (lê o "+1d8 por nível de espaço acima do 1º" do campo up)
function spellDamageAt(s, L, castMod, slot) {
  const dmg = spellDamage(s, L, castMod);
  if (!dmg || !slot || !s.l || slot <= s.l || !s.up) return dmg;
  const m = /^\+(\d+)(d\d+)?\b[^.;]*?por nível de espaço acima/i.exec(s.up);
  if (!m) return dmg;
  let n = +m[1] * (slot - s.l);
  if (m[2]) {
    const cap = /máximo (\d+)d/i.exec(s.up), re = new RegExp('^(\\d+)' + m[2] + '(?!\\d)');
    if (re.test(dmg)) return dmg.replace(re, (_, a) => Math.min(cap ? +cap[1] : 99, +a + n) + m[2]);
    return dmg + '+' + n + m[2];
  }
  return /^\d+$/.test(dmg) ? String(+dmg + n) : dmg + '+' + n;
}
// magias raciais "1×/descanso longo": nível em que saem (ex.: "2º nível") e se gastam um uso próprio
const racialUse = x => ({ perDay: /1×\/descanso longo/.test(x.note || ''), lvl: +((/(\d)º nível/.exec(x.note || '') || [])[1] || 0) || (x.spell ? x.spell.l : 0) });
const racialResName = s => s.n + ' (racial)';

// ---------------------------------------------------------------- cálculo completo
function calc(c) {
  const rp = raceProps(c), k = getClass(c), sc = getSubclass(c);
  const L = c.level, pb = PROF(L);
  const feats = charFeats(c, k, rp, L);
  const racial = racialBonus(c, rp);

  // --- atributos
  const sc_ = {}, md = {}, parts = {};
  for (const [a] of ABILS) {
    let asi = 0, feat = 0;
    for (const lv of asiLevels(k)) {
      if (lv > L) continue;
      const e = c.asi[lv];
      if (!e) continue;
      if (e.type === 'asi2' && e.a === a) asi += 2;
      if (e.type === 'asi11') { if (e.a === a) asi++; if (e.b === a) asi++; }
    }
    feats.forEach(f => { if (f.feat && f.feat.asi && f.abil === a) feat += f.feat.asi.amount || 1; });
    let cap = 20;
    if (k.id === 'barbaro' && L >= 20 && (a === 'for' || a === 'con')) { cap = 24; asi += 4; }
    const base = +c.base[a] || 0;
    sc_[a] = Math.min(base + (racial[a] || 0) + asi + feat, Math.max(cap, base));
    md[a] = mod(sc_[a]);
    parts[a] = { base, racial: racial[a] || 0, asi, feat };
  }

  // --- escolhas e estilos
  const groups = choiceGroups(c, L);
  const styles = pickedStyles(groups);

  // --- resistências
  const saveProf = new Set(k.saves);
  if (k.id === 'monge' && L >= 14) ABILS.forEach(([a]) => saveProf.add(a));
  if (k.id === 'ladino' && L >= 15) saveProf.add('sab');
  feats.forEach(f => { if (f.feat && f.feat.saveProf && f.abil) saveProf.add(f.abil); });
  const saves = ABILS.map(([a]) => ({ a, prof: saveProf.has(a), val: md[a] + (saveProf.has(a) ? pb : 0) }));

  // --- perícias
  const bg = getBg(c);
  const fixed = new Map();
  rp.skillProf.forEach(s => fixed.set(s, rp.name));
  ((bg && bg.skills) || []).forEach(s => fixed.set(s, bg.name));
  const scSk = sc && sc.skills && L >= (sc.skills.lvl || 0) ? sc.skills : null;
  if (scSk && scSk.fixed) scSk.fixed.forEach(s => fixed.set(s, sc.name));
  const bgCh = bg ? normChoice(bg.skillChoice) : null;
  let bonusN = (scSk && scSk.n) || 0, bonusFrom = scSk && scSk.n ? scSk.from || 'any' : [];
  feats.forEach(f => { if (f.feat && f.feat.skillsN) { bonusN += f.feat.skillsN; bonusFrom = 'any'; } });
  const skillGroups = [
    bgCh && bgCh.n ? { key: 'bgSkills', label: 'Antecedente — ' + bg.name, n: bgCh.n, from: bgCh.from } : null,
    rp.skillChoice && rp.skillChoice.n ? { key: 'raceSkills', label: 'Raça — ' + rp.name, n: rp.skillChoice.n, from: rp.skillChoice.from } : null,
    { key: 'clsSkills', label: 'Classe — ' + k.name, n: k.skillsN, from: k.skillList },
    bonusN ? { key: 'bonusSkills', label: 'Bônus de subclasse e talentos', n: bonusN, from: bonusFrom } : null
  ].filter(Boolean);
  const prof = new Set(fixed.keys());
  skillGroups.forEach(g => {
    g.from = g.from === 'any' ? SKILL_IDS : g.from;
    g.picked = (c[g.key] || []).filter(s => g.from.includes(s) && !fixed.has(s));
    g.picked.forEach(s => prof.add(s));
  });
  let expLimit = 0;
  if (k.expertise) for (const [lv, n] of Object.entries(k.expertise)) if (L >= +lv) expLimit += n;
  const expFixed = sc && sc.expertise && sc.expertise.fixed && L >= (sc.expertise.lvl || 0) ? sc.expertise.fixed.filter(s => prof.has(s)) : [];
  if (sc && sc.expertise && !sc.expertise.fixed && L >= (sc.expertise.lvl || 0)) expLimit += sc.expertise.n || 0;
  const exp = new Set([...c.exp.filter(s => prof.has(s)), ...expFixed]);
  const jack = k.jack && L >= k.jack;
  const skills = SKILLS.map(([id, name, a, desc]) => {
    const p = prof.has(id), e = exp.has(id);
    return { id, name, a, desc, prof: p, exp: e, fixed: fixed.get(id) || null, val: md[a] + (p ? pb * (e ? 2 : 1) : jack ? Math.floor(pb / 2) : 0) };
  });

  // --- pontos de vida
  const perLvl = rp.hpPerLevel + ((sc && sc.hpPerLevel) || 0) + feats.reduce((n, f) => n + ((f.feat && f.feat.hpPerLevel) || 0), 0);
  let hp = Math.max(1, k.hd + md.con) + perLvl;
  for (let i = 0; i < L - 1; i++) hp += Math.max(1, (c.hpGains[i] ?? avgHit(k)) + md.con) + perLvl;

  // --- classe de armadura
  const armor = ARMORS.find(a => a.id === c.armor) || ARMORS[0];
  const aprof = new Set([...(k.aprof || []), ...((sc && sc.armor) || [])]);
  if (sc && sc.shield) aprof.add('escudo');
  feats.forEach(f => { if (f.feat) { (f.feat.armor || []).forEach(t => aprof.add(t)); if (f.feat.shield) aprof.add('escudo'); } });
  const formula = (f, label) => ({ v: f.base + (f.abil || []).reduce((n, a) => n + md[a], 0), label, noShield: f.noShield });
  const cands = [];
  if (armor.type) cands.push({ v: armor.base + Math.min(md.des, armor.dex), label: armor.name, armored: true });
  else {
    cands.push({ v: 10 + md.des, label: 'Sem armadura' });
    if (k.ac) cands.push(formula(k.ac, 'Defesa sem Armadura'));
    if (sc && sc.ac) cands.push(formula(sc.ac, sc.name));
  }
  if (rp.ac) cands.push(formula(rp.ac, 'Armadura natural'));
  const usable = cands.filter(x => !(x.noShield && c.shield));
  const best = usable.reduce((a, b) => (b.v > a.v ? b : a), usable[0]);
  let ac = best.v, acNote = best.label;
  if (c.shield) { ac += 2; acNote += ' + escudo'; }
  if (armor.type && styles.includes('defesa')) { ac += 1; acNote += ' + estilo Defesa'; }
  feats.forEach(f => { if (f.feat && f.feat.ac) { ac += f.feat.ac; acNote += ' + ' + f.name; } });
  if (+c.acBonus) { ac += +c.acBonus; acNote += ` ${sgn(+c.acBonus)} bônus`; }
  const acWarn = [];
  if (armor.type && !aprof.has(armor.type)) acWarn.push(`Sem proficiência em armadura ${armor.type}: desvantagem em testes de FOR/DES e não conjura magias.`);
  if (c.shield && !aprof.has('escudo')) acWarn.push('Sem proficiência com escudo.');
  if (armor.str && sc_.for < armor.str) acWarn.push(`Força menor que ${armor.str}: deslocamento reduzido em 3 m.`);
  if (armor.stealth) acWarn.push('Esta armadura impõe desvantagem em Furtividade.');

  // --- deslocamento e iniciativa
  let speed = rp.speed;
  const speedNotes = [];
  if (k.id === 'barbaro' && L >= 5 && armor.type !== 'pesada') { speed += 3; speedNotes.push('Movimento Rápido'); }
  if (k.id === 'monge' && L >= 2 && !armor.type && !c.shield) { speed += L >= 18 ? 9 : L >= 14 ? 7.5 : L >= 10 ? 6 : L >= 6 ? 4.5 : 3; speedNotes.push('Movimento sem Armadura'); }
  if (sc && sc.speedBonus && L >= (sc.speedBonusLvl || 0)) { speed += sc.speedBonus; speedNotes.push(sc.name); }
  feats.forEach(f => { if (f.feat && f.feat.speedBonus) { speed += f.feat.speedBonus; speedNotes.push(f.name); } });
  let init = md.des + (jack ? Math.floor(pb / 2) : 0);
  const ib = sc && sc.initBonus;
  if (ib) init += typeof ib === 'number' ? ib : (md[ib] || 0);
  feats.forEach(f => { if (f.feat && f.feat.initBonus) init += f.feat.initBonus; });
  const perc = skills.find(s => s.id === 'percepcao');
  const passive = 10 + perc.val + feats.reduce((n, f) => n + ((f.feat && f.feat.passiveBonus) || 0), 0);

  // --- magias, recursos, extras
  const spell = spellInfo(c, k, sc, md, pb, L);
  const resources = [...(k.resources || []), ...((sc && sc.resources) || [])].filter(r => L >= (r.lvl || 1)).map(r => ({
    n: r.n, max: resValue(r.max, L, md, pb), rest: r.shortAt && L >= r.shortAt ? 'curto' : r.rest
  })).filter(r => r.max > 0);
  // recursos da raça (ex.: Mordida Fortalecedora do dhampir) e magias raciais de 1×/descanso longo
  (rp.resources || []).filter(r => L >= (r.lvl || 1)).forEach(r => { const max = resValue(r.max, L, md, pb); if (max > 0) resources.push({ n: r.n, max, rest: r.rest, race: true }); });
  const extras = [...(k.extras || []), ...((sc && sc.extras) || [])].map(x => ({ label: x.label, value: extraValue(x, L), at: l => extraValue(x, l) }));
  const racialSpells = rp.spells.filter(s => L >= (s.lvl || 1)).map(s => ({ spell: spellEn(s.en), note: s.note || '' }));
  racialSpells.forEach(x => { if (x.spell && !x.spell.missing && x.spell.l > 0 && racialUse(x).perDay) resources.push({ n: racialResName(x.spell), max: 1, rest: 'longo', spell: x.spell, race: true }); });
  // subclasses sem conjuração que mesmo assim concedem magias (Caminho da Sombra, Alma Solar…)
  const subSpells = !spell && sc && sc.spells ? Object.entries(sc.spells).filter(([lv]) => L >= +lv).flatMap(([, arr]) => arr.map(spellEn)).filter(s => !s.missing) : [];

  const d = { c, rp, race: rp.race, sub: rp.sub, k, sc, L, pb, sc_: sc_, scores: sc_, md, parts, feats, groups, styles, saves, skills, skillGroups, expLimit, expFixed, bg,
    hp, perLvl, ac, acNote, acWarn, armor, aprof, speed, speedNotes, init, passive, spell, resources, extras, racialSpells, subSpells, jack };
  d.attacks = buildAttacks(c, d);
  d.quick = quickRolls(c, d);
  return d;
}

// ---------------------------------------------------------------- ataques
const diceAvg = s => { const m = /^(\d+)d(\d+)/.exec(s); return m ? +m[1] * (+m[2] + 1) / 2 : +s || 0; };
const plus = n => (n > 0 ? '+' + n : n < 0 ? String(n) : '');

function weaponProficient(d, w) {
  const wp = d.k.wprof || {};
  if (w.id === 'desarmado') return true;
  if (wp[w.cat] || (wp.extra || []).includes(w.id)) return true;
  if (d.sc && d.sc.weapons && (d.sc.weapons === 'marcial' || d.sc.weapons === w.cat)) return true;
  return false;
}

function buildAttacks(c, d) {
  const { md, pb, k, L, styles } = d;
  const out = [];
  const monk = k.martialArts ? k.martialArts(L) : null;
  const mk = (w, e) => {
    const props = w.props || [];
    const has = p => props.some(x => x.split(':')[0] === p);
    const finesse = has('acuidade'), two = has('duas_maos'), heavy = has('pesada');
    const monkWeapon = monk && !d.armor.type && !c.shield && (w.id === 'desarmado' || w.id === 'espada_curta' || (w.cat === 'simples' && !w.rng && !two && !heavy));
    const autoAbil = w.rng ? 'des' : (finesse || monkWeapon) ? (md.des > md.for ? 'des' : 'for') : 'for';
    const abil = e.abil && e.abil !== 'auto' ? e.abil : autoAbil;
    const prof = e.prof === undefined || e.prof === null ? weaponProficient(d, w) : !!e.prof;
    const bonus = +e.bonus || 0;
    const vers = props.find(x => x.startsWith('versatil:'));
    let dice = e.two && vers ? vers.split(':')[1] : w.dmg;
    if (w.id === 'desarmado' && styles.includes('desarmado')) dice = '1d6';
    if (monkWeapon && diceAvg(monk) > diceAvg(dice)) dice = monk;
    let dmgBonus = md[abil] + bonus;
    const notes = [];
    let hit = md[abil] + (prof ? pb : 0) + bonus;
    if (w.rng && !has('arremesso') && styles.includes('arquearia')) { hit += 2; notes.push('Arquearia +2'); }
    if (!w.rng && !two && !(e.two && vers) && w.id !== 'desarmado' && styles.includes('duelismo')) { dmgBonus += 2; notes.push('Duelismo +2'); }
    if (has('arremesso') && styles.includes('arremesso')) notes.push('Arremesso +2 de dano');
    if (!prof) notes.push('sem proficiência');
    if (abil !== autoAbil && !(finesse && (abil === 'des' || abil === 'for'))) notes.unshift(`⚠ usa ${ABIL_SHORT[abil]} (o normal seria ${ABIL_SHORT[autoAbil]}; troque na aba Equipamento se não for de propósito)`);
    props.forEach(p => { const [id, v] = p.split(':'); notes.push((WEAPON_PROP[id] || [id])[0] + (v ? ` (${v})` : '')); });
    return { uid: e.uid || w.id, name: (e.name || w.n) + (bonus ? ` ${sgn(bonus)}` : ''), hit, dmg: dice + plus(dmgBonus), dt: w.dt, abil, prof, bonus, notes: notes.join(', '), weapon: w };
  };
  (c.weapons || []).forEach(e => {
    if (e.custom) { out.push({ uid: e.uid, name: e.name || 'Ataque', hit: +e.hit || 0, dmg: e.dmg || '1d4', dt: e.dt || '', notes: e.notes || '', custom: true }); return; }
    const w = WEAPONS.find(x => x.id === e.id);
    if (w) out.push(mk(w, e));
  });
  d.rp.attacks.forEach(a => {
    const m = md[a.abil] || 0;
    out.push({ uid: 'nat_' + a.n, name: a.n, hit: m + pb, dmg: a.dmg + plus(m), dt: a.dt || '', notes: 'arma natural (' + ABIL_SHORT[a.abil] + ')', natural: true });
  });
  out.push(Object.assign(mk(WEAPONS[0], {}), { uid: 'desarmado', natural: true }));
  return out;
}

// rolagens rápidas específicas de classe
function quickRolls(c, d) {
  const { k, L, md } = d, out = [];
  if (k.id === 'ladino') out.push({ label: 'Ataque Furtivo', expr: Math.ceil(L / 2) + 'd6' });
  if (k.id === 'paladino' && L >= 2) out.push({ label: 'Destruição Divina (1º)', expr: '2d8' }, { label: 'Destruição Divina (2º)', expr: '3d8' }, { label: 'Destruição Divina contra morto-vivo ou corruptor (1º)', expr: '3d8' });
  if ([...c.spells, ...c.extraSpells || []].includes('Marca do Caçador')) out.push({ label: 'Marca do Caçador', expr: '1d6' });
  if (d.sc && d.sc.id === 'andarilho_sombras') out.push({ label: 'Emboscador Temível (1º turno)', expr: '1d8' });
  if (k.id === 'guerreiro') out.push({ label: 'Retomar o Fôlego', expr: '1d10+' + L });
  if (k.id === 'bardo') out.push({ label: 'Inspiração de Bardo', expr: '1' + extraValue(k.extras[0], L) });
  if (k.id === 'barbaro') out.push({ label: 'Dano de Fúria', expr: String(L >= 16 ? 4 : L >= 9 ? 3 : 2) });
  if (k.id === 'monge') out.push({ label: 'Artes Marciais', expr: k.martialArts(L) + plus(Math.max(md.des, md.for)) });
  if (k.id === 'clerigo' && L >= 2) out.push({ label: 'Curar (Palavra Curativa)', expr: '1d4' + plus(md.sab) });
  if (d.rp.dragonChoice) out.push({ label: 'Arma de Sopro', expr: (L >= 16 ? 5 : L >= 11 ? 4 : L >= 6 ? 3 : 2) + 'd6' });
  out.push({ label: `Dado de Vida (d${k.hd})`, expr: `1d${k.hd}` + plus(md.con) });
  return out;
}

// ---------------------------------------------------------------- estado em jogo
function playState(c, d) {
  const p = c.play;
  if (p.hp === null || p.hp === undefined || c.draft) p.hp = d.hp; // em criação: sempre vida cheia
  else if (typeof p.max === 'number' && d.hp > p.max) p.hp += d.hp - p.max; // máximo subiu (nível, CON): ganha a diferença
  if (p.hp > d.hp) p.hp = d.hp;
  p.max = d.hp;
  return p;
}
function longRest(c, d) {
  const p = c.play;
  p.hp = d.hp; p.temp = 0; p.slots = {}; p.pact = 0; p.res = {}; p.ds = 0; p.df = 0;
  p.hd = Math.max(0, (p.hd || 0) - Math.max(1, Math.floor(d.L / 2)));
  if (p.exh > 0) p.exh--;
  p.cond = p.cond.filter(x => x !== 'Concentrando');
}
function shortRest(c, d) {
  const p = c.play;
  p.pact = 0;
  d.resources.forEach(r => { if (r.rest === 'curto') delete p.res[r.n]; });
}
