// Valida arquivos de dados. Uso: node tools/validate.js [arquivos...]  (sem argumentos = todos os de js/data)
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'js', 'data');
let files = process.argv.slice(2).map(f => path.resolve(f));
const all = !files.length;
if (all) files = fs.readdirSync(dataDir).filter(f => f.endsWith('.js') && !['core.js', 'icons.js'].includes(f)).map(f => path.join(dataDir, f));
const ctx = vm.createContext({ console });
const load = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
let failed = false;
try { load(path.join(dataDir, 'core.js')); } catch (e) { console.error('core.js:', e.message); process.exit(1); }
const order = f => (path.basename(f) === 'classes.js' ? 0 : 1);
for (const f of files.sort((a, b) => order(a) - order(b))) {
  try { load(f); } catch (e) { failed = true; console.error(`ERRO em ${path.basename(f)}: ${e.stack.split('\n').slice(0, 4).join('\n')}`); }
}
const report = vm.runInContext(`(() => {
  const errs = [], warn = [];
  const AB = ABILS.map(a => a[0]);
  const isStr = v => typeof v === 'string' && v.trim().length > 0;
  const arr20 = v => Array.isArray(v) && v.length === 20;
  const dup = (list, key, what) => { const seen = new Set(); list.forEach(x => { if (seen.has(x[key])) errs.push(what + ' duplicado: ' + x[key]); seen.add(x[key]); }); };
  // magias
  dup(SPELLS, 'n', 'magia (n)'); dup(SPELLS, 'en', 'magia (en)');
  SPELLS.forEach(s => {
    const id = 'magia ' + (s.n || s.en || '?');
    for (const k of ['n', 'en', 's', 't', 'r', 'c', 'd', 'cl', 'src', 'desc']) if (k !== 'cl' && !isStr(s[k])) errs.push(id + ': falta ' + k);
    if (typeof s.cl !== 'string' || /[^BCDPRSKWA]/.test(s.cl)) errs.push(id + ': cl inválido');
    if (!(s.l >= 0 && s.l <= 9)) errs.push(id + ': nível inválido');
    if (s.save && !AB.includes(s.save)) errs.push(id + ': save inválido ' + s.save);
    if (s.dmg && !/^\\d+(d\\d+)?(\\+(\\d+|MOD))?$/.test(s.dmg)) errs.push(id + ': dmg fora do formato (' + s.dmg + ')');
    if (s.atk && !['dist', 'corpo'].includes(s.atk)) errs.push(id + ': atk inválido');
  });
  const spellEn = new Set(SPELLS.map(s => s.en));
  const checkSpells = (list, where) => { if (SPELLS.length < 300) return; (list || []).forEach(en => { if (!spellEn.has(en)) warn.push(where + ': magia não encontrada "' + en + '"'); }); };
  const checkFeatures = (f, where) => { if (!f || typeof f !== 'object') return errs.push(where + ': features ausente');
    for (const [lv, list] of Object.entries(f)) { if (!(+lv >= 1 && +lv <= 20)) errs.push(where + ': nível ' + lv);
      if (!Array.isArray(list)) { errs.push(where + ': features[' + lv + '] não é lista'); continue; }
      list.forEach(x => { if (!Array.isArray(x) || !isStr(x[0]) || !isStr(x[1])) errs.push(where + ': característica malformada no nível ' + lv); }); } };
  const checkChoices = (list, where) => (list || []).forEach(g => { const w = where + ' escolha ' + g.id;
    if (!isStr(g.id) || !isStr(g.name)) errs.push(w + ': id/name'); if (!arr20(g.counts)) errs.push(w + ': counts precisa de 20 valores');
    if (g.options !== 'ESTILOS') { if (!Array.isArray(g.options) || !g.options.length) errs.push(w + ': options'); else g.options.forEach(o => { if (!isStr(o.n) || !isStr(o.d)) errs.push(w + ': opção malformada ' + (o.n || '?')); }); } });
  const checkRes = (list, where) => (list || []).forEach(r => { if (!isStr(r.n)) errs.push(where + ': recurso sem nome');
    if (!(arr20(r.max) || typeof r.max === 'function' || ['pb', 'nivel', ...AB].includes(r.max))) errs.push(where + ': recurso ' + r.n + ' max inválido'); if (!['curto', 'longo'].includes(r.rest)) errs.push(where + ': recurso ' + r.n + ' rest'); });
  const checkExtras = (list, where) => (list || []).forEach(x => { if (!isStr(x.label) || !(arr20(x.v) || typeof x.f === 'function')) errs.push(where + ': extra malformado ' + x.label); });
  // classes
  dup(CLASSES, 'id', 'classe');
  CLASSES.forEach(k => { const w = 'classe ' + k.id;
    for (const f of ['id', 'name', 'primary', 'subclassType']) if (!isStr(k[f])) errs.push(w + ': falta ' + f);
    if (![6, 8, 10, 12].includes(k.hd)) errs.push(w + ': hd'); if (!Array.isArray(k.saves) || k.saves.some(a => !AB.includes(a))) errs.push(w + ': saves');
    if (k.skillList !== 'any' && (!Array.isArray(k.skillList) || k.skillList.some(s => !SKILL_IDS.includes(s)))) errs.push(w + ': skillList');
    checkFeatures(k.features, w); checkRes(k.resources, w); checkExtras(k.extras, w); checkChoices(CLASS_CHOICES[k.id], w); });
  // subclasses
  for (const [cid, list] of Object.entries(SUBCLASSES)) { if (CLASSES.length && !CLASSES.some(k => k.id === cid)) warn.push('SUBCLASSES.' + cid + ': classe não carregada');
    dup(list, 'id', 'subclasse de ' + cid);
    list.forEach(s => { const w = 'subclasse ' + cid + '/' + s.id;
      for (const f of ['id', 'name', 'en', 'src', 'desc']) if (!isStr(s[f])) errs.push(w + ': falta ' + f);
      checkFeatures(s.features, w); checkChoices(s.choices, w); checkRes(s.resources, w); checkExtras(s.extras, w);
      for (const l of Object.values(s.spells || {})) checkSpells(l, w); for (const l of Object.values(s.expanded || {})) checkSpells(l, w);
      if (s.caster && (!arr20(s.cantrips) || !arr20(s.known))) errs.push(w + ': conjurador sem cantrips/known'); }); }
  for (const cid of Object.keys(CLASS_CHOICES)) if (!CLASSES.some(k => k.id === cid)) checkChoices(CLASS_CHOICES[cid], 'CLASS_CHOICES.' + cid);
  // raças
  dup(RACES, 'id', 'raça');
  const checkRace = (r, w) => { if (!Array.isArray(r.traits)) errs.push(w + ': traits'); else r.traits.forEach(t => { if (!Array.isArray(t) || !isStr(t[0]) || !isStr(t[1])) errs.push(w + ': traço malformado'); });
    if (r.asi) for (const a of Object.keys(r.asi)) if (!AB.includes(a)) errs.push(w + ': asi ' + a);
    (r.skillProf || []).forEach(s => { if (!SKILL_IDS.includes(s)) errs.push(w + ': perícia ' + s); });
    if (r.skillChoice && r.skillChoice.from !== 'any') (r.skillChoice.from || []).forEach(s => { if (!SKILL_IDS.includes(s)) errs.push(w + ': perícia ' + s); });
    checkSpells((r.spells || []).map(s => s.en), w);
    (r.attacks || []).forEach(a => { if (!isStr(a.n) || !isStr(a.dmg) || !AB.includes(a.abil)) errs.push(w + ': ataque natural malformado'); }); };
  RACES.forEach(r => { const w = 'raça ' + r.id; for (const f of ['id', 'name', 'en', 'src', 'group', 'size', 'langs']) if (!isStr(r[f])) errs.push(w + ': falta ' + f);
    if (typeof r.speed !== 'number') errs.push(w + ': speed deve ser número em metros'); if (!r.asi && !r.asiFlex && !r.asiChoice) errs.push(w + ': sem asi/asiFlex');
    checkRace(r, w); (r.subraces || []).forEach(s => { if (!isStr(s.id) || !isStr(s.name)) errs.push(w + ': sub-raça sem id/name'); checkRace(s, w + '/' + s.id); }); });
  // antecedentes
  dup(BACKGROUNDS, 'id', 'antecedente');
  BACKGROUNDS.forEach(b => { const w = 'antecedente ' + b.id; for (const f of ['id', 'name', 'en', 'src', 'desc']) if (!isStr(b[f])) errs.push(w + ': falta ' + f);
    (b.skills || []).forEach(s => { if (!SKILL_IDS.includes(s)) errs.push(w + ': perícia ' + s); });
    if (b.skillChoice) (b.skillChoice.from === 'any' ? [] : b.skillChoice.from).forEach(s => { if (!SKILL_IDS.includes(s)) errs.push(w + ': perícia ' + s); });
    if ((b.skills || []).length + (b.skillChoice ? b.skillChoice.n : 0) !== 2) warn.push(w + ': total de perícias diferente de 2');
    if (!Array.isArray(b.feature) || !isStr(b.feature[0]) || !isStr(b.feature[1])) errs.push(w + ': feature'); });
  // talentos
  dup(FEATS, 'id', 'talento');
  FEATS.forEach(f => { const w = 'talento ' + f.id; for (const k of ['id', 'name', 'en', 'src', 'desc']) if (!isStr(f[k])) errs.push(w + ': falta ' + k);
    if (f.asi && (!Array.isArray(f.asi.from) || f.asi.from.some(a => !AB.includes(a)))) errs.push(w + ': asi.from'); });
  const nSub = Object.values(SUBCLASSES).reduce((n, l) => n + l.length, 0);
  return { errs, warn, counts: { magias: SPELLS.length, racas: RACES.length, classes: CLASSES.length, subclasses: nSub, antecedentes: BACKGROUNDS.length, talentos: FEATS.length } };
})()`, ctx);
console.log('Contagem:', JSON.stringify(report.counts));
report.warn.slice(0, 60).forEach(w => console.log('aviso:', w));
if (report.warn.length > 60) console.log(`... +${report.warn.length - 60} avisos`);
report.errs.slice(0, 80).forEach(e => console.log('ERRO:', e));
if (report.errs.length > 80) console.log(`... +${report.errs.length - 80} erros`);
if (failed || report.errs.length) { console.log(`FALHOU (${report.errs.length} erros)`); process.exit(1); }
console.log('OK');
