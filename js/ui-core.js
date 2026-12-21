// Núcleo da interface: estado, ícones, tooltips, dados, barra lateral e moldura do personagem.
'use strict';
const APP_VERSION = '2.15.0';   // atualizar junto com package.json

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const STORE_KEY = 'forja5e_v2', OLD_KEY = 'forja5e_personagens';

let S = null;
const TABS = {};     // id -> { label, icon, render(c, d) }
const ACT = {};      // clique:   ACT[nome](el, c, ev)  — devolver false evita salvar/redesenhar
const CH = {};       // mudança:  CH[nome](el, c, ev)
const LOG = [];      // histórico de rolagens (não é salvo)

function loadState() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { raw = null; }
  if (!raw) {
    let old = [];
    try { old = JSON.parse(localStorage.getItem(OLD_KEY)) || []; } catch { old = []; }
    raw = { chars: old, advs: [], ui: {} };
  }
  S = { chars: (raw.chars || []).map(migrateChar), advs: raw.advs || [],
    ui: Object.assign({ view: 'char', char: null, adv: null, tab: 'origem', dockTab: 'ficha', rollMode: 'normal' }, raw.ui) };
  if (!S.chars.some(c => c.id === S.ui.char)) S.ui.char = S.chars.length ? S.chars[0].id : null;
  if (!TABS[S.ui.tab]) S.ui.tab = 'origem';
  if (!S.chars.length) S.ui.view = 'home';
  draftStartTab();
}
// a ficha aberta sumiu (excluída, apagada pelo mestre…): vai para outra ficha própria ou para o Início
function fixView() {
  if (S.chars.some(c => c.id === S.ui.char)) return;
  const next = S.chars.find(x => ownChar(x) && !x.npc && !x.draft) || (isAdmin() ? S.chars[0] : null);
  if (next) S.ui.char = next.id;
  else { S.ui.char = null; if (S.ui.view === 'char') S.ui.view = 'home'; }
}
// ficha ainda em criação (ex.: primeiro login) abre nos passos de criação, não em "Em jogo"
function draftStartTab() {
  const c = S && S.chars.find(x => x.id === S.ui.char);
  if (S.ui.view === 'char' && c && c.draft && !draftSteps(calc(c), c).includes(S.ui.tab)) S.ui.tab = 'origem';
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
const cur = () => S.chars.find(c => c.id === S.ui.char) || S.chars[0];
const curAdv = () => S.advs.find(a => a.id === S.ui.adv) || null;

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, Math.min(9000, Math.max(2800, String(msg).length * 55)));   // aviso longo fica mais tempo
}

// ---------------------------------------------------------------- ícones
const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 512 512" aria-hidden="true">${ICONS[name] || ICONS.person}</svg>`;
const RACE_ICON = [['meio_elfo', 'r_meio_elfo'], ['meio_orc', 'r_meio_orc'], ['anao', 'r_anao'], ['elfo', 'r_elfo'], ['halfling', 'r_halfling'], ['draconato', 'r_draconato'],
  ['gnomo', 'r_gnomo'], ['tiferino', 'r_tiferino'], ['tiefling', 'r_tiferino'], ['dhampir', 'r_dhampir'], ['hexblood', 'r_hexblood'], ['renascido', 'r_renascido'],
  ['reborn', 'r_renascido'], ['linhagem', 'r_linhagem'], ['aasimar', 'r_aasimar'], ['tabaxi', 'r_tabaxi'], ['goliath', 'r_goliath'], ['golias', 'r_goliath'],
  ['firbolg', 'r_firbolg'], ['kenku', 'r_kenku'], ['trit', 'r_tritao'], ['aarakocra', 'r_aarakocra'], ['genasi', 'r_genasi'], ['tortle', 'r_tortle'],
  ['harengon', 'r_harengon'], ['fada', 'r_fada'], ['fairy', 'r_fada'], ['satiro', 'r_satiro'], ['coruj', 'r_coruj'], ['owlin', 'r_coruj'], ['gith', 'r_gith'],
  ['changeling', 'r_changeling'], ['leonin', 'r_leonin'], ['loxodon', 'r_loxodon'], ['centauro', 'r_centauro'], ['minotauro', 'r_minotauro'], ['vedalken', 'r_vedalken'],
  ['hobgoblin', 'r_hobgoblin'], ['goblin', 'r_goblin'], ['bugbear', 'r_bugbear'], ['kobold', 'r_kobold'], ['orc', 'r_orc'], ['lagarto', 'r_lagarto'], ['lizard', 'r_lagarto'],
  ['yuan', 'r_yuan'], ['forjado', 'r_forjado'], ['warforged', 'r_forjado'], ['metamorfo', 'r_metamorfo'], ['shifter', 'r_metamorfo'], ['kalashtar', 'r_kalashtar'],
  ['locathah', 'r_locathah'], ['humano', 'r_humano']];
const raceIcon = id => (RACE_ICON.find(([p]) => id.includes(p)) || [0, 'r_humano'])[1];
// retrato do personagem (imagem enviada) ou, sem imagem, o ícone da classe
const advPic = a => (a.image ? `<img class="portrait" src="${esc(a.image)}" alt="">` : icon(a.icon || 'castle'));
const portrait = (c, k) => (c.portrait ? `<img class="portrait" src="${esc(c.portrait)}" alt="">` : icon(k.icon || k.id));
const srcTag = src => (src && src !== 'SRD' && src !== 'PHB' ? `<span class="src"${tip(esc(SOURCES[src] || src))}>${esc(src)}</span>` : '');

// ---------------------------------------------------------------- tooltips
let TIPS = [];
function tip(html) { return ` data-tip="${TIPS.push(html) - 1}"`; }
const tipBox = (title, sub, body) => `<div class="tt-title">${title}</div>${sub ? `<div class="tt-sub">${sub}</div>` : ''}${body ? `<div class="tt-body">${body}</div>` : ''}`;
const tipText = (title, body, sub) => tip(tipBox(esc(title), sub ? esc(sub) : '', esc(body)));

function spellTipHtml(s) {
  if (!s) return '';
  if (s.missing) return tipBox(esc(s.en), '', 'Magia ainda sem descrição no banco de dados.');
  const lvl = s.l === 0 ? 'Truque' : `${s.l}º nível`;
  const tags = [s.rit ? 'ritual' : '', s.conc ? 'concentração' : ''].filter(Boolean).join(' · ');
  const classes = s.cl.split('').map(x => CLASS_CODES[x]).filter(Boolean).join(', ');
  const fx = [];
  if (s.dmg) fx.push(`${s.dt === 'cura' ? 'Cura' : 'Dano'}: <b>${esc(s.dmg.replace('MOD', 'mod.'))}</b>${s.dt && s.dt !== 'cura' ? ' ' + esc(s.dt) : ''}${s.scale ? ' (aumenta nos níveis 5, 11 e 17)' : ''}`);
  if (s.save) fx.push(`Resistência de <b>${ABIL_NAME[s.save]}</b>`);
  if (s.atk) fx.push(`Ataque mágico ${s.atk === 'dist' ? 'à distância' : 'corpo a corpo'}`);
  return `<div class="tt-title">${esc(s.n)}</div>
    <div class="tt-sub">${lvl} · ${esc(s.s)}${tags ? ' · ' + tags : ''}</div>
    <div class="tt-grid"><b>Conjuração</b><span>${esc(s.t)}</span><b>Alcance</b><span>${esc(s.r)}</span><b>Componentes</b><span>${esc(s.c)}</span><b>Duração</b><span>${s.conc ? 'Concentração, ' : ''}${esc(s.d)}</span></div>
    ${fx.length ? `<div class="tt-fx">${fx.join(' · ')}</div>` : ''}
    <div class="tt-body">${esc(s.desc)}</div>
    ${s.up ? `<div class="tt-up"><b>Em níveis superiores:</b> ${esc(s.up)}</div>` : ''}
    <div class="tt-foot">${esc(s.en)} · ${esc(SOURCES[s.src] || s.src)}${classes ? '<br>' + classes : ''}</div>`;
}

// ---------------------------------------------------------------- apoio para descrições
const firstSentence = (t, max = 130) => { const s = String(t || ''); const m = /^.*?[.!?](\s|$)/.exec(s); const out = (m ? m[0] : s).trim(); return out.length > max ? out.slice(0, max - 1).trimEnd() + '…' : out; };
const normName = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// procura, entre as características que o personagem já tem, a que explica um recurso ou valor de classe
const FEATURE_ALIAS = { 'pontos de feiticaria': 'Fonte de Magia', 'magias no grimorio': 'Conjuração', 'infusoes conhecidas': 'Infundir Item', 'itens infundidos': 'Infundir Item', ataques: 'Ataque Extra', 'ataque furtivo': 'Ataque Furtivo', 'maldicoes conhecidas': 'Maldição de Sangue', 'elixires por descanso': 'Elixir Experimental' };
const FEATURE_STOP = new Set(['dados', 'magia', 'magias', 'nivel', 'maximo', 'conhecidas', 'conhecidos', 'bonus', 'forma', 'formas', 'ataque', 'ataques']);
function featureDesc(c, d, name) {
  const feats = featuresUpTo(c, d.L).filter(f => !f.asi && (!f.sub || d.sc)).reverse();
  const nm = f => normName(f.name);
  const find = key => (key.length < 2 ? null : feats.find(x => nm(x) === key)
    || (key.length >= 4 ? feats.find(x => nm(x).startsWith(key) || key.startsWith(nm(x))) || feats.find(x => nm(x).length > 3 && (nm(x).includes(key) || key.includes(nm(x)))) : null));
  const raw = String(name), base = normName(raw), paren = /\((.*?)\)/.exec(raw);
  const keys = [FEATURE_ALIAS[base] ? normName(FEATURE_ALIAS[base]) : '', base, paren ? normName(paren[1]) : ''].filter(Boolean);
  for (const k of keys) { const f = find(k); if (f) return f.desc; }
  // última tentativa: uma palavra marcante em comum (ex.: "Dados de Superioridade" → "Superioridade em Combate")
  for (const w of keys.join(' ').split(' ').filter(x => x.length >= 5 && !FEATURE_STOP.has(x))) {
    const f = feats.find(x => nm(x).split(' ').some(y => y.startsWith(w.slice(0, 7))));
    if (f) return f.desc;
  }
  return '';
}
// guarda rolagem e texto de campos marcados com data-keep enquanto a tela é redesenhada
function keepState() {
  const st = $$('[data-keep]').map(el => ({ k: el.dataset.keep, top: el.scrollTop, val: el.tagName === 'INPUT' ? el.value : null, focus: document.activeElement === el }));
  return () => st.forEach(s => {
    const el = $(`[data-keep="${s.k}"]`);
    if (!el) return;
    if (s.val !== null) { if (s.val) { el.value = s.val; el.dispatchEvent(new Event('input', { bubbles: true })); } if (s.focus) el.focus(); }
    else el.scrollTop = s.top;
  });
}

let tipTarget = null;
function showTip(el) {
  const box = $('#tooltip');
  let html = '';
  if (el.dataset.spell) html = spellTipHtml(SPELL_N.get(el.dataset.spell) || { en: el.dataset.spell, missing: true });
  else html = TIPS[+el.dataset.tip] || '';
  if (!html) return hideTip();
  box.innerHTML = html; box.hidden = false;
  const r = el.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight, vw = innerWidth, vh = innerHeight;
  let x = r.right + 10, y = r.top;
  if (x + bw > vw - 8) x = r.left - bw - 10;
  if (x < 8) { x = Math.min(Math.max(8, r.left), vw - bw - 8); y = r.bottom + 8; if (y + bh > vh - 8) y = r.top - bh - 8; }
  y = Math.max(8, Math.min(y, vh - bh - 8));
  box.style.left = x + 'px'; box.style.top = y + 'px';
}
function hideTip() { $('#tooltip').hidden = true; tipTarget = null; }
document.addEventListener('mouseover', ev => {
  const el = ev.target.closest && ev.target.closest('[data-tip],[data-spell]');
  if (el === tipTarget) return;
  tipTarget = el;
  if (el) showTip(el); else hideTip();
});
document.addEventListener('scroll', hideTip, true);
document.addEventListener('touchstart', ev => {
  const el = ev.target.closest && ev.target.closest('[data-tip],[data-spell]');
  if (!el && !(ev.target.closest && ev.target.closest('#tooltip'))) hideTip();
}, { passive: true });

// ---------------------------------------------------------------- dados
const rollDie = d => 1 + Math.floor(Math.random() * d);
function rollExpr(expr, opt = {}) {
  const clean = String(expr).replace(/\s+/g, '').toLowerCase();
  const re = /([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g;
  let m, total = 0, nat = null, first = true, flat = 0;
  const parts = [], dice = [];   // dice: cada dado rolado, para a animação
  while ((m = re.exec(clean))) {
    if (m[3]) {
      const sign = m[1] === '-' ? -1 : 1, die = Math.min(1000, +m[3]);
      let n = Math.min(100, +(m[2] || 1));
      if (opt.crit && die !== 20) n *= 2;
      let rolls = Array.from({ length: n }, () => rollDie(die)), shown = rolls.join(', ');
      if (die === 20 && n === 1 && first && opt.adv) {
        const r2 = rollDie(20), keep = opt.adv === 'adv' ? Math.max(rolls[0], r2) : Math.min(rolls[0], r2);
        const dropFirst = keep !== rolls[0];
        dice.push({ die, v: rolls[0], drop: dropFirst, sign }, { die, v: r2, drop: !dropFirst, sign });
        shown = `${rolls[0]} e ${r2} → ${keep}`; rolls = [keep];
      } else rolls.forEach(v => dice.push({ die, v, sign }));
      if (die === 20 && n === 1 && first) nat = rolls[0];
      total += sign * rolls.reduce((a, b) => a + b, 0);
      parts.push(`${sign < 0 ? '− ' : parts.length ? '+ ' : ''}${n}d${die} [${shown}]`);
    } else {
      const sign = m[4] === '-' ? -1 : 1;
      total += sign * +m[5]; flat += sign * +m[5];
      parts.push(`${sign < 0 ? '−' : '+'} ${m[5]}`);
    }
    first = false;
  }
  return { total, detail: parts.join(' ').replace(/^\+ /, ''), nat, dice, flat };
}

function doRoll(o) {
  const expr = String(o.expr || '').trim();
  if (!/\d/.test(expr)) return null;
  const isD20 = /^1?d20/i.test(expr.replace(/\s/g, ''));
  const mode = o.adv !== undefined ? o.adv : S.ui.rollMode === 'normal' ? null : S.ui.rollMode;
  const r = rollExpr(expr, { adv: isD20 ? mode : null, crit: o.crit });
  const e = Object.assign({ id: uid(), time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }, o, r,
    { expr, adv: isD20 ? mode : null, critHit: isD20 && r.nat === 20, fumble: isD20 && r.nat === 1 });
  if (o.dc) e.success = r.total >= +o.dc;
  LOG.unshift(e);
  if (LOG.length > 80) LOG.pop();
  if (!o.silent) { showRollPop(e); renderDockLog(); }
  return e;
}

// cada dado vira uma "ficha" com o formato do dado (d4 triângulo, d6 quadrado, d20 hexágono…)
const dieShape = d => ([4, 6, 8, 12, 20].includes(d) ? 'd' + d : d === 10 || d === 100 ? 'd10' : 'd6');
function diceTokens(e) {
  const list = e.dice || [], show = list.slice(0, 14);
  return show.map((x, i) => `<span class="dtok ${dieShape(x.die)} ${x.drop ? 'drop' : x.v === x.die ? 'max' : x.v === 1 ? 'min' : ''}" data-die="${x.die}" data-v="${x.v}" style="--i:${i}"><i>${x.v}</i></span>`).join('') +
    (list.length > show.length ? `<span class="dmod">+${list.length - show.length} dados</span>` : '') +
    (e.flat ? `<span class="dmod">${e.flat > 0 ? '+' : '−'} ${Math.abs(e.flat)}</span>` : '');
}
function rollEntryHtml(e, big) {
  const cls = e.critHit ? 'crit' : e.fumble ? 'fumble' : e.success === false ? 'fumble' : e.success === true ? 'okroll' : '';
  const kind = e.kind === 'dmg' ? (e.dt === 'cura' ? 'k-heal' : 'k-dmg') : '';
  const dmgBtn = e.dmg ? `<button class="mini" data-roll="${esc(e.dmg)}" data-label="Dano — ${esc((e.label || '').replace(/^Ataque — /, ''))}" data-kind="dmg" data-dt="${esc(e.dt || '')}" data-who="${esc(e.who || '')}" ${e.critHit ? 'data-crit="1"' : ''}>${icon('clash')} ${e.critHit ? 'Dano crítico' : 'Rolar dano'} (${esc(e.dmg)})</button>` : '';
  const mode = `${e.adv === 'adv' ? ' · vantagem' : e.adv === 'dis' ? ' · desvantagem' : ''}${e.crit ? ' · crítico (dados dobrados)' : ''}`;
  const verdict = e.critHit ? '<em class="critline">20 natural — acerto crítico!</em>' : e.fumble ? '<em class="fumbleline">1 natural — falha crítica</em>'
    : e.success === true ? `<em class="okline">Sucesso contra CD ${e.dc}</em>` : e.success === false ? `<em class="fumbleline">Falha contra CD ${e.dc}</em>` : '';
  if (big) return `<div class="roll big ${kind}" data-cls="${cls}">
    <button class="pop-x" data-act="closeRoll">✕</button>
    <div class="roll-total"><span>${e.total}</span></div>
    <div class="roll-info"><b>${esc(e.label || e.expr)}</b>${e.who ? `<span class="who">${esc(e.who)}</span>` : ''}
      <div class="roll-dice">${diceTokens(e)}</div>
      <small>${esc(e.expr)}${mode}${e.dt && e.kind === 'dmg' ? ' · ' + esc(e.dt) : ''}</small>
      <div class="roll-after">${verdict}${dmgBtn}</div></div></div>`;
  return `<div class="roll ${cls} ${kind}">
    <div class="roll-total">${e.total}</div>
    <div class="roll-info"><b>${esc(e.label || e.expr)}</b>${e.who ? `<span class="who">${esc(e.who)}</span>` : ''}
      <small>${esc(e.expr)}${mode} → ${esc(e.detail)}${e.dt && e.kind === 'dmg' ? ' ' + esc(e.dt) : ''}</small>
      ${verdict}${dmgBtn}</div>
    <span class="time">${e.time}</span></div>`;
}
function showRollPop(e) {
  const p = $('#rollpop');
  p.innerHTML = rollEntryHtml(e, true);
  p.hidden = false;
  p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
  animateRoll(p, e);
  clearTimeout(showRollPop._t);
  showRollPop._t = setTimeout(() => { p.hidden = true; }, e.dmg ? 11000 : 6500);
}
// animação: os dados "giram" trocando de número, param um a um e só então o total aparece
function animateRoll(p, e) {
  const card = $('.roll', p), toks = $$('.dtok', p), tot = $('.roll-total span', p);
  const land = () => { card.classList.remove('rolling'); card.classList.add('landed'); if (card.dataset.cls) card.classList.add(card.dataset.cls); tot.textContent = e.total; toks.forEach(t => { t.firstElementChild.textContent = t.dataset.v; t.classList.add('set'); }); };
  clearInterval(animateRoll._i);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !toks.length) return land();
  card.classList.add('rolling');
  const t0 = performance.now(), step = Math.min(70, 420 / toks.length), end = 380 + step * toks.length;
  const hi = Math.max(6, Math.abs(e.total) * 2);
  animateRoll._i = setInterval(() => {
    const t = performance.now() - t0;
    toks.forEach((tk, i) => {
      if (tk.classList.contains('set')) return;
      if (t > 300 + i * step) { tk.firstElementChild.textContent = tk.dataset.v; tk.classList.add('set'); }
      else tk.firstElementChild.textContent = rollDie(+tk.dataset.die);
    });
    if (t >= end) { clearInterval(animateRoll._i); land(); } else tot.textContent = rollDie(hi);
  }, 45);
}
function renderDockLog() {
  const el = $('#dockLog');
  if (el) el.innerHTML = LOG.length ? LOG.map(e => rollEntryHtml(e)).join('') : '<p class="muted small">Nenhuma rolagem ainda. Clique em qualquer perícia, resistência, ataque ou dado.</p>';
  const last = $('#dockLast');
  if (last) last.innerHTML = LOG.length ? rollEntryHtml(LOG[0]) : '';
  const cnt = $('#dockCnt');
  if (cnt) cnt.textContent = LOG.length || '';
}
// atributos de rolagem para qualquer elemento clicável
const rollAttr = (expr, label, extra = {}) => ` data-roll="${esc(expr)}" data-label="${esc(label)}"` +
  Object.entries(extra).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
const d20 = n => '1d20' + (n > 0 ? '+' + n : n < 0 ? n : '');

// ---------------------------------------------------------------- pendências do personagem
function pending(c, d) {
  const out = [];
  // sec = quadro (data-sec) onde o jogador resolve a pendência
  const add = (tab, msg, sec) => out.push({ tab, msg, sec });
  if (!String(c.name || '').trim()) add('origem', 'Dê um nome ao personagem', 'id');
  raceBonusSlots(c, d.rp).forEach((s, i) => { if (!s.fixed && !c.flexPicks[i]) add('origem', `Escolha onde aplicar o bônus racial de +${s.amount}`, 'raca'); });
  if (d.rp.feat && !c.raceFeat) add('origem', 'Escolha o talento da raça', 'raca');
  if (!c.bg) add('origem', 'Escolha um antecedente', 'bg');
  if (d.L >= d.k.subclassLevel && !d.sc && subclassList(d.k).length) add('classe', `Escolha ${d.k.subclassType}`, 'sub');
  d.groups.forEach((g, gi) => { if (g.picked.length < g.count) add('classe', `${g.name}: falta escolher ${g.count - g.picked.length}`, 'grp' + gi); });
  if (c.method === 'pointbuy') { let sp = 0; for (const [a] of ABILS) sp += POINT_COST[c.base[a]] ?? 0; if (sp < 27) add('atributos', `Ainda sobram ${27 - sp} pontos de atributo para distribuir`, 'attr'); }
  for (const lv of asiLevels(d.k)) if (lv <= d.L && !c.asi[lv]) add('atributos', `Aumento de atributo do ${ordinal(lv)} nível não escolhido`, 'asi');
  d.skillGroups.forEach(g => { if (g.picked.length < g.n) add('pericias', `Perícias (${g.label}): falta escolher ${g.n - g.picked.length}`, 'skills'); });
  const nExp = d.skills.filter(s => s.exp && !d.expFixed.includes(s.id)).length;
  if (d.expLimit > nExp) add('pericias', `Especialização: falta escolher ${d.expLimit - nExp}`, 'skills');
  if (d.spell) {
    const st = spellCounts(c, d);
    if (st.cantrips < d.spell.cantrips) add('magias', `Truques: falta escolher ${d.spell.cantrips - st.cantrips}`, 'cantrips');
    if (st.spells < d.spell.limit) add('magias', `${d.spell.limitLabel}: falta escolher ${d.spell.limit - st.spells}`, 'spells');
  }
  if (typeof tomeOn === 'function' && tomeOn(c)) { const n = (c.tomo || []).filter(x => SPELL_N.get(x)).length; if (n < 3) add('magias', `Livro das Sombras (Pacto do Tomo): falta escolher ${3 - n} truque${3 - n > 1 ? 's' : ''}`, 'tomo'); }
  return out;
}

// ---------------------------------------------------------------- barra lateral
function renderSide() {
  const c0 = cur();
  const charLi = c => {
    const k = getClass(c), rp = raceProps(c);
    return `<li data-act="selChar" data-id="${c.id}" class="${S.ui.view === 'char' && c === c0 ? 'active' : ''}${c.npc ? ' npc' : ''}${c.draft ? ' is-draft' : ''}" style="--cls:${k.color || '#d9a441'}">
          <span class="badge${c.portrait ? ' has-img' : ''}">${portrait(c, k)}</span><span class="li-txt"><b>${esc(c.name || 'Sem nome')}</b><small>${peekOnly(c) ? (c.npc ? 'NPC' : 'Jogador' + ownerTag(c)) : c.draft ? `<em class="draft-mini">em criação</em> ${esc(k.name)}${ownerTag(c)}` : `${esc(rp.name)} · ${esc(k.name)} ${c.level}${c.npc ? '' : ownerTag(c)}`}</small></span></li>`;
  };
  const pcs = S.chars.filter(c => !c.npc), npcs = S.chars.filter(c => c.npc);
  // a barra é redesenhada a cada clique: guarda a rolagem para a lista não pular para o topo
  const oldScroll = $('#side .side-scroll'), sideTop = oldScroll ? oldScroll.scrollTop : 0;
  $('#side').innerHTML = `
    <div class="brand">${icon(CLOUD ? 'r_anao' : 'bat', 'brand-ic')}<div><b>${CLOUD ? 'Anão Velho' : 'Forja de Heróis'}</b><small>${CLOUD ? (isAdmin() ? 'Mestre' : 'D&amp;D 5ª edição') : '5ª edição'}</small></div></div>
    <div class="side-scroll">
      <button class="side-home${S.ui.view === 'home' ? ' active' : ''}" data-act="goHome">${icon('castle')} Início</button>
      <h3>${icon('person')} Personagens</h3>
      <ul class="side-list">${pcs.map(charLi).join('')}</ul>
      <button class="ghost wide" data-act="newChar">+ Criar personagem</button>
      ${!CLOUD || isAdmin() ? npcSideHtml(npcs, charLi, c0) : ''}
      <h3>${icon('map')} ${CLOUD ? 'Campanhas' : 'Aventuras'}</h3>
      <ul class="side-list">${S.advs.map(a => `<li data-act="selAdv" data-id="${a.id}" class="${S.ui.view === 'adv' && S.ui.adv === a.id ? 'active' : ''}" style="--cls:#b3283a">
        <span class="badge${a.image ? ' has-img' : ''}">${advPic(a)}</span><span class="li-txt"><b>${esc(a.name)}</b><small>${a.members.length} personagem(ns)</small></span></li>`).join('')}</ul>
      ${!CLOUD ? '<button class="ghost wide" data-act="newAdv">+ Nova aventura</button>' : isAdmin() ? '<button class="ghost wide" data-act="newAdv">+ Nova campanha</button>' : '<button class="ghost wide" data-act="joinCamp">+ Entrar numa campanha</button>'}
    </div>
    ${cloudFoot()}
    ${typeof canInstall === 'function' && canInstall() ? `<button class="install-btn" data-act="installApp">${icon('char')} Instalar como aplicativo</button>` : ''}
    <div class="side-foot">
      <button class="ghost" data-act="importFile"${tipText('Importar', 'Carrega um personagem (.json) ou um backup completo.')}>Importar</button>
      <button class="ghost" data-act="exportAll"${tipText('Backup', 'Salva todos os personagens e aventuras num único arquivo.')}>Backup</button>
      <button class="ghost" data-act="rules"${tipText('Regras rápidas', 'Resumo das regras mais usadas na mesa: vantagem, ações do turno, descansos, concentração, 0 PV…')}>Regras</button>
      <button class="ghost" data-act="about">Sobre</button>
    </div>
    <p class="side-ver">versão ${APP_VERSION}</p>`;
  const newScroll = $('#side .side-scroll');
  if (newScroll) newScroll.scrollTop = sideTop;
}
// NPCs da barra lateral: seção que abre e fecha, com os NPCs em caixas por lugar (campo "Lugar" da ficha)
const NO_PLACE = 'Sem lugar';
const npcPlace = c => (c.npcPlace || '').trim();
function npcPlaces() { return [...new Set(S.chars.filter(c => c.npc).map(npcPlace).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')); }
function npcSideHtml(npcs, charLi, c0) {
  const open = S.ui.npcOpen !== false, closed = S.ui.npcClosed || {};
  const tip = CLOUD ? tipText('NPCs', 'Clique para abrir ou fechar a lista. Fichas completas de NPCs: só o mestre vê, elas nunca vão para os jogadores, mesmo quando colocadas num capítulo da campanha.') : tipText('NPCs', 'Clique para abrir ou fechar a lista.');
  let html = `<h3 class="sec-toggle" data-act="npcSec"${tip}>${icon('ghost')} NPCs <span class="cnt">${npcs.length}</span><span class="caret">${open ? '▾' : '▸'}</span></h3>`;
  if (!open) return html;
  const groups = npcPlaces().map(p => [p, npcs.filter(c => npcPlace(c) === p)]);
  const loose = npcs.filter(c => !npcPlace(c));
  if (loose.length) groups.push([NO_PLACE, loose]);
  if (groups.length > 1 || (groups.length === 1 && groups[0][0] !== NO_PLACE)) {
    html += `<div class="npc-all"><button class="mini ghost" data-act="npcAll" data-v="open">Abrir todas</button><button class="mini ghost" data-act="npcAll" data-v="close">Fechar todas</button></div>`;
    html += groups.map(([p, list]) => {
      const isOpen = !closed[p] || list.includes(c0);   // a caixa do NPC aberto fica sempre visível
      return `<div class="npc-box${isOpen ? ' open' : ''}">
        <div class="npc-box-head" data-act="npcBox" data-g="${esc(p)}"><span class="caret">${isOpen ? '▾' : '▸'}</span><b>${esc(p)}</b><span class="cnt">${list.length}</span>${p !== NO_PLACE ? `<button class="mini ghost npc-box-add" data-act="newNpc" data-place="${esc(p)}"${tipText('Novo NPC aqui', 'Cria um NPC já dentro de ' + p + '.')}>+</button>` : ''}</div>
        ${isOpen ? `<ul class="side-list">${list.map(charLi).join('')}</ul>` : ''}</div>`;
    }).join('');
  } else html += `<ul class="side-list">${npcs.map(charLi).join('')}</ul>`;
  return html + `<button class="ghost wide" data-act="newNpc">+ Novo NPC</button>`;
}

// ---------------------------------------------------------------- moldura do personagem
let lastView = '';
function charHeader(c, d) {
  const k = d.k, p = c.play, pend = pending(c, d);
  const hpPct = Math.max(0, Math.min(100, Math.round(p.hp / d.hp * 100)));
  const sub = [d.rp.name, `${k.name} ${d.L}`, d.sc ? d.sc.name : '', d.bg ? d.bg.name : ''].filter(Boolean).map(esc).join(' · ');
  return `<header class="hero" style="--cls:${k.color || '#d9a441'}">
    <div class="crest${c.portrait ? ' has-img' : ''}" data-act="portraitMenu"${tipText(c.portrait ? 'Retrato' : 'Adicionar retrato', c.portrait ? 'Clique para ver maior, trocar ou remover a imagem.' : 'Clique para enviar uma imagem do personagem (JPG, PNG ou WebP). Ela é reduzida automaticamente.')}>${portrait(c, k)}<span class="crest-lvl">${d.L}</span></div>
    <div class="hero-main"><h1>${esc(c.name || 'Sem nome')}</h1><p>${sub}</p>
      ${c.npc ? '<span class="tag npc-tag">NPC</span> ' : ''}${c.draft ? '<span class="tag draft-tag">Em criação</span> ' : ''}${pend.length ? `<button class="pend${S.ui.pendOpen ? ' open' : ''}" data-act="pendToggle"${tipText('Pendências', 'Clique para ver a lista. Clique num item para ir direto ao quadro onde ele se resolve.')}>⚠ ${pend.length} pendência${pend.length > 1 ? 's' : ''} ${S.ui.pendOpen ? '▴' : '▾'}</button>` : '<span class="pend ok">✓ Tudo escolhido</span>'}
    </div>
    <div class="pills">
      <div class="pill hp"${tipText('Pontos de Vida', 'Atual / máximo. Controle dano e cura na aba Em Jogo.')}>${icon('hp')}<b>${p.hp}<small>/${d.hp}</small></b><i style="width:${hpPct}%"></i></div>
      <div class="pill"${tipText('Classe de Armadura', d.acNote)}>${icon('ac')}<b>${d.ac}</b><small>CA</small></div>
      <div class="pill roll-pill"${rollAttr(d20(d.init), 'Iniciativa', { who: c.name })}${tipText('Iniciativa', 'Clique para rolar. Shift = vantagem, Ctrl = desvantagem.')}>${icon('init')}<b>${sgn(d.init)}</b><small>Inic.</small></div>
      <div class="pill"${tipText('Deslocamento', fmtM(d.speed) + (d.speedNotes.length ? ' (inclui ' + d.speedNotes.join(', ') + ')' : '') + Object.entries(d.rp.speeds).map(([n, v]) => ` · ${n} ${fmtM(v)}`).join(''))}>${icon('speed')}<b>${fmtM(d.speed)}</b></div>
      <div class="pill"${tipText('Bônus de Proficiência', 'Somado a ataques, perícias e resistências em que você é proficiente, e à CD das suas magias.')}>${icon('prof')}<b>${sgn(d.pb)}</b><small>Prof.</small></div>
    </div>
    <div class="hero-actions">
      ${cloudHeroExtra(c)}
      ${c.npc && isAdmin() && S.advs.length ? `<button class="ghost" data-act="showNpc"${tipText('Mostrar aos jogadores', 'Coloca este NPC em cena na campanha: os jogadores veem nome, retrato, raça e a descrição pública.')}>${icon('eye')} Mostrar</button>` : ''}
      ${!CLOUD || isAdmin() || ownChar(c) ? `<button class="ghost danger icon-only" data-act="delChar" aria-label="Excluir ficha"${tipText('Excluir ficha', 'Apaga esta ficha de vez (pede confirmação). Exporte antes se quiser guardar uma cópia.')}>${icon('trash')}</button>` : ''}
      ${c.draft ? `<button class="primary" data-act="createChar"${tipText('Criar ficha', pend.length ? 'Ainda há pendências; você verá a lista antes de confirmar.' : 'Tudo escolhido. Confirma a criação do personagem.')}>✓ Criar ficha</button>`
        : `<button class="primary" data-act="levelup" ${c.level >= 20 ? 'disabled' : ''}>${icon('up')} ${levelBtnLabel(c)}</button>`}
    </div>
  </header>`;
}

const pendItem = p => `<button class="pend-item" data-act="goPend" data-tab="${p.tab}" data-sec="${p.sec || ''}"><small>${esc(TABS[p.tab].label)}</small><span>${esc(p.msg)}</span><b>Ir →</b></button>`;
function pendPanel(pend) {
  if (!S.ui.pendOpen || !pend.length) return '';
  return `<div class="pend-panel"><div class="pend-head"><b>O que falta escolher</b><small>Clique num item para ir até o quadro.</small></div>${pend.map(pendItem).join('')}</div>`;
}
// ---- base da ficha travada depois de "Criar ficha" (raça, antecedente, classe, atributos, perícias de origem)
// Para mudar, o botão "Editar base" destrava até clicar em "Concluir" (S.ui.editBase = id da ficha).
const BASE_ACT = new Set(['race', 'subrace', 'bg', 'raceFeatPick', 'cls', 'pb', 'roll4d6', 'leveldown']);
const BASE_CH = new Set(['flexPick', 'flexAsi', 'raceFeat', 'raceFeatAbil', 'method', 'arr', 'manual']);
const BASE_TABS = new Set(['origem', 'classe', 'atributos', 'pericias']);
const baseLocked = c => !!c && !c.draft && S.ui.editBase !== c.id;
function isBaseCtl(c, el, act, ch) {
  if (act) return BASE_ACT.has(act) || (act === 'skillPick' && el.dataset.key !== 'exp') || (act === 'subclass' && !!c.subclass);
  return BASE_CH.has(ch) || (ch === 'field' && ['flexMode', 'dragon', 'raceCantrip'].includes(el.dataset.f));
}
function baseBlocks(el, act, ch) {
  if (S.ui.view !== 'char' || !el.closest('#main')) return false;
  const c = cur();
  if (!baseLocked(c) || !isBaseCtl(c, el, act, ch)) return false;
  toast('A base da ficha está travada desde a criação. Toque em "Editar base" para mudar.');
  return true;
}
function baseBar(c) {
  if (c.draft || !BASE_TABS.has(S.ui.tab)) return '';
  return baseLocked(c)
    ? `<div class="base-bar">${icon('lock')}<span>Raça, antecedente, classe, atributos e perícias de origem ficam travados desde a criação.</span><button class="mini ghost" data-act="editBase">Editar base</button></div>`
    : `<div class="base-bar editing">${icon('cog')}<span>Editando a base da ficha. Ao terminar, trave de novo.</span><button class="mini primary" data-act="editBaseDone">Concluir</button></div>`;
}
function markBaseLock(c) {   // desativa os controles da base na tela (o clique também é barrado em baseBlocks)
  const box = $('#content');
  if (!box || !baseLocked(c) || !BASE_TABS.has(S.ui.tab)) return;
  box.classList.add('base-locked');
  $$('[data-act],[data-ch]', box).forEach(el => { if (isBaseCtl(c, el, el.dataset.act, el.dataset.ch)) el.disabled = true; });
  $$('.hero [data-act="leveldown"]').forEach(el => { el.disabled = true; });
  // grupos da lista (ex.: raças "Exóticas") sem a escolha feita: some o título junto
  $$('.grid-pick', box).forEach(g => {
    if ([...g.children].some(x => getComputedStyle(x).display !== 'none')) return;
    g.style.display = 'none';
    const h = g.previousElementSibling;
    if (h && h.tagName === 'H4') h.style.display = 'none';
  });
}
// tem alguma magia (classe, subclasse ou raça)? sem isso a aba Magias some
const hasMagic = (c, d) => !!(d.spell || d.racialSpells.length || d.subSpells.length || d.rp.cantripChoice);
// passos da criação de uma ficha nova (rascunho)
function draftSteps(d, c = cur()) {
  return ['origem', 'classe', 'atributos', 'pericias', hasMagic(c, d) ? 'magias' : '', 'equip'].filter(Boolean);
}
function draftBar(c, d, pend) {
  const steps = draftSteps(d, c), i = steps.indexOf(S.ui.tab);
  if (!c.draft || i < 0) return '';
  const count = t => pend.filter(p => p.tab === t).length;
  const prev = steps[i - 1], next = steps[i + 1];
  return `<div class="card draft-bar">
    <p class="draft-pos"><b>Passo ${i + 1} de ${steps.length}</b> · ${esc(TABS[S.ui.tab].label)}</p>
    ${pend.length ? `<p class="muted small">Faltam ${pend.length} escolha(s) no total.${count(S.ui.tab) ? ' Os quadros marcados nesta aba precisam de atenção.' : ''}</p>` : '<p class="ok-txt">Tudo escolhido! Confira e clique em <b>Criar ficha</b>.</p>'}
    <div class="draft-nav">${prev ? `<button class="ghost" data-act="goTab" data-tab="${prev}">← ${esc(TABS[prev].label)}</button>` : '<span></span>'}
      ${next ? `<button class="${count(S.ui.tab) ? 'ghost' : 'primary'}" data-act="goTab" data-tab="${next}">Próximo: ${esc(TABS[next].label)} →</button>` : ''}
      ${!next || !pend.length ? `<button class="primary create" data-act="createChar">✓ Criar ficha</button>` : ''}</div>
  </div>`;
}
// faixa no topo da ficha em criação: diz que é rascunho, mostra o progresso e o status de gravação
function draftBanner(c, d, pend) {
  if (!c.draft) return '';
  const steps = draftSteps(d, c), done = steps.filter(t => !pend.some(p => p.tab === t)).length;
  const saved = CLOUD && typeof Cloud !== 'undefined' && Cloud.started ? `<span id="draftSaved" class="cloud-status ${Cloud.statusCls || ''}">${esc(Cloud.status || 'Salvo ✓')}</span>` : '<span class="cloud-status ok">Salvo neste aparelho</span>';
  return `<div class="draft-banner">
    <div class="db-top">${icon('anvil')}<b>Personagem em criação</b>${saved}</div>
    <div class="db-prog"><i style="width:${Math.round(done / steps.length * 100)}%"></i></div>
    <p>${done} de ${steps.length} passos completos. Tudo é salvo sozinho como rascunho; para jogar, termine com <b>Criar ficha</b>.</p>
  </div>`;
}

// ---------------------------------------------------------------- aviso ao sair de uma ficha inacabada
const LEAVE_ACTS = new Set(['selChar', 'selAdv', 'newChar', 'newNpc', 'goHome', 'joinCamp', 'logout', 'newAdv']);
const LEAVE = { el: null, act: '', skip: false };
function leaveGuard(el, act) {
  if (LEAVE.skip || !LEAVE_ACTS.has(act) || S.ui.view !== 'char') return false;
  const c = S.chars.find(x => x.id === S.ui.char);
  if (!c || !c.draft || c.npc || peekOnly(c) || (CLOUD && isAdmin() && !ownChar(c))) return false;
  if (act === 'selChar' && el.dataset.id === c.id) return false;
  const pend = pending(c, calc(c));
  LEAVE.el = el; LEAVE.act = act;
  openModal(`<h2>${icon('anvil')} ${esc(c.name || 'Seu personagem')} está inacabado</h2>
    <p>Você ainda não clicou em <b>Criar ficha</b>.${pend.length ? ` Falta${pend.length > 1 ? 'm' : ''} <b>${pend.length}</b> escolha${pend.length > 1 ? 's' : ''}.` : ' Já está tudo escolhido: só falta confirmar.'}</p>
    <p class="muted small">Nada se perde: o rascunho fica guardado e aparece em <b>Início → Continuar criação</b>. Mas ele só vira ficha de jogo (para usar na campanha) depois de <b>Criar ficha</b>.</p>
    <div class="foot">
      <button class="ghost" data-act="leaveGo">Sair e terminar depois</button>
      ${pend.length ? '<button class="primary" data-act="closeModal">Continuar criando</button>' : '<button class="primary" data-act="createChar">✓ Criar ficha agora</button>'}
    </div>`);
  return true;
}
ACT.leaveGo = (el, c, ev) => {
  const { el: src, act } = LEAVE;
  LEAVE.el = null;
  closeModal();
  if (!src || !ACT[act]) return false;
  LEAVE.skip = true;
  try { return ACT[act](src, cur(), ev); } finally { LEAVE.skip = false; }
};
ACT.goHome = () => { S.ui.view = 'home'; };

// ---------------------------------------------------------------- Início (primeira tela depois do login)
function renderHome() {
  lastView = 'home';
  const me = CLOUD && typeof Cloud !== 'undefined' && Cloud.started ? (Cloud.profile.name || '').split(' ')[0] : '';
  const mine = S.chars.filter(c => !c.npc && ownChar(c));
  const drafts = mine.filter(c => c.draft), ready = mine.filter(c => !c.draft);
  const card = c => {
    const d = calc(c), k = d.k, pend = pending(c, d);
    const steps = c.draft ? draftSteps(d, c) : [], done = steps.filter(t => !pend.some(p => p.tab === t)).length;
    return `<button class="home-char${c.draft ? ' draft' : ''}" data-act="selChar" data-id="${c.id}" style="--cls:${k.color || '#d9a441'}">
      <span class="badge${c.portrait ? ' has-img' : ''}">${portrait(c, k)}</span>
      <span class="li-txt"><b>${esc(c.name || 'Sem nome')}</b><small>${esc(d.rp.name)} · ${esc(k.name)} ${c.level}</small>
        ${c.draft ? `<span class="db-prog"><i style="width:${Math.round(done / steps.length * 100)}%"></i></span><small>${done} de ${steps.length} passos${pend.length ? ` · faltam ${pend.length} escolha(s)` : ' · pronto para criar'}</small>` : ''}</span>
      <em class="home-go">${c.draft ? 'Continuar →' : 'Abrir →'}</em></button>`;
  };
  const first = !mine.length;
  const steps = ['Origem: nome, raça e antecedente', 'Classe', 'Atributos', 'Perícias', 'Magias (se a classe tiver)', 'Equipamento'];
  $('#main').innerHTML = `<div class="home">
    <div class="card home-hero">
      ${icon(CLOUD ? 'r_anao' : 'bat', 'home-ic')}
      <h1>${me ? `Bem-vindo, ${esc(me)}!` : 'Bem-vindo!'}</h1>
      <p class="muted">${first ? 'Você ainda não tem personagem. Vamos criar o seu, passo a passo.' : drafts.length ? `Você tem ${drafts.length > 1 ? drafts.length + ' personagens' : 'um personagem'} em criação.` : 'Escolha um personagem para abrir ou crie outro.'}</p>
      <div class="home-cta">
        ${drafts.length ? `<button class="primary big" data-act="selChar" data-id="${drafts[drafts.length - 1].id}">${icon('anvil')} Continuar a criação${drafts[drafts.length - 1].name ? ' de ' + esc(drafts[drafts.length - 1].name) : ''}</button>
          <button class="ghost" data-act="newChar">+ Criar outro personagem</button>`
        : `<button class="primary big" data-act="newChar">${icon('anvil')} Criar personagem</button>`}
      </div>
    </div>
    ${drafts.length ? `<div class="card"><h2>${icon('anvil')} Em criação</h2><p class="muted small">Rascunhos salvos. Só viram ficha de jogo depois de <b>Criar ficha</b>.</p><div class="home-list">${drafts.map(card).join('')}</div></div>` : ''}
    ${ready.length ? `<div class="card"><h2>${icon('person')} Seus personagens</h2><div class="home-list">${ready.map(card).join('')}</div></div>` : ''}
    ${first || drafts.length ? `<div class="card"><h2>${icon('scroll')} Como funciona</h2><ol class="home-steps">${steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <p class="muted small">Toque no <b>ⓘ</b> ao lado de raças, classes e antecedentes para ler a descrição antes de escolher. No fim, toque em <b>Criar ficha</b>${CLOUD && !isAdmin() ? ' e depois entre na campanha com o código que o mestre passar' : ''}.</p></div>` : ''}
    ${S.advs.length ? `<div class="card"><h2>${icon('map')} ${CLOUD ? 'Campanhas' : 'Aventuras'}</h2><div class="home-list">${S.advs.map(a => `<button class="home-char" data-act="selAdv" data-id="${a.id}" style="--cls:#b3283a"><span class="badge${a.image ? ' has-img' : ''}">${advPic(a)}</span><span class="li-txt"><b>${esc(a.name)}</b><small>${a.members.length} personagem(ns)</small></span><em class="home-go">Abrir →</em></button>`).join('')}</div></div>`
      : CLOUD && !isAdmin() && ready.length ? `<div class="card"><h2>${icon('map')} Campanha</h2><p class="muted">Peça ao mestre o código de convite.</p><button data-act="joinCamp">+ Entrar numa campanha</button></div>` : ''}
  </div>`;
  $('#main').scrollTop = 0;
}

// destaca os quadros da aba atual que têm pendência
function markNeeds(pend) {
  const by = {};
  pend.filter(p => p.tab === S.ui.tab && p.sec).forEach(p => { (by[p.sec] = by[p.sec] || []).push(p.msg); });
  for (const [sec, msgs] of Object.entries(by)) {
    const card = $(`#content [data-sec="${sec}"]`);
    if (!card) continue;
    card.classList.add('needs');
    const h = card.querySelector('h2');
    const note = document.createElement('div');
    note.className = 'need-note';
    note.innerHTML = msgs.map(m => '⚠ ' + esc(m)).join('<br>');
    if (h) h.after(note); else card.prepend(note);
  }
}

function renderChar() {
  const c = cur(), d = calc(c);
  if (peekOnly(c)) {   // ficha de outro jogador: só nome e imagem (o resto é do mestre)
    lastView = c.id + '|peek';
    $('#main').innerHTML = `<div class="card peek-card">${tokHtml(tokOf(c), { cls: 'xl' })}
      <p class="muted">${c.npc ? 'Personagem do mestre.' : `Personagem de ${esc(profName(Cloud.meta[c.id].owner))}.`} A ficha completa fica só com o mestre.</p>
      ${S.chars.some(x => ownChar(x)) ? `<button class="primary" data-act="selChar" data-id="${(S.chars.find(x => ownChar(x) && !x.npc) || S.chars.find(ownChar)).id}">${icon('back')} Voltar para a minha ficha</button>` : ''}</div>`;
    $('#main').scrollTop = 0;
    return d;
  }
  playState(c, d);
  const magic = hasMagic(c, d);
  if (S.ui.tab === 'magias' && !magic) S.ui.tab = c.draft ? 'pericias' : 'jogo';
  const pend = pending(c, d), pc = t => pend.filter(p => p.tab === t).length;
  const key = c.id + '|' + S.ui.tab;
  const scroller = () => (narrow() ? $('#main') : $('#content'));
  const old = scroller();
  const scroll = old && lastView === key ? old.scrollTop : 0;
  lastView = key;
  // em criação, as abas viram os passos numerados (as abas de jogo aparecem depois de "Criar ficha")
  const steps = c.draft ? draftSteps(d, c) : null;
  const tabBtn = ([id, t]) => {
    const n = steps ? steps.indexOf(id) + 1 : 0;
    return `<button data-act="goTab" data-tab="${id}" class="${id === S.ui.tab ? 'active' : ''}${steps ? (pc(id) ? ' step need' : ' step done') : ''}"${tipText(t.label, (TAB_DESC[id] || '') + (pc(id) ? ` — ${pc(id)} pendência(s) aqui.` : ''))}>${steps ? `<i class="step-n">${pc(id) ? n : '✓'}</i>` : icon(t.icon)}<span>${t.label}</span>${pc(id) ? `<em class="tab-dot">${pc(id)}</em>` : ''}</button>`;
  };
  if (c.draft && !steps.includes(S.ui.tab)) S.ui.tab = 'origem';
  $('#main').innerHTML = charHeader(c, d) + playBanner(c) + draftBanner(c, d, pend) + pendPanel(pend) +
    `<nav class="tabs${steps ? ' steps' : ''}">${Object.entries(TABS).filter(([id]) => (steps ? steps.includes(id) : id !== 'magias' || magic)).map(tabBtn).join('')}</nav>
     <section id="content" class="tab-${S.ui.tab}">${baseBar(c)}${TABS[S.ui.tab].render(c, d)}${draftBar(c, d, pend)}</section>`;
  markNeeds(pend);
  markBaseLock(c);
  scroller().scrollTop = scroll;
  // aba ativa sempre visível na barra de abas (celular)
  const tabs = $('#main .tabs'), act = tabs && $('.active', tabs);
  if (act && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = act.offsetLeft - (tabs.clientWidth - act.offsetWidth) / 2;
  return d;
}

// ---------------------------------------------------------------- painel direito (dados + ficha rápida)
function renderDock(d) {
  const inChar = S.ui.view === 'char';
  const c = inChar ? cur() : null;
  if (inChar && !d) d = calc(c);
  // ficha do painel: a aberta; para o jogador, fora dela (campanha, ficha de outro), sempre o personagem dele
  const okQ = x => x && !x.draft && !peekOnly(x);
  const qc = okQ(c) ? c : (CLOUD && !isAdmin() ? S.chars.find(x => ownChar(x) && !x.npc && okQ(x)) : null) || null;
  const mode = S.ui.rollMode;
  const tray = trayState();
  $('#dock').innerHTML = `
    <div class="dice-tray">
      <div class="seg">
        <button data-act="rollMode" data-mode="dis" class="${mode === 'dis' ? 'on dis' : ''}"${tipText('Desvantagem', 'Rola 2d20 e fica com o menor. Também: Ctrl + clique em qualquer rolagem.')}>Desvant.</button>
        <button data-act="rollMode" data-mode="normal" class="${mode === 'normal' ? 'on' : ''}">Normal</button>
        <button data-act="rollMode" data-mode="adv" class="${mode === 'adv' ? 'on adv' : ''}"${tipText('Vantagem', 'Rola 2d20 e fica com o maior. Também: Shift + clique em qualquer rolagem.')}>Vantagem</button>
      </div>
      <div class="dice-row">${DICE.map(n => `<button class="die${tray[n] ? ' in' : ''}" data-act="trayAdd" data-n="${n}"${tipText('d' + n, DIE_DESC[n], 'Clique: põe na bandeja · botão direito: tira')}>${icon(n === 100 ? 'd10' : 'd' + n)}<span>d${n}</span>${tray[n] ? `<em class="cnt">${tray[n]}</em>` : ''}</button>`).join('')}</div>
      ${trayHtml(tray)}
      <form class="expr" data-form="rollExpr"><input id="exprInput" placeholder="Ex.: 2d6+3" autocomplete="off"><button>Rolar</button></form>
      ${CLOUD && (isAdmin() || S.chars.some(x => ownChar(x) && (Cloud.meta[x.id] || {}).campaign_id)) ? `<div class="dock-secret">${rollToggle()}</div>` : ''}
      <div id="dockLast"></div>
    </div>
    ${qc ? (qc !== c ? `<p class="dock-who">${icon('person')} Rolagens de <b>${esc(qc.name || 'seu personagem')}</b></p>` : '') + quickSheet(qc, qc === c ? d : calc(qc)) : ''}
    <details class="dock-hist" id="dockHist"${S.ui.dockLogOpen || !qc ? ' open' : ''}><summary>${icon('dice')} Histórico de rolagens <em id="dockCnt">${LOG.length || ''}</em></summary><div id="dockLog"></div></details>`;
  renderDockLog();
}

// ---------------------------------------------------------------- bandeja de dados
const DICE = [4, 6, 8, 10, 12, 20, 100];
function trayState() {
  const t = S.ui.tray = Object.assign({ mod: 0 }, S.ui.tray || {});
  DICE.forEach(n => { t[n] = Math.max(0, Math.min(30, +t[n] || 0)); });
  return t;
}
const trayExpr = t => {
  const parts = DICE.slice().reverse().filter(n => t[n]).map(n => t[n] + 'd' + n);
  if (!parts.length) return '';
  return parts.join('+') + (t.mod ? (t.mod > 0 ? '+' : '') + t.mod : '');
};
function trayHtml(t) {
  const expr = trayExpr(t);
  return `<div class="tray${expr ? ' full' : ''}">
    <div class="tray-dice">${expr ? DICE.filter(n => t[n]).map(n => `<button class="tray-chip" data-act="trayDel" data-n="${n}"${tipText(t[n] + 'd' + n, 'Clique para tirar um d' + n + ' da bandeja.')}>${icon(n === 100 ? 'd10' : 'd' + n)}<b>${t[n]}d${n}</b></button>`).join('') : '<span class="muted small">Clique nos dados acima para montar uma rolagem (ex.: 2d6 + 1d4).</span>'}</div>
    <div class="tray-bar">
      <span class="tray-mod"${tipText('Bônus fixo', 'Valor somado (ou subtraído) ao total da rolagem.')}><button class="mini" data-act="trayMod" data-v="-1">−</button><b>${t.mod >= 0 ? '+' : '−'}${Math.abs(t.mod)}</b><button class="mini" data-act="trayMod" data-v="1">+</button></span>
      <button class="primary tray-roll" data-act="trayRoll" ${expr ? '' : 'disabled'}${expr ? tipText('Rolar ' + expr, 'Rola todos os dados da bandeja de uma vez. A bandeja continua montada para repetir.') : ''}>${icon('dice')} Rolar</button>
      <button class="ghost mini" data-act="trayClear" ${expr || t.mod ? '' : 'disabled'}${tipText('Limpar', 'Esvazia a bandeja e zera o bônus.')}>✕</button>
    </div></div>`;
}

function quickSheet(c, d) {
  const who = { who: c.name };
  const atkRow = (name, hit, dmg, dt, extra = '') => `<li class="qa"><span class="qa-n">${name}</span><span class="qa-b">
    ${hit !== null ? `<button class="rollbtn"${rollAttr(d20(hit), 'Ataque — ' + extra.label, { who: c.name, dmg: dmg || '', dt: dt || '', kind: 'atk' })}>${icon('d20')} ${sgn(hit)}</button>` : ''}
    ${dmg ? `<button class="rollbtn ${dt === 'cura' ? 'heal' : 'dmg'}"${rollAttr(dmg, (dt === 'cura' ? 'Cura — ' : 'Dano — ') + extra.label, { who: c.name, dt: dt || '', kind: 'dmg' })}>${esc(dmg)}</button>` : ''}${extra.tag || ''}</span></li>`;
  const weapons = d.attacks.map(a => atkRow(`<b>${esc(a.name)}</b><small class="muted">${esc(a.dt)}</small>`, a.hit, a.dmg, a.dt, { label: a.name })).join('');
  const rs = typeof readySpells === 'function' ? readySpells(c, d) : { rows: [] };
  const spells = rs.rows.map(({ s }) => {
    const dmg = spellDamage(s, d.L, rs.cm);
    if (!s.atk && !dmg && !s.save) return '';
    return atkRow(`<b data-spell="${esc(s.n)}">${esc(s.n)}</b><small class="muted">${s.l === 0 ? 'truque' : s.l + 'º nível'}</small>`, s.atk ? rs.atk : null, dmg, s.dt, { label: s.n, tag: s.save ? `<span class="tag">${ABIL_SHORT[s.save]} CD ${rs.dc}</span>` : '' });
  }).join('');
  return `
    ${weapons ? `<h4 class="dock-h">${icon('clash')} Ataques</h4><ul class="qa-list">${weapons}</ul>` : ''}
    ${spells ? `<h4 class="dock-h">${icon('spells')} Magias <small class="muted">CD ${rs.dc} · ataque ${sgn(rs.atk)}</small></h4><ul class="qa-list">${spells}</ul>` : ''}
    <h4 class="dock-h">${icon('d20')} Testes de atributo</h4>
    <div class="abil-grid">${ABILS.map(([a, n, s]) => `<button class="abil"${rollAttr(d20(d.md[a]), 'Teste de ' + n, who)}${tipText(n, ABIL_DESC[a], 'Clique para rolar um teste')}>
      ${icon(a)}<small>${s}</small><b>${sgn(d.md[a])}</b><span>${d.scores[a]}</span></button>`).join('')}</div>
    <h4 class="dock-h">${icon('shield')} Testes de resistência</h4>
    <ul class="mini-list">${d.saves.map(s => `<li class="${s.prof ? 'prof' : ''}"${rollAttr(d20(s.val), 'Resistência de ' + ABIL_NAME[s.a], who)}${tipText('Resistência de ' + ABIL_NAME[s.a], SAVE_DESC[s.a], s.prof ? 'proficiente' : 'sem proficiência')}>
      <span><i class="dot ${s.prof ? 'on' : ''}"></i>${ABIL_NAME[s.a]}</span><b>${sgn(s.val)}<i class="roll-ic">${icon('d20')}</i></b></li>`).join('')}</ul>
    <h4 class="dock-h">${icon('skills')} Perícias <small class="muted">passiva ${d.passive}</small></h4>
    <ul class="mini-list">${d.skills.map(s => `<li class="${s.prof ? 'prof' : ''}"${rollAttr(d20(s.val), s.name, who)}${tipText(s.name, s.desc, ABIL_NAME[s.a] + (s.exp ? ' · especialização' : s.prof ? ' · proficiente' : ''))}>
      <span><i class="dot ${s.exp ? 'exp' : s.prof ? 'on' : ''}"></i>${s.name} <span class="muted small">${ABIL_SHORT[s.a]}</span></span><b>${sgn(s.val)}<i class="roll-ic">${icon('d20')}</i></b></li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------- desenho geral
const narrow = () => matchMedia('(max-width: 860px)').matches;
// barra superior usada no celular e no tablet (abre a lista de personagens e o painel de dados)
function renderTopbar() {
  const el = $('#topbar');
  if (!el) return;
  if (S.ui.view === 'home' || !cur()) {
    el.innerHTML = `<button class="tb-btn tb-menu" data-act="drawer" data-d="side" aria-label="Personagens e campanhas">${icon('person')}<span>Fichas</span></button>
      <div class="tb-title" data-act="drawer" data-d="side"><span class="badge">${icon(CLOUD ? 'r_anao' : 'bat')}</span><span class="li-txt"><b>Início</b><small>${CLOUD ? 'Anão Velho' : 'Forja de Heróis'}</small></span></div>
      <button class="tb-btn tb-dice" data-act="drawer" data-d="dock" aria-label="Dados">${icon('d20')}<span>Dados</span></button>`;
    return;
  }
  const adv = S.ui.view === 'adv' ? curAdv() : null, c = adv ? null : cur();
  const title = adv ? adv.name : (c.name || 'Sem nome');
  const sub = adv ? (CLOUD ? 'Campanha' : 'Aventura') : peekOnly(c) ? 'Ficha de outro jogador' : `${raceProps(c).name} · ${getClass(c).name} ${c.level}`;
  const k = c ? getClass(c) : null;
  el.innerHTML = `<button class="tb-btn tb-menu" data-act="drawer" data-d="side" aria-label="Personagens e campanhas">${icon('person')}<span>Fichas</span></button>
    <div class="tb-title" data-act="drawer" data-d="side">${c ? `<span class="badge${c.portrait ? ' has-img' : ''}" style="--cls:${k.color || '#d9a441'}">${portrait(c, k)}</span>` : `<span class="badge${adv.image ? ' has-img' : ''}" style="--cls:#b3283a">${advPic(adv)}</span>`}
      <span class="li-txt"><b>${esc(title)}</b><small>${esc(sub)}</small></span></div>
    <button class="tb-btn tb-dice" data-act="drawer" data-d="dock" aria-label="Dados e ficha rápida">${icon('d20')}<span>Dados</span></button>`;
}

function render() {
  const restore = keepState();
  TIPS = [];
  hideTip();
  if (S.ui.view === 'adv' && !curAdv()) S.ui.view = 'char';
  if (S.ui.view === 'char') fixView();
  if (S.ui.view === 'char' && !cur()) S.ui.view = 'home';
  renderTopbar();
  if (typeof renderBottombar === 'function') renderBottombar();
  renderSide();
  let d = null;
  if (S.ui.view === 'home') renderHome(); else if (S.ui.view === 'adv') renderAdventure(); else d = renderChar();
  renderDock(d);
  restore();
  cloudAfterRender();
  if (typeof markHScroll === 'function') markHScroll();
  if (typeof mapFit === 'function') mapFit();
  if (typeof navSync === 'function') navSync();
}

// ---------------------------------------------------------------- modal
function openModal(html, wide) {
  const body = $('#modalBody'), reopen = !$('#modal').hidden, top = body.scrollTop;
  const restore = reopen ? keepState() : null;
  body.innerHTML = html;
  body.classList.toggle('wide', !!wide);
  $('#modal').hidden = false;
  if (restore) { restore(); body.scrollTop = top; } else body.scrollTop = 0;
}
function closeModal() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; if (typeof lvlUp !== 'undefined') lvlUp = null; }
