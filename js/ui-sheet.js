// Abas de consulta e jogo: Magias, Características, Progressão, Em Jogo e Ficha.
'use strict';

// ---------------------------------------------------------------- MAGIAS
function spellPool(c, d) {
  const sp = d.spell;
  if (!sp) return { cantrips: [], leveled: [] };
  const inList = s => c.secrets || s.cl.includes(sp.list) || sp.expandedNames.has(s.n);
  return {
    cantrips: SPELLS.filter(s => s.l === 0 && inList(s)),
    leveled: SPELLS.filter(s => s.l >= 1 && s.l <= sp.maxLevel && inList(s) && !sp.alwaysNames.has(s.n))
  };
}
function spellCounts(c, d) {
  const pool = spellPool(c, d);
  return { cantrips: c.cantrips.filter(n => pool.cantrips.some(s => s.n === n)).length, spells: c.spells.filter(n => pool.leveled.some(s => s.n === n)).length, pool };
}
const spellBadges = s => `${s.conc ? '<i class="sb"' + tipText('Concentração', 'Só uma magia de concentração por vez; dano pode quebrá-la.') + '>C</i>' : ''}${s.rit ? '<i class="sb"' + tipText('Ritual', 'Pode ser conjurada em 10 minutos a mais, sem gastar espaço de magia.') + '>R</i>' : ''}`;
// linha curta embaixo do nome: escola e, se houver, dano/cura
const spellMeta = s => [s.s, s.dmg ? `${s.dmg.replace('MOD', 'mod.')}${s.dt ? ' ' + s.dt : ''}` : (s.save ? 'resist. ' + ABIL_SHORT[s.save] : '')].filter(Boolean).join(' · ');
function spellBox(s, checked, kind) {
  const open = S.ui.spellPeek === s.n, key = esc((s.n + ' ' + s.en).toLowerCase());
  const box = `<label class="spell ${checked ? 'on' : ''}${open ? ' peek' : ''}" data-name="${key}">
    <input type="checkbox" data-ch="${kind}" data-n="${esc(s.n)}" ${checked ? 'checked' : ''}><span class="sp-txt"><span>${esc(s.n)}</span><small>${esc(spellMeta(s))}</small></span>${spellBadges(s)}${s.src !== 'SRD' && s.src !== 'PHB' ? `<small class="src">${esc(s.src)}</small>` : ''}
    <button type="button" class="sp-info" data-act="spellPeek" data-n="${esc(s.n)}" aria-label="Ver descrição">${open ? '✕' : 'i'}</button></label>`;
  if (!open) return box;
  return box + `<div class="spell-peek" data-name="${key}">${spellTipHtml(s)}
    <div class="sp-peek-foot"><button class="${checked ? 'ghost' : 'primary'}" data-act="spellPick" data-kind="${kind}" data-n="${esc(s.n)}">${checked ? 'Remover da ficha' : (s.l === 0 ? 'Escolher este truque' : 'Escolher esta magia')}</button><button class="ghost" data-act="spellPeek" data-n="${esc(s.n)}">Fechar</button></div></div>`;
}

TABS.magias = { label: 'Magias', icon: 'spells', render(c, d) {
  const k = d.k, sp = d.spell;
  let html = '';
  if (d.racialSpells.length || d.rp.cantripChoice) html += `<div class="card"><h2>${icon('dna')} Magias raciais</h2><div class="chips">
    ${d.racialSpells.map(x => spellChip(x.spell, x.note ? ` <small>${esc(x.note)}</small>` : '')).join('')}
    ${c.raceCantrip && SPELL_N.get(c.raceCantrip) ? spellChip(SPELL_N.get(c.raceCantrip), ' <small>truque racial</small>') : ''}</div></div>`;

  if (d.subSpells.length) html += `<div class="card"><h2>${icon('lock')} Magias de ${esc(d.sc.name)}</h2><p class="muted small">Concedidas pela subclasse; veja na descrição da característica como são conjuradas (ki, pontos psiônicos etc.).</p><div class="chips">${d.subSpells.map(s => spellChip(s, s.l > 0 ? ` <small>${s.l}º</small>` : '')).join('')}</div></div>`;
  if (!sp) html += `<div class="card"><h2>${icon('spells')} Magias</h2><p class="muted">${esc(k.name)}${d.sc ? ' (' + esc(d.sc.name) + ')' : ''} não conjura magias pela classe. Algumas subclasses (como Cavaleiro Arcano e Trapaceiro Arcano) liberam conjuração no 3º nível.</p></div>`;
  else {
    const { cantrips: nCan, spells: nSp, pool } = spellCounts(c, d);
    html += `<div class="card">
      <h2>${icon('spells')} Conjuração — ${esc(sp.third ? d.sc.name : k.name)}</h2>
      <div class="slots">
        <div class="slot"${tipText(ABIL_NAME[sp.ability], 'Habilidade usada para conjurar.')}><small>Habilidade</small><b>${ABIL_SHORT[sp.ability]}</b></div>
        <div class="slot"${tipText('CD das magias', '8 + proficiência + modificador de ' + ABIL_NAME[sp.ability] + '. É o valor que o alvo precisa atingir na resistência.')}><small>CD de resistência</small><b>${sp.dc}</b></div>
        <div class="slot rollable"${rollAttr(d20(sp.atk), 'Ataque mágico', { who: c.name })}><small>Ataque mágico</small><b>${sgn(sp.atk)}</b></div>
        ${sp.pact ? `<div class="slot"${tipText('Magia de Pacto', 'Seus espaços de magia de bruxo: poucos, mas sempre do nível mais alto que você alcança, e voltam em qualquer descanso curto ou longo.')}><small>Espaços de pacto</small><b>${sp.pact.n} × ${ordinal(sp.pact.lvl)}</b></div>`
          : sp.slots.map((n, i) => `<div class="slot"${tipText(`Espaços de ${ordinal(i + 1)} nível`, `Você pode conjurar ${n} magia(s) usando espaços deste nível antes de precisar de um descanso longo. Uma magia de nível menor pode ser conjurada num espaço maior, geralmente com efeito ampliado.`)}><small>${ordinal(i + 1)} nível</small><b>${n}</b></div>`).join('') || '<span class="muted">Sem espaços de magia ainda.</span>'}
      </div>
      ${sp.mode === 'prepared' ? `<p class="muted small">${esc(k.name)} prepara magias após cada descanso longo: mod. de ${ABIL_SHORT[sp.ability]} (${sgn(sp.mod)}) + ${sp.type === 'full' ? 'nível' : 'metade do nível'} = <b>${sp.limit}</b>.${k.id === 'mago' ? ' Magos só preparam magias que estejam no grimório.' : ''}</p>` : ''}
      ${sp.third ? '<p class="muted small">A maioria das magias deve ser das escolas indicadas na descrição da subclasse (lista de mago).</p>' : ''}
      <div class="row" style="align-items:center">
        <div><input id="spellFilter" data-keep="spellFilter" data-filter="spell" placeholder="🔍 Filtrar magias pelo nome…" autocomplete="off"></div>
        <div><label class="inline"${tipText('Todas as classes', 'Use para Segredos Mágicos do bardo, Alma Divina, Pacto do Tomo, talentos como Iniciado em Magia e outros casos que dão magias de outras listas.')}><input type="checkbox" data-ch="bool" data-f="secrets" ${c.secrets ? 'checked' : ''}> Mostrar magias de todas as classes</label></div>
      </div>
    </div>`;

    if (sp.always.length) html += `<div class="card"><h2>${icon('lock')} Sempre preparadas <span class="tag sub">${esc(d.sc.name)}</span></h2>
      <p class="muted small">Não contam no seu limite de magias.</p><div class="chips">${sp.always.map(s => spellChip(s, s.l > 0 ? ` <small>${s.l}º</small>` : '')).join('')}</div></div>`;

    if (sp.cantrips) html += `<div class="card" data-sec="cantrips"><h2>${icon('magic')} Truques <span class="counter tag ${nCan === sp.cantrips ? 'ok' : nCan > sp.cantrips ? 'bad' : ''}">${nCan} / ${sp.cantrips}</span></h2>
      <div class="spell-grid">${pool.cantrips.map(s => spellBox(s, c.cantrips.includes(s.n), 'cantrip')).join('')}</div></div>`;

    if (sp.limit) {
      html += `<div class="card" data-sec="spells"><h2>${icon('book')} ${sp.limitLabel} <span class="counter tag ${nSp === sp.limit ? 'ok' : nSp > sp.limit ? 'bad' : ''}">${nSp} / ${sp.limit}</span></h2>`;
      if (sp.expanded.length) html += `<p class="muted small">Inclui a lista expandida de ${esc(d.sc.name)}.</p>`;
      for (let lv = 1; lv <= sp.maxLevel; lv++) {
        const list = pool.leveled.filter(s => s.l === lv);
        if (list.length) html += `<h4>${ordinal(lv)} nível</h4><div class="spell-grid">${list.map(s => spellBox(s, c.spells.includes(s.n), 'spell')).join('')}</div>`;
      }
      html += '</div>';
    }
    if (tomeOn(c)) {
      const tomo = c.tomo || [], n = tomo.filter(x => SPELL_N.get(x)).length;
      html += `<div class="card" data-sec="tomo"><h2>${icon('book')} Livro das Sombras <span class="counter tag ${n === 3 ? 'ok' : n > 3 ? 'bad' : ''}">${n} / 3</span></h2>
        <p class="muted small">Pacto do Tomo: escolha 3 truques de <b>qualquer classe</b>. Para você eles contam como truques de bruxo (usam Carisma), são à vontade e não entram no limite de truques. Precisa estar com o livro.</p>
        <div class="spell-grid">${SPELLS.filter(x => x.l === 0 && !c.cantrips.includes(x.n)).map(x => spellBox(x, tomo.includes(x.n), 'tomo')).join('')}</div></div>`;
    }
    if (sp.arcanum.length) html += `<div class="card"><h2>${icon('star')} Arcana Mística</h2><div class="row">${sp.arcanum.map(lv => `<div><label>Magia de ${ordinal(lv)} nível (1×/descanso longo)</label>
      <select data-ch="arcanum" data-lv="${lv}"><option value="">—</option>${SPELLS.filter(s => s.l === lv && s.cl.includes('K')).map(s => `<option ${c.arcanum[lv] === s.n ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</select></div>`).join('')}</div></div>`;
  }

  html += `<div class="card"><h2>${icon('tied')} Magias adicionais</h2>
    <p class="muted small">Magias que vêm de talentos, itens mágicos, pergaminhos ou outras fontes. Não contam em nenhum limite.</p>
    <form class="expr" data-form="addExtraSpell"><input name="spell" list="allSpells" placeholder="Digite o nome da magia…" autocomplete="off"><button>Adicionar</button></form>
    <datalist id="allSpells">${SPELLS.map(s => `<option value="${esc(s.n)}">${s.l === 0 ? 'Truque' : s.l + 'º nível'} · ${esc(s.en)}</option>`).join('')}</datalist>
    <div class="chips">${(c.extraSpells || []).map(n => { const s = SPELL_N.get(n); return s ? `<span class="chip on" data-spell="${esc(n)}">${esc(n)} <button class="x" data-act="delExtraSpell" data-n="${esc(n)}">✕</button></span>` : ''; }).join('')}</div></div>`;
  return html;
} };

// ---------------------------------------------------------------- CARACTERÍSTICAS
TABS.caracteristicas = { label: 'Traços', icon: 'list', render(c, d) {
  const k = d.k, byLvl = {};
  featuresUpTo(c, d.L).filter(f => !f.sub || d.sc).forEach(f => (byLvl[f.lvl] = byLvl[f.lvl] || []).push(f));
  const next = d.L < 20 ? featuresAt(c, d.L + 1) : [];
  const feat = f => `<div class="trait"><b>${esc(f.name)}</b>${f.sub ? `<span class="tag sub">${esc(f.sub)}</span>` : ''}<p>${esc(f.desc)}${f.asi && c.asi[f.lvl] ? ` <b class="okc">Escolhido: ${esc(asiText(c.asi[f.lvl]))}</b>` : ''}</p></div>`;
  return `
  <div class="card"><h2>${icon(raceIcon(d.race.id))} Traços raciais — ${esc(d.rp.name)}</h2>${traitList(d.rp.traits)}</div>
  ${d.bg && d.bg.feature ? `<div class="card"><h2>${icon('bg')} Antecedente — ${esc(d.bg.name)}</h2>${traitList([d.bg.feature])}</div>` : ''}
  ${d.feats.length ? `<div class="card"><h2>${icon('feat')} Talentos</h2>${d.feats.map(f => `<div class="trait"><b>${esc(f.name)}</b><span class="tag">${esc(f.from)}</span><p>${esc(f.feat ? f.feat.desc : 'Talento personalizado.')}</p></div>`).join('')}</div>` : ''}
  <div class="card"><h2>${icon(k.icon || k.id)} Características de ${esc(k.name)}${d.sc ? ' — ' + esc(d.sc.name) : ''}</h2>
    ${Object.entries(byLvl).map(([lv, fs]) => `<h4>${ordinal(lv)} nível</h4>${fs.map(feat).join('')}`).join('')}</div>
  ${d.groups.filter(g => g.picked.length).map(g => `<div class="card"><h2>${icon('star')} ${esc(g.name)}</h2>${g.picked.map(n => { const o = g.options.find(x => x.n === n); return `<div class="trait"><b>${esc(n)}</b><p>${esc(o.d)}</p></div>`; }).join('')}</div>`).join('')}
  <details class="card dark-gifts"${c.darkGifts ? ' open' : ''}><summary><h2>${icon('pentacle')} Dons Sombrios</h2></summary>
    <p class="muted small">Pactos com os poderes sombrios de Barovia. Anote cada dom: o que ele dá e o preço que cobra.</p>
    <textarea data-text="darkGifts" placeholder="Ex.: Dom de … — benefício: …; preço: …">${esc(c.darkGifts || '')}</textarea></details>
  ${next.length ? `<div class="card dim"><h2>${icon('up')} Próximo nível (${ordinal(d.L + 1)})</h2>${next.map(feat).join('')}</div>` : ''}`;
} };

// ---------------------------------------------------------------- PROGRESSÃO
TABS.progressao = { label: 'Progressão', icon: 'stairs', render(c, d) {
  const k = d.k, casterDef = k.caster ? k : d.sc && d.sc.caster ? d.sc : null;
  const cols = casterDef ? (casterDef.caster === 'pact' ? 0 : casterDef.caster === 'full' ? 9 : casterDef.caster === 'third' ? 4 : 5) : 0;
  const rows = [];
  for (let lv = 1; lv <= 20; lv++) {
    const feats = featuresAt(c, lv).map(f => `<span class="pf ${f.sub ? 'sub' : ''}"${tipText(f.name, f.desc, f.sub || '')}>${esc(f.asi ? 'Incremento de Atributo' : f.name)}</span>`).join(', ') || '—';
    const sp = casterDef ? spellInfo(c, k, d.sc, d.md, PROF(lv), lv) : null;
    let sc = '';
    if (sp) {
      sc += casterDef.cantrips ? `<td class="c">${sp.cantrips || '—'}</td>` : '';
      sc += sp.mode === 'known' ? `<td class="c">${sp.limit || '—'}</td>` : '';
      if (sp.pact) sc += `<td class="c">${sp.pact.n}</td><td class="c">${ordinal(sp.pact.lvl)}</td>`;
      else for (let i = 0; i < cols; i++) sc += `<td class="c">${sp.slots[i] || '—'}</td>`;
    }
    rows.push(`<tr class="${lv === d.L ? 'current' : ''}"><td class="c"><b>${lv}</b></td><td class="c">${sgn(PROF(lv))}</td><td>${feats}</td>${d.extras.map(x => `<td class="c">${esc(x.at(lv))}</td>`).join('')}${sc}</tr>`);
  }
  let head = '';
  if (casterDef) {
    head += casterDef.cantrips ? '<th class="c">Truques</th>' : '';
    head += (casterDef.mode || (casterDef.known ? 'known' : '')) === 'known' ? '<th class="c">Magias</th>' : '';
    if (casterDef.caster === 'pact') head += '<th class="c">Espaços</th><th class="c">Nível</th>';
    else for (let i = 1; i <= cols; i++) head += `<th class="c">${i}º</th>`;
  }
  return `<div class="card"><h2>${icon('stairs')} Tabela de ${esc(k.name)}${d.sc ? ' — ' + esc(d.sc.name) : ''}</h2>
    <p class="muted small">A linha destacada é o nível atual. Passe o mouse numa característica para ver o que ela faz.${!d.sc && subclassList(k).length ? ' Escolha uma subclasse na aba Classe para ver as características dela aqui.' : ''}</p>
    <div class="scroll-x"><table class="prog"><tr><th class="c">Nível</th><th class="c">Prof.</th><th>Características</th>${d.extras.map(x => `<th class="c"${tipText(x.label, featureDesc(c, Object.assign({}, d, { L: 20 }), x.label) || 'Valor de classe que evolui com o nível.')}>${esc(x.label)}</th>`).join('')}${head}</tr>${rows.join('')}</table></div></div>`;
} };

// ---------------------------------------------------------------- EM JOGO
function pips(max, used, act, extra = '') {
  let h = '';
  for (let i = 0; i < max; i++) h += `<button class="pip ${i < max - used ? 'full' : ''}" data-act="${act}" data-i="${i}" ${extra}></button>`;
  return h;
}
function readySpells(c, d) {
  const sp = d.spell, rows = [];
  const add = (s, tag) => { if (s && !s.missing && !rows.some(r => r.s === s)) rows.push({ s, tag }); };
  c.cantrips.forEach(n => add(SPELL_N.get(n)));
  if (c.raceCantrip) add(SPELL_N.get(c.raceCantrip), 'racial');
  d.racialSpells.forEach(x => add(x.spell, 'racial'));
  d.subSpells.forEach(s => add(s, 'subclasse'));
  if (tomeOn(c)) (c.tomo || []).forEach(n => add(SPELL_N.get(n), 'tomo'));
  if (sp) { sp.always.forEach(s => add(s, 'sempre')); c.spells.forEach(n => { const s = SPELL_N.get(n); if (s && s.l <= sp.maxLevel) add(s); }); }
  Object.entries(c.arcanum || {}).forEach(([lv, n]) => { if (n && sp && sp.arcanum.includes(+lv)) add(SPELL_N.get(n), 'arcana'); });
  (c.extraSpells || []).forEach(n => add(SPELL_N.get(n), 'extra'));
  rows.sort((a, b) => a.s.l - b.s.l || a.s.n.localeCompare(b.s.n, 'pt'));
  return { rows, atk: sp ? sp.atk : d.pb + d.md.car, dc: sp ? sp.dc : 8 + d.pb + d.md.car, cm: sp ? sp.mod : d.md.car };
}

// ---------------------------------------------------------------- MAGIA EM JOGO: espaços, como cada magia é usada, conjurar
const tomeOn = c => c.cls === 'bruxo' && c.level >= 3 && (c.choices.pacto || []).includes('Pacto do Tomo');
const TAG_NAME = { racial: 'racial', subclasse: 'subclasse', sempre: 'sempre preparada', arcana: 'arcana', extra: 'extra', tomo: 'Livro das Sombras' };
const ebBeams = L => (L >= 17 ? 4 : L >= 11 ? 3 : L >= 5 ? 2 : 1);
const racialOf = (d, s) => d.racialSpells.find(x => x.spell === s) || null;
const racialRes = (d, s) => d.resources.find(r => r.spell === s) || null;
const resLeft = (c, r) => (r ? r.max - Math.min(r.max, c.play.res[r.n] || 0) : 0);
// dano/cura de uma magia num nível de espaço (Rajada Mística: dano de cada raio, com Rajada Agonizante)
function spellDmgFor(c, d, s, slot) {
  const cm = d.spell ? d.spell.mod : d.md.car;
  if (s.en === 'Eldritch Blast') return '1d10' + ((c.choices.invocacoes || []).includes('Rajada Agonizante') ? plus(d.md.car) : '');
  return spellDamageAt(s, d.L, cm, slot);
}
// espaços que ainda dá para gastar: [{lvl, max, left, pact}]
function slotList(c, d) {
  const sp = d.spell, p = c.play, out = [];
  if (!sp) return out;
  if (sp.pact) out.push({ lvl: sp.pact.lvl, max: sp.pact.n, left: sp.pact.n - Math.min(sp.pact.n, p.pact || 0), pact: true });
  sp.slots.forEach((n, i) => out.push({ lvl: i + 1, max: n, left: n - Math.min(n, p.slots[i + 1] || 0) }));
  return out;
}
// nível em que a magia sai normalmente (bruxo: sempre no nível dos espaços de pacto; racial: o nível indicado)
function castLevel(c, d, s, tag) {
  if (!s.l) return 0;
  const r = racialOf(d, s);
  if (tag === 'racial' && r && racialRes(d, s) && resLeft(c, racialRes(d, s))) return Math.max(s.l, racialUse(r).lvl);
  if (d.spell && d.spell.pact && s.l <= d.spell.pact.lvl) return d.spell.pact.lvl;
  return s.l;
}
// texto curto de "como usar" para a coluna da magia
function spellUse(c, d, s, tag) {
  if (!s.l) {
    if (s.en === 'Eldritch Blast') { const n = ebBeams(d.L); return { cls: 'free', txt: 'à vontade', sub: `${n} raio${n > 1 ? 's' : ''}, cada um com ataque próprio` }; }
    return { cls: 'free', txt: 'à vontade', sub: 'truque: não gasta nada' };
  }
  const sp = d.spell, rr = racialRes(d, s), canSlot = sp && s.l <= sp.maxLevel && tag !== 'racial' || (rr && sp && s.l <= sp.maxLevel && (c.spells.includes(s.n) || sp.alwaysNames.has(s.n)));
  if (tag === 'arcana') return { cls: 'racial', txt: '1×/descanso longo', sub: 'Arcana Mística: não gasta espaço' };
  if (rr) {
    const lv = racialUse(racialOf(d, s)).lvl;
    return { cls: 'racial', txt: `grátis 1×/dia (${ordinal(lv)})`, sub: (resLeft(c, rr) ? 'uso racial disponível' : 'uso racial gasto: volta no descanso longo') + (canSlot ? ' · ou gaste um espaço' : '') };
  }
  if (sp && sp.pact && s.l <= sp.pact.lvl) return { cls: 'slot', txt: `espaço de pacto`, sub: s.l < sp.pact.lvl ? `sai no ${ordinal(sp.pact.lvl)} nível (mais forte)` : `${ordinal(sp.pact.lvl)} nível` };
  if (sp && sp.slots.length >= s.l) return { cls: 'slot', txt: `espaço de ${ordinal(s.l)}+`, sub: s.rit ? 'ou ritual (+10 min, sem gastar)' : 'gasta 1 espaço' };
  if (s.rit) return { cls: 'free', txt: 'ritual', sub: '+10 min, sem gastar espaço' };
  return { cls: 'none', txt: 'sem espaço', sub: 'você ainda não tem espaços deste nível' };
}

function spellPanel(c, d) {
  const sp = d.spell, p = c.play, slots = slotList(c, d), racial = d.resources.filter(r => r.spell);
  if (!slots.length && !racial.length && !(sp && sp.cantrips)) return '';
  const box = (title, sub, pipsHtml, left, max, back, cls = '') => `<div class="slotbox ${cls} ${left ? '' : 'empty'}">
    <div class="sb-t">${title}</div>${sub ? `<div class="sb-s">${sub}</div>` : ''}
    <div class="gems">${pipsHtml}</div>
    <div class="sb-n"><b>${left}</b> de ${max} ${max > 1 ? 'livres' : 'livre'}</div><div class="sb-r">${back}</div></div>`;
  const boxes = slots.map(x => x.pact
    ? box('Espaços de pacto', `todos de ${ordinal(x.lvl)} nível`, pips(x.max, x.max - x.left, 'pact'), x.left, x.max, 'voltam no descanso <b>curto</b> (1 h) ou longo', 'pact')
    : box(`${ordinal(x.lvl)} nível`, 'espaços de magia', pips(x.max, x.max - x.left, 'slot', `data-l="${x.lvl}"`), x.left, x.max, 'voltam no descanso longo'))
    .concat(racial.map(r => { const x = racialOf(d, r.spell), lv = x ? racialUse(x).lvl : r.spell.l; return box(esc(r.spell.n), `magia racial · sai no ${ordinal(lv)} nível`, pips(1, 1 - resLeft(c, r), 'res', `data-n="${esc(r.n)}" data-max="1"`), resLeft(c, r), 1, 'grátis · volta no descanso longo', 'racial'); }));
  const how = [];
  how.push(['Truques', 'À vontade: use quantas vezes quiser, sem gastar nada. Ocupam sua ação (ou o que a magia disser).']);
  if (sp && sp.pact) how.push(['Magias de 1º nível ou mais', `Cada uma gasta 1 espaço de pacto. Seus espaços são todos de ${ordinal(sp.pact.lvl)} nível, então qualquer magia sua sai no ${ordinal(sp.pact.lvl)} nível, já ampliada. Gastou os dois? Peça um descanso curto ao grupo.`]);
  else if (slots.length) how.push(['Magias de 1º nível ou mais', 'Cada conjuração gasta 1 espaço do nível da magia ou maior. Num espaço maior, a magia fica mais forte (o botão Conjurar mostra quanto).']);
  if (racial.length) how.push(['Magias raciais', 'Uma vez por descanso longo, de graça, no nível indicado. Depois disso, só gastando espaço (se a magia também for da sua classe).']);
  how.push(['Concentração', `Só uma magia de concentração por vez. ${p.conc ? `Agora: <b>${esc(p.conc)}</b>.` : 'Nenhuma ativa agora.'} Se sofrer dano, teste de CON (CD 10 ou metade do dano).`]);
  if (sp && sp.mode === 'prepared') how.push(['Magias preparadas', `Depois de cada descanso longo, você pode trocar a lista (até ${sp.limit}) na aba Magias.`]);
  else if (sp && sp.limit) how.push(['Magias conhecidas', 'Ficam sempre prontas. Você troca uma delas quando sobe de nível.']);
  return `<div class="card mag-panel">
    <h2>${icon('spells')} Magia${sp ? ` <small class="muted">CD ${sp.dc} · ataque ${sgn(sp.atk)} · usa ${ABIL_SHORT[sp.ability]}</small>` : ''}</h2>
    ${boxes.length ? `<div class="slot-row">${boxes.join('')}</div><p class="muted small sb-help">Cada joia acesa é um espaço livre. Toque numa joia para gastar ou devolver; o botão <b>Conjurar</b> de cada magia gasta sozinho.</p>` : ''}
    <div class="how">${how.map(([t, x]) => `<div class="how-i"><b>${t}</b><span>${x}</span></div>`).join('')}</div></div>`;
}

function playSpellList(c, d) {
  const { rows, atk, dc } = readySpells(c, d);
  if (!rows.length) return '';
  const head = { 0: 'Truques — à vontade, não gastam nada' };
  let lastL = -1;
  return `<div class="card"><h2>${icon('magic')} Magias prontas <small class="muted">CD ${dc} · ataque ${sgn(atk)}</small></h2>
    <table class="atk-table spells-play"><tr><th>Magia</th><th>Uso</th><th class="c">Rolar</th><th>Resumo</th><th></th></tr>
    ${rows.map(({ s, tag }) => {
      const lv = castLevel(c, d, s, tag), dmg = spellDmgFor(c, d, s, lv), use = spellUse(c, d, s, tag);
      const pact = d.spell && d.spell.pact && s.l <= d.spell.pact.lvl;
      const sec = s.l !== lastL ? `<tr class="lvl-row"><td colspan="5">${head[s.l] || (pact ? `${ordinal(s.l)} nível — gastam 1 espaço de pacto${s.l < d.spell.pact.lvl ? ` (saem no ${ordinal(d.spell.pact.lvl)})` : ''}` : `${ordinal(s.l)} nível — gastam espaço de ${ordinal(s.l)} nível ou maior`)}</td></tr>` : '';
      lastL = s.l;
      const lvTxt = lv > s.l ? ` (${ordinal(lv)})` : '';
      return sec + `<tr>
      <td data-spell="${esc(s.n)}"><b>${esc(s.n)}</b> ${spellBadges(s)}${tag ? `<span class="tag">${TAG_NAME[tag] || tag}</span>` : ''}</td>
      <td><span class="use ${use.cls}">${use.txt}</span><small class="use-sub">${esc(use.sub || '')}</small></td>
      <td class="c nowrap">${s.atk ? `<button class="rollbtn"${rollAttr(d20(atk), 'Ataque — ' + s.n, { who: c.name, dmg: dmg || '', dt: s.dt || '', kind: 'atk' })}>${icon('d20')} ${sgn(atk)}</button>` : ''}
        ${dmg ? `<button class="rollbtn ${s.dt === 'cura' ? 'heal' : 'dmg'}"${rollAttr(dmg, (s.dt === 'cura' ? 'Cura — ' : 'Dano — ') + s.n + lvTxt, { who: c.name, dt: s.dt || '', kind: 'dmg' })}>${esc(dmg)}</button>` : ''}
        ${s.save ? `<span class="tag"${tipText('Resistência', `O alvo faz resistência de ${ABIL_NAME[s.save]} contra CD ${dc}.`)}>${ABIL_SHORT[s.save]} ${dc}</span>` : ''}</td>
      <td class="small muted">${esc(s.t)} · ${esc(s.r)}${s.d && s.d !== 'Instantânea' ? ' · ' + esc(s.d) : ''}<span class="sp-sum">${esc(firstSentence(s.desc, 150))}</span></td>
      <td class="r">${s.l > 0 ? `<button class="mini cast-btn" data-act="cast" data-n="${esc(s.n)}" data-tag="${tag || ''}">${icon('magic')} Conjurar</button>` : ''}</td></tr>`; }).join('')}
    </table></div>`;
}

// ---------------------------------------------------------------- LEMBRETES POR CLASSE/RAÇA (com botões do que mais se usa em jogo)
const PLAY_TIPS = {
  paladino: (c, d) => [
    ['Destruição Divina', 'Decida depois de acertar um ataque corpo a corpo com arma. Gasta 1 espaço: +2d8 radiante no 1º nível, +1d8 por nível acima (máx. 5d8). Contra mortos-vivos e corruptores, +1d8. Num crítico, todos os dados dobram.'],
    ['Cura pelas Mãos', `Ação, toque: reparta ${5 * d.L} PV por dia como quiser. 5 pontos curam uma doença ou um veneno. Não funciona em mortos-vivos nem constructos.`],
    ['Sentido Divino', 'Ação: até o fim do seu próximo turno, sabe onde estão celestiais, corruptores e mortos-vivos a até 18 m (fora de cobertura total).'],
    ['Seus espaços', 'Servem tanto para magias quanto para a Destruição Divina e voltam no descanso longo. Guarde pelo menos um para a hora do aperto.']],
  patrulheiro: (c, d) => [
    ['Marca do Caçador', 'Ação bônus, concentração, 1 hora. +1d6 em cada acerto com arma no alvo marcado. Se ele cair, mova a marca para outro com uma ação bônus, sem gastar outro espaço.'],
    ['Concentração', 'Marca do Caçador e Saraivada de Espinhos são de concentração: ligar uma encerra a outra.'],
    ...((c.choices.estilo || []).includes('Arquearia') ? [['Arquearia', '+2 para acertar com arcos e bestas (já somado nos ataques).']] : [])],
  bruxo: (c, d) => {
    const sp = d.spell, out = [];
    if (sp && sp.pact) out.push(['Espaços de pacto', `Só ${sp.pact.n}, mas voltam no descanso curto (1 hora). Toda magia sai no ${ordinal(sp.pact.lvl)} nível: Armadura de Agathys, por exemplo, dá ${5 * sp.pact.lvl} PV temporários.`]);
    if (c.cantrips.includes('Rajada Mística')) out.push(['Rajada Mística', `Seu ataque principal: à vontade, 36 m, ${ebBeams(d.L)} raio${ebBeams(d.L) > 1 ? 's' : ''} de 1d10${(c.choices.invocacoes || []).includes('Rajada Agonizante') ? ` + ${d.md.car} (Rajada Agonizante, já somada)` : ''}.`]);
    if (tomeOn(c)) out.push(['Livro das Sombras', `Pacto do Tomo: 3 truques de qualquer classe, à vontade. ${(c.tomo || []).length < 3 ? '<b>Escolha-os na aba Magias.</b>' : 'Já escolhidos: ' + c.tomo.map(esc).join(', ') + '.'}`]);
    return out;
  }
};
const PLAY_TIPS_SUB = {
  quebrador_juramento: () => [['Canalizar Divindade', '1 uso por descanso curto. <b>Controlar Mortos-Vivos</b>: um morto-vivo a até 9 m (ND menor que seu nível) faz resistência de SAB ou obedece por 24 h. <b>Aspecto Aterrador</b>: inimigos a até 9 m fazem resistência de SAB ou ficam amedrontados por 1 min. Em Barovia, mortos-vivos não faltam.'],
    ['Magias de juramento', 'Repreensão Infernal e Infligir Ferimentos ficam sempre preparadas e não contam no limite.']],
  andarilho_sombras: (c, d) => [['Emboscador Temível', `Iniciativa já soma SAB (${sgn(d.init)}). No 1º turno de cada combate: +3 m de deslocamento e, ao usar a ação de Ataque, 1 ataque extra com arma que causa +1d8 se acertar.`],
    ['Visão Umbral', 'Na escuridão, criaturas que dependem de visão no escuro não conseguem ver você. Ótimo para emboscar à noite.']],
  corruptor: (c, d) => [['Bênção do Obscuro', `Ao reduzir uma criatura hostil a 0 PV, você ganha ${Math.max(1, d.md.car + d.L)} PV temporários (CAR + nível). Use o botão abaixo.`]]
};
const PLAY_TIPS_RACE = {
  dhampir: (c, d) => [['Mordida Vampírica', `Ataque com CON: 1d4${plus(d.md.con)} perfurante, com vantagem se você estiver com metade dos PV ou menos. Mordida Fortalecedora (${d.pb}× por descanso longo): cura o dano que causou ou soma esse valor ao seu próximo teste ou ataque.`],
    ['Escalada de Aranha', 'Escala no seu deslocamento normal e, a partir do 3º nível, anda por paredes e tetos com as mãos livres.']],
  tiferino: (c, d) => d.L >= 3 ? [['Legado infernal', 'Sua magia racial de 2º nível sai 1× por descanso longo de graça (veja no quadro Magia). Você resiste a dano de fogo.']] : [['Resistência infernal', 'Você resiste a dano de fogo.']]
};
const PLAY_TIPS_FEAT = {
  atacante_selvagem: () => [['Atacante Selvagem', 'Uma vez por turno, ao acertar com arma, role os dados de dano da arma duas vezes e fique com o maior.']]
};
function classPanel(c, d) {
  const k = d.k, sc = d.sc, p = c.play, slots = slotList(c, d);
  const tips = [...(PLAY_TIPS[k.id] ? PLAY_TIPS[k.id](c, d) : []), ...(sc && PLAY_TIPS_SUB[sc.id] ? PLAY_TIPS_SUB[sc.id](c, d) : []),
    ...(PLAY_TIPS_RACE[d.race.id] ? PLAY_TIPS_RACE[d.race.id](c, d) : []),
    ...d.feats.flatMap(f => (f.feat && PLAY_TIPS_FEAT[f.feat.id] ? PLAY_TIPS_FEAT[f.feat.id](c, d) : []))];
  const btns = [];
  if (k.id === 'paladino' && d.L >= 2) {
    const free = slots.filter(x => x.left > 0 && !x.pact);
    btns.push(`<div class="cp-act"><b>${icon('sun')} Destruição Divina</b><span class="cp-row">${free.length ? free.map(x => { const n = Math.min(5, 1 + x.lvl);
      return `<button class="mini smite" data-act="smite" data-l="${x.lvl}" data-x="0">${ordinal(x.lvl)} · ${n}d8</button><button class="mini smite undead" data-act="smite" data-l="${x.lvl}" data-x="1">${ordinal(x.lvl)} contra morto-vivo/corruptor · ${n + 1}d8</button>`; }).join('')
      : '<span class="muted small">Sem espaços livres: voltam no descanso longo.</span>'}</span><small class="muted">Gasta o espaço e rola o dano radiante.</small></div>`);
  }
  const cd = d.resources.find(r => r.n === 'Canalizar Divindade');
  if (cd && sc) {
    const opts = Object.entries(sc.features).filter(([lv]) => d.L >= +lv).flatMap(([, fs]) => fs).filter(([n]) => /^Canalizar Divindade:/.test(n));
    const left = resLeft(c, cd);
    if (opts.length) btns.push(`<div class="cp-act"><b>${icon('pentacle')} Canalizar Divindade <small class="muted">${left} de ${cd.max} · volta no descanso ${cd.rest}</small></b><span class="cp-row">${opts.map(([n, t]) => `<button class="mini" data-act="useRes" data-n="Canalizar Divindade" data-what="${esc(n.replace(/^Canalizar Divindade:\s*/, ''))}" ${left ? '' : 'disabled'}${tipText(n, t)}>${esc(n.replace(/^Canalizar Divindade:\s*/, ''))}</button>`).join('')}</span></div>`);
  }
  if (sc && sc.id === 'corruptor') { const v = Math.max(1, d.md.car + d.L); btns.push(`<div class="cp-act"><b>${icon('fire')} Bênção do Obscuro</b><span class="cp-row"><button class="mini" data-act="tempHp" data-v="${v}">Derrubei um inimigo: +${v} PV temporários</button></span>${p.temp ? `<small class="muted">Agora: ${p.temp} PV temporários (não somam; fica o maior).</small>` : ''}</div>`); }
  const qk = d.quick.filter(q => /Marca do Caçador|Emboscador/.test(q.label));
  if (qk.length) btns.push(`<div class="cp-act"><b>${icon('target')} Dano extra</b><span class="cp-row">${qk.map(q => `<button class="mini rollbtn dmg"${rollAttr(q.expr, q.label, { who: c.name, kind: 'dmg' })}>${esc(q.label)} +${esc(q.expr)}</button>`).join('')}</span><small class="muted">Some ao dano da arma quando acertar.</small></div>`);
  const inv = d.groups.filter(g => g.picked.length && /Invoca|Dádiva|Pacto/.test(g.name));
  if (inv.length) btns.push(`<div class="cp-act"><b>${icon('rune')} ${inv.map(g => esc(g.name)).join(' · ')}</b><span class="cp-row">${inv.flatMap(g => g.picked.map(n => { const o = g.options.find(x => x.n === n); return `<span class="chip"${tipText(n, o ? o.d : '')}>${esc(n)}</span>`; })).join('')}</span><small class="muted">Toque para ler o que cada uma faz.</small></div>`);
  if (!tips.length && !btns.length) return '';
  return `<div class="card class-panel" style="--cls:${k.color || 'var(--gold)'}">
    <h2>${icon(k.icon || k.id)} Em jogo: ${esc(k.name)}${sc ? ' · ' + esc(sc.name) : ''}</h2>
    ${btns.length ? `<div class="cp-acts">${btns.join('')}</div>` : ''}
    ${tips.length ? `<div class="cp-tips">${tips.map(([t, x]) => `<div class="cp-tip"><b>${t}</b><span>${x}</span></div>`).join('')}</div>` : ''}</div>`;
}

TABS.jogo = { label: 'Em Jogo', icon: 'tabletop', render(c, d) {
  const p = c.play, sp = d.spell, who = { who: c.name };
  const hpPct = Math.max(0, Math.min(100, p.hp / d.hp * 100));
  const hdLeft = d.L - (p.hd || 0);
  return `
  <div class="play-grid">
    <div class="card hp-card">
      <h2>${icon('hp')} Pontos de vida</h2>
      <div class="hp-big"><b class="${p.hp === 0 ? 'err' : ''}">${p.hp}</b><span>/ ${d.hp}</span>${p.temp ? `<em>+${p.temp} temp.</em>` : ''}</div>
      <div class="bar"><i style="width:${hpPct}%"></i></div>
      <div class="hp-ctl"><input type="number" id="hpAmt" min="0" placeholder="valor">
        <button class="danger" data-act="hp" data-m="dmg">Dano</button><button class="heal" data-act="hp" data-m="heal">Cura</button><button class="ghost" data-act="hp" data-m="temp">PV temp.</button></div>
      ${p.hp === 0 ? `<div class="death"><b>Testes contra a morte</b>
        <span>Sucessos ${[0, 1, 2].map(i => `<button class="pip ok ${i < p.ds ? 'full' : ''}" data-act="death" data-k="ds" data-i="${i}"></button>`).join('')}</span>
        <span>Falhas ${[0, 1, 2].map(i => `<button class="pip bad ${i < p.df ? 'full' : ''}" data-act="death" data-k="df" data-i="${i}"></button>`).join('')}</span>
        <button data-act="deathRoll">${icon('skull')} Rolar</button></div>` : ''}
      <div class="btn-row">
        <button class="ghost" data-act="rest" data-m="curto"${tipText('Descanso curto', 'Pelo menos 1 hora. Recupera recursos de descanso curto e espaços de pacto. Use Dados de Vida para se curar.')}>${icon('rest_short')} Descanso curto</button>
        <button class="ghost" data-act="rest" data-m="longo"${tipText('Descanso longo', '8 horas. Recupera todos os PV, espaços de magia, recursos e metade dos Dados de Vida.')}>${icon('rest_long')} Descanso longo</button>
        <button class="ghost" data-act="hitDie" ${hdLeft <= 0 ? 'disabled' : ''}${tipText('Dado de Vida', `Num descanso curto, role 1d${d.k.hd} + CON e recupere esse valor.`)}>${icon('potion')} Dado de Vida (${hdLeft}/${d.L})</button>
      </div>
      <label class="inline"${tipText('Inspiração', 'Prêmio do mestre por boa interpretação. Gaste para ter vantagem em uma rolagem de ataque, teste ou resistência. Você tem ou não tem — não acumula.')}><input type="checkbox" data-ch="play" data-f="insp" ${p.insp ? 'checked' : ''}> Inspiração <small class="muted">(vantagem numa rolagem)</small></label>
    </div>

    <div class="card">
      <h2>${icon('ghost')} Condições</h2>
      <div class="chips">${CONDITIONS.map(([n, t]) => `<button class="chip ${p.cond.includes(n) ? 'on bad' : ''}" data-act="cond" data-n="${n}"${tipText(n, t)}>${n}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px">
        <div><label${tip(tipBox('Exaustão', 'Os efeitos se acumulam', EXHAUSTION.slice(1).map(esc).join('<br>') + '<br><br>Um descanso longo remove 1 nível.'))}>Exaustão</label><select data-ch="play" data-f="exh">${EXHAUSTION.map((t, i) => `<option value="${i}" ${p.exh === i ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div><label${tipText('Concentração', 'Só uma magia de concentração por vez. Ao sofrer dano, faça resistência de Constituição (CD 10 ou metade do dano, o que for maior); se falhar, a magia termina.')}>Concentrando em</label><input data-text="play.conc" value="${esc(p.conc || '')}" placeholder="nenhuma magia"></div>
      </div>
      ${p.concDC ? `<p class="conc-alert">${icon('magic')} Você sofreu dano enquanto se concentrava. <button class="chip roll"${rollAttr(d20(d.saves.find(s => s.a === 'con').val), 'Concentração' + (p.conc ? ' — ' + p.conc : ''), { who: c.name, dc: p.concDC, kind: 'conc' })}>Rolar resistência de CON · CD ${p.concDC}</button> <button class="mini" data-act="concClear">dispensar</button></p>` : ''}
      <h4>Rolagens rápidas</h4>
      <div class="chips">
        <button class="chip roll"${rollAttr(d20(d.init), 'Iniciativa', who)}>${icon('init')} Iniciativa ${sgn(d.init)}</button>
        ${d.quick.map(q => `<button class="chip roll"${rollAttr(q.expr, q.label, who)}${tipText(q.label, featureDesc(c, d, q.label) || 'Rolagem rápida.', q.expr)}>${esc(q.label)} <small>${esc(q.expr)}</small></button>`).join('')}
      </div>
    </div>
  </div>

  ${spellPanel(c, d)}
  ${classPanel(c, d)}
  ${typeof exclusivePanel === 'function' ? exclusivePanel(c, d) : ''}

  <div class="card"><h2>${icon('clash')} Ataques</h2>${attacksTable(c, d)}</div>

  ${d.resources.some(r => !r.spell) ? `<div class="card"><h2>${icon('mshield')} Recursos <small class="muted">toque num marcador para gastar ou recuperar</small></h2>
    <div class="res-grid">
    ${d.resources.filter(r => !r.spell).map(r => { const used = Math.min(r.max, p.res[r.n] || 0); return `<div class="res"${tipText(r.n, featureDesc(c, d, r.n) || ((d.rp.traits.find(([n]) => n === r.n) || [])[1]) || 'Recurso de classe. Clique num marcador para gastar ou recuperar.', `${r.max >= 99 ? 'usos ilimitados' : 'máximo ' + r.max} · recupera em descanso ${r.rest}`)}><b>${esc(r.n)}</b>${r.max <= 8
      ? `<span class="pips">${pips(r.max, used, 'res', `data-n="${esc(r.n)}" data-max="${r.max}"`)}</span>`
      : `<span class="counter-ctl"><button class="mini" data-act="resStep" data-n="${esc(r.n)}" data-max="${r.max}" data-d="1">−</button><b>${r.max >= 99 ? '∞' : r.max - used}</b><small>/ ${r.max >= 99 ? '∞' : r.max}</small><button class="mini" data-act="resStep" data-n="${esc(r.n)}" data-max="${r.max}" data-d="-1">+</button></span>`}
      ${r.n === LOH ? `<button class="mini" data-act="layHands" ${r.max - used <= 0 ? 'disabled' : ''}>${icon('potion')} Curar</button>` : ''}
      <small>descanso ${r.rest}</small></div>`; }).join('')}
    </div></div>` : ''}

  ${playSpellList(c, d)}`;
} };

// ---------------------------------------------------------------- FICHA (impressão)
TABS.ficha = { label: 'Ficha', icon: 'cover', render(c, d) {
  const k = d.k, sp = d.spell;
  const feats = featuresUpTo(c, d.L).filter(f => !f.asi && (!f.sub || d.sc));
  const byL = {};
  if (sp) c.spells.forEach(n => { const s = SPELL_N.get(n); if (s && s.l <= sp.maxLevel) (byL[s.l] = byL[s.l] || []).push(n); });
  return `<div class="no-print btn-row"><button class="primary" data-act="print">Imprimir / salvar PDF</button></div>
  <div class="sheet">
    ${c.portrait ? `<img class="s-portrait" src="${esc(c.portrait)}" alt="">` : ''}
    <h1>${esc(c.name)}</h1>
    <div class="sub">${esc(d.rp.name)} · ${esc(k.name)} ${d.L}${d.sc ? ' (' + esc(d.sc.name) + ')' : ''}${d.bg ? ' · ' + esc(d.bg.name) : ''}${c.alignment ? ' · ' + esc(c.alignment) : ''}${c.player ? ' · Jogador: ' + esc(c.player) : ''}</div>
    <div class="s-abils">${ABILS.map(([a, n]) => `<div class="s-abil"><small>${n}</small><b>${sgn(d.md[a])}</b>${d.scores[a]}</div>`).join('')}</div>
    <div class="s-stats">
      <div class="s-stat"><small>CA</small><b>${d.ac}</b></div><div class="s-stat"><small>PV máx.</small><b>${d.hp}</b></div>
      <div class="s-stat"><small>Iniciativa</small><b>${sgn(d.init)}</b></div><div class="s-stat"><small>Deslocamento</small><b>${fmtM(d.speed)}</b></div>
      <div class="s-stat"><small>Proficiência</small><b>${sgn(d.pb)}</b></div><div class="s-stat"><small>Percepção passiva</small><b>${d.passive}</b></div>
    </div>
    <div class="cols">
      <div>
        <h3>Resistências</h3><table>${d.saves.map(s => `<tr><td>${s.prof ? '●' : '○'} ${ABIL_NAME[s.a]}</td><td>${sgn(s.val)}</td></tr>`).join('')}</table>
        <h3>Perícias</h3><table>${d.skills.map(s => `<tr><td>${s.exp ? '◆' : s.prof ? '●' : '○'} ${s.name} (${ABIL_SHORT[s.a]})</td><td>${sgn(s.val)}</td></tr>`).join('')}</table>
      </div>
      <div>
        <h3>Ataques</h3><table>${d.attacks.map(a => `<tr><td>${esc(a.name)}</td><td>${sgn(a.hit)}</td><td>${esc(a.dmg)} ${esc(a.dt)}</td></tr>`).join('')}</table>
        <h3>Proficiências</h3>
        <p><b>Armaduras:</b> ${esc(k.armor || '—')}</p><p><b>Armas:</b> ${esc(k.weapons || '—')}</p><p><b>Ferramentas:</b> ${esc([k.tools, d.bg && d.bg.tools].filter(x => x && x !== '—').join('; ') || '—')}</p><p><b>Idiomas:</b> ${esc(d.rp.langs)}${d.bg && d.bg.langs && d.bg.langs !== '—' ? '; ' + esc(d.bg.langs) : ''}</p>${c.profs ? `<p><b>Extras:</b> ${esc(c.profs)}</p>` : ''}
        ${d.extras.length ? `<h3>Recursos de classe</h3>${d.extras.map(x => `<p><b>${esc(x.label)}:</b> ${esc(x.value)}</p>`).join('')}` : ''}
        ${sp ? `<h3>Conjuração</h3>
          <p><b>Habilidade:</b> ${ABIL_NAME[sp.ability]} · <b>CD:</b> ${sp.dc} · <b>Ataque:</b> ${sgn(sp.atk)}</p>
          <p><b>Espaços:</b> ${sp.pact ? `${sp.pact.n} de ${ordinal(sp.pact.lvl)} nível` : sp.slots.map((n, i) => `${ordinal(i + 1)}: ${n}`).join(' · ') || '—'}</p>
          ${c.cantrips.length ? `<p><b>Truques:</b> ${c.cantrips.map(esc).join(', ')}</p>` : ''}
          ${sp.always.length ? `<p><b>Sempre preparadas:</b> ${sp.always.map(s => esc(s.n)).join(', ')}</p>` : ''}
          ${Object.entries(byL).map(([l, arr]) => `<p><b>${ordinal(l)}:</b> ${arr.map(esc).join(', ')}</p>`).join('')}` : ''}
        ${c.inventory.length ? `<h3>Equipamento</h3><p>${c.inventory.map(it => (it.qty > 1 ? it.qty + '× ' : '') + esc(it.name)).join(', ')}</p>` : ''}
      </div>
    </div>
    <h3>Traços e características</h3>
    ${d.rp.traits.map(([n, t]) => `<p class="feat"><b>${esc(n)}.</b> ${esc(t)}</p>`).join('')}
    ${d.bg && d.bg.feature ? `<p class="feat"><b>${esc(d.bg.feature[0])} (${esc(d.bg.name)}).</b> ${esc(d.bg.feature[1])}</p>` : ''}
    ${d.feats.map(f => `<p class="feat"><b>${esc(f.name)} (talento).</b> ${esc(f.feat ? f.feat.desc : '')}</p>`).join('')}
    ${feats.map(f => `<p class="feat"><b>${esc(f.name)} (${ordinal(f.lvl)}).</b> ${esc(f.desc)}</p>`).join('')}
    ${d.groups.filter(g => g.picked.length).map(g => `<p class="feat"><b>${esc(g.name)}:</b> ${g.picked.map(esc).join(', ')}</p>`).join('')}
    ${c.notes ? `<h3>Anotações</h3><p style="white-space:pre-wrap">${esc(c.notes)}</p>` : ''}
  </div>`;
} };

// ---------------------------------------------------------------- ações
function applyHp(c, d, mode, amt) {
  const p = c.play;
  if (mode === 'dmg') {
    const t = Math.min(p.temp || 0, amt);
    p.temp -= t; p.hp = Math.max(0, p.hp - (amt - t));
    if (p.hp === 0) { toast(`${c.name} caiu a 0 PV!`); p.concDC = 0; if (p.conc || p.cond.includes('Concentrando')) { p.conc = ''; p.cond = p.cond.filter(x => x !== 'Concentrando'); } }
    else if (p.conc || p.cond.includes('Concentrando')) { p.concDC = Math.max(10, Math.floor(amt / 2)); toast(`${c.name}: teste de concentração — CON contra CD ${p.concDC}.`); }
  } else if (mode === 'heal') { if (p.hp === 0) { p.ds = 0; p.df = 0; } p.hp = Math.min(d.hp, p.hp + amt); }
  else p.temp = Math.max(p.temp || 0, amt);
}
// Cura pelas Mãos (paladino): gasta da reserva quantos pontos quiser de uma vez; em si mesmo, já soma aos PV
const LOH = 'Cura pelas Mãos (PV)';
const lohLeft = (c, d) => { const r = d.resources.find(x => x.n === LOH); return r ? r.max - Math.min(r.max, c.play.res[LOH] || 0) : 0; };
Object.assign(ACT, {
  layHands(el, c) {
    const d = calc(c), left = lohLeft(c, d), falta = Math.max(0, d.hp - c.play.hp);
    if (left <= 0) { toast('A reserva de Cura pelas Mãos acabou: volta no descanso longo.'); return false; }
    openModal(`<h2>${icon('potion')} Cura pelas Mãos</h2>
      <p>Reserva: <b>${left}</b> PV. Ação: toque numa criatura e cure quantos PV quiser da reserva.</p>
      <label>Quantos PV curar?</label><input id="lohAmt" type="number" min="1" max="${left}" value="${Math.min(left, falta || left)}" inputmode="numeric">
      <p class="muted small">Em você: a cura já entra nos seus PV (faltam ${falta}). Em outra pessoa: o site só desconta da reserva; ela soma os PV na ficha dela. Curar uma doença ou um veneno gasta 5 pontos.</p>
      <div class="foot"><button class="ghost" data-act="closeModal">Cancelar</button>
        ${left >= 5 ? '<button class="ghost" data-act="layHandsGo" data-t="cure">Curar doença/veneno (5)</button>' : ''}
        <button data-act="layHandsGo" data-t="other">Em outra pessoa</button>
        <button class="primary" data-act="layHandsGo" data-t="self">Em mim</button></div>`);
    return false;
  },
  layHandsGo(el, c) {
    const d = calc(c), left = lohLeft(c, d), t = el.dataset.t;
    const amt = t === 'cure' ? 5 : Math.floor(+($('#lohAmt') || {}).value || 0);
    if (amt < 1) { toast('Digite quantos PV curar.'); return false; }
    if (amt > left) { toast(`A reserva só tem ${left} PV.`); return false; }
    c.play.res[LOH] = (c.play.res[LOH] || 0) + amt;
    if (t === 'self') applyHp(c, d, 'heal', amt);
    closeModal();
    toast(t === 'self' ? `${c.name} curou ${amt} PV em si mesmo. Reserva: ${left - amt}.`
      : t === 'cure' ? `5 pontos gastos para curar uma doença ou um veneno. Reserva: ${left - 5}.`
      : `${amt} PV de cura para outra pessoa (ela soma na ficha dela). Reserva: ${left - amt}.`);
  }
});
Object.assign(ACT, {
  // descrição da magia aberta logo abaixo dela (funciona no toque; uma por vez)
  spellPeek(el, c, ev) { if (ev) ev.preventDefault(); S.ui.spellPeek = S.ui.spellPeek === el.dataset.n ? '' : el.dataset.n; render(); return false; },
  spellPick(el, c) { if (el.dataset.kind === 'tomo') c.tomo = c.tomo || []; const arr = el.dataset.kind === 'cantrip' ? c.cantrips : el.dataset.kind === 'tomo' ? c.tomo : c.spells; toggleIn(arr, el.dataset.n, !arr.includes(el.dataset.n)); S.ui.spellPeek = ''; },
  hp(el, c) {
    const amt = Math.abs(+$('#hpAmt').value || 0);
    if (!amt) { toast('Digite um valor primeiro.'); return false; }
    applyHp(c, calc(c), el.dataset.m, amt);
  },
  death(el, c) { const k = el.dataset.k, i = +el.dataset.i; c.play[k] = c.play[k] === i + 1 ? i : i + 1; },
  deathRoll(el, c) {
    const e = doRoll({ expr: '1d20', label: 'Teste contra a morte', who: c.name, adv: null }), p = c.play;
    if (e.nat === 20) { p.hp = 1; p.ds = 0; p.df = 0; toast('20 natural! Volta com 1 PV.'); }
    else if (e.nat === 1) p.df = Math.min(3, p.df + 2);
    else if (e.total >= 10) p.ds = Math.min(3, p.ds + 1);
    else p.df = Math.min(3, p.df + 1);
    if (p.df >= 3) toast(`${c.name} morreu…`); else if (p.ds >= 3) toast(`${c.name} está estável.`);
  },
  rest(el, c) {
    const d = calc(c);
    if (el.dataset.m === 'longo') { longRest(c, d); toast('Descanso longo: PV, magias e recursos recuperados.'); }
    else {
      shortRest(c, d);
      const left = d.L - (c.play.hd || 0), full = c.play.hp >= d.hp;
      toast('Descanso curto: recursos de descanso curto recuperados. ' + (full ? 'PV já estão cheios.'
        : left > 0 ? `O descanso curto não cura sozinho: clique em “Dado de Vida” para rolar 1d${d.k.hd} + CON e recuperar PV (${left} dado${left > 1 ? 's' : ''} disponíve${left > 1 ? 'is' : 'l'}).`
        : 'Sem Dados de Vida para gastar: eles voltam no descanso longo.'));
    }
  },
  hitDie(el, c) {
    const d = calc(c);
    if (d.L - (c.play.hd || 0) <= 0) return false;
    const e = doRoll({ expr: `1d${d.k.hd}` + plus(d.md.con), label: 'Dado de Vida', who: c.name });
    c.play.hd = (c.play.hd || 0) + 1;
    applyHp(c, d, 'heal', Math.max(0, e.total));
  },
  cond(el, c) { const n = el.dataset.n, i = c.play.cond.indexOf(n); if (i >= 0) c.play.cond.splice(i, 1); else c.play.cond.push(n); },
  slot(el, c) { const l = el.dataset.l, d = calc(c), max = d.spell.slots[l - 1], avail = max - Math.min(max, c.play.slots[l] || 0); c.play.slots[l] = max - (+el.dataset.i < avail ? +el.dataset.i : +el.dataset.i + 1); },
  pact(el, c) { const d = calc(c), max = d.spell.pact.n, avail = max - Math.min(max, c.play.pact || 0); c.play.pact = max - (+el.dataset.i < avail ? +el.dataset.i : +el.dataset.i + 1); },
  res(el, c) { const n = el.dataset.n, max = +el.dataset.max, avail = max - Math.min(max, c.play.res[n] || 0); c.play.res[n] = max - (+el.dataset.i < avail ? +el.dataset.i : +el.dataset.i + 1); },
  resStep(el, c) { const n = el.dataset.n, max = +el.dataset.max; c.play.res[n] = Math.max(0, Math.min(max, (c.play.res[n] || 0) + +el.dataset.d)); },
  // Conjurar: abre a escolha de como pagar (espaço de cada nível, espaço de pacto, uso racial) com o efeito em cada nível
  cast(el, c) {
    const s = SPELL_N.get(el.dataset.n), d = calc(c);
    if (!s) return false;
    const tag = el.dataset.tag || '', opts = [], rr = racialRes(d, s), rx = racialOf(d, s), sp = d.spell;
    const eff = lv => { const v = spellDmgFor(c, d, s, lv); return v ? `<b class="${s.dt === 'cura' ? 'okc' : ''}">${esc(v)}${s.dt ? ' ' + esc(s.dt) : ''}</b>` : ''; };
    if (rr) { const lv = Math.max(s.l, racialUse(rx).lvl), left = resLeft(c, rr); opts.push(`<button class="cast-opt racial" data-act="castAt" data-n="${esc(s.n)}" data-src="racial" data-l="${lv}" ${left ? '' : 'disabled'}><span>Uso racial grátis<small>${ordinal(lv)} nível · ${left ? '1 uso disponível' : 'já usado hoje'}</small></span>${eff(lv)}</button>`); }
    const bySlot = sp && s.l <= sp.maxLevel && (tag !== 'racial' || c.spells.includes(s.n) || sp.alwaysNames.has(s.n));
    if (bySlot) slotList(c, d).filter(x => x.lvl >= s.l).forEach(x => opts.push(`<button class="cast-opt ${x.pact ? 'pact' : ''}" data-act="castAt" data-n="${esc(s.n)}" data-src="${x.pact ? 'pact' : 'slot'}" data-l="${x.lvl}" ${x.left ? '' : 'disabled'}><span>${x.pact ? 'Espaço de pacto' : 'Espaço de ' + ordinal(x.lvl) + ' nível'}<small>${ordinal(x.lvl)} nível · ${x.left} de ${x.max} ${x.max > 1 ? 'livres' : 'livre'}</small></span>${eff(x.lvl)}</button>`));
    if (s.rit) opts.push(`<button class="cast-opt" data-act="castAt" data-n="${esc(s.n)}" data-src="ritual" data-l="${s.l}"><span>Como ritual<small>leva 10 minutos a mais · não gasta espaço</small></span>${eff(s.l)}</button>`);
    openModal(`<h2>${icon('magic')} Conjurar ${esc(s.n)}</h2>
      <p class="muted">${esc(s.t)} · ${esc(s.r)} · ${esc(s.d)}${s.conc ? ' · <b>concentração</b>' : ''}</p>
      <p class="small">${esc(s.desc)}${s.up ? `<br><span class="muted">Em nível maior: ${esc(s.up)}.</span>` : ''}</p>
      <h4>Como você vai pagar?</h4>
      <div class="cast-opts">${opts.join('') || '<p class="muted">Você não tem como conjurar esta magia agora (sem espaços do nível dela).</p>'}</div>
      ${s.conc && c.play.conc && c.play.conc !== s.n ? `<p class="conc-alert">${icon('magic')} Você está concentrado em <b>${esc(c.play.conc)}</b>: conjurar esta encerra aquela.</p>` : ''}
      <div class="foot"><button class="ghost" data-act="closeModal">Cancelar</button></div>`);
    return false;
  },
  castAt(el, c) {
    const s = SPELL_N.get(el.dataset.n), d = calc(c), p = c.play, lv = +el.dataset.l, src = el.dataset.src;
    if (!s) return false;
    let paid = '';
    if (src === 'racial') { const r = racialRes(d, s); if (!r || !resLeft(c, r)) { toast('O uso racial já foi gasto: volta no descanso longo.'); return false; } p.res[r.n] = (p.res[r.n] || 0) + 1; paid = 'usou o uso racial grátis'; }
    else if (src === 'pact') { if ((p.pact || 0) >= d.spell.pact.n) { toast('Sem espaços de pacto: peça um descanso curto.'); return false; } p.pact = (p.pact || 0) + 1; paid = `gastou 1 espaço de pacto (${ordinal(lv)} nível)`; }
    else if (src === 'slot') { const max = d.spell.slots[lv - 1] || 0; if ((p.slots[lv] || 0) >= max) { toast(`Sem espaços de ${ordinal(lv)} nível.`); return false; } p.slots[lv] = (p.slots[lv] || 0) + 1; paid = `gastou 1 espaço de ${ordinal(lv)} nível`; }
    else paid = 'conjurou como ritual';
    if (s.conc) { p.concDC = 0; p.conc = s.n; if (!p.cond.includes('Concentrando')) p.cond.push('Concentrando'); }
    const { atk, dc } = readySpells(c, d), dmg = spellDmgFor(c, d, s, lv);
    const tempHp = s.en === 'Armor of Agathys' ? dmg : '';
    if (s.en === 'Armor of Agathys') { p.temp = Math.max(p.temp || 0, +dmg || 0); c.xf = c.xf || {}; c.xf.agathys = +dmg || 0; }
    const who = { who: c.name };
    openModal(`<h2>${icon('magic')} ${esc(s.n)}${lv > s.l ? ` <small class="muted">no ${ordinal(lv)} nível</small>` : ''}</h2>
      <p class="okc">✓ ${esc(c.name)} ${paid}.${s.conc ? ' Concentração marcada.' : ''}${s.en === 'Armor of Agathys' ? ` Ganhou ${esc(dmg)} PV temporários; quem o acertar corpo a corpo sofre ${esc(dmg)} de frio.` : ''}</p>
      <div class="btn-row">
        ${s.atk ? `<button class="rollbtn"${rollAttr(d20(atk), 'Ataque — ' + s.n, Object.assign({ dmg: dmg || '', dt: s.dt || '', kind: 'atk' }, who))}>${icon('d20')} Rolar ataque ${sgn(atk)}</button>` : ''}
        ${s.save ? `<span class="tag">Alvo: resistência de ${ABIL_NAME[s.save]} contra CD ${dc}</span>` : ''}
        ${dmg && !tempHp ? `<button class="rollbtn ${s.dt === 'cura' ? 'heal' : 'dmg'}"${rollAttr(dmg, (s.dt === 'cura' ? 'Cura — ' : 'Dano — ') + s.n + (lv > s.l ? ` (${ordinal(lv)})` : ''), Object.assign({ dt: s.dt || '', kind: 'dmg' }, who))}>${s.dt === 'cura' ? 'Rolar cura' : 'Rolar dano'} ${esc(dmg)}</button>` : ''}
      </div>
      <p class="muted small">${esc(firstSentence(s.desc, 200))}</p>
      <div class="foot"><button class="primary" data-act="closeModal">Pronto</button></div>`);
  },
  smite(el, c) {
    const d = calc(c), lv = +el.dataset.l, max = (d.spell && d.spell.slots[lv - 1]) || 0, p = c.play;
    if ((p.slots[lv] || 0) >= max) { toast(`Sem espaços de ${ordinal(lv)} nível.`); return false; }
    p.slots[lv] = (p.slots[lv] || 0) + 1;
    const n = Math.min(5, 1 + lv) + (el.dataset.x === '1' ? 1 : 0);
    const e = doRoll({ expr: n + 'd8', label: 'Destruição Divina' + (el.dataset.x === '1' ? ' contra morto-vivo/corruptor' : '') + ` (${ordinal(lv)})`, who: c.name, kind: 'dmg', dt: 'radiante' });
    if (e && typeof cloudLogRoll === 'function') cloudLogRoll(e, {});
    toast(`Destruição Divina: gastou 1 espaço de ${ordinal(lv)} nível. Some ${n}d8 radiante ao dano da arma (num crítico, dobre esses dados).`);
  },
  useRes(el, c) {
    const d = calc(c), r = d.resources.find(x => x.n === el.dataset.n);
    if (!r || !resLeft(c, r)) { toast(`${el.dataset.n}: sem usos agora.`); return false; }
    c.play.res[r.n] = (c.play.res[r.n] || 0) + 1;
    toast(`${r.n}${el.dataset.what ? ': ' + el.dataset.what : ''}. Volta no descanso ${r.rest}.`);
  },
  tempHp(el, c) { const v = +el.dataset.v || 0, before = c.play.temp || 0; c.play.temp = Math.max(before, v); toast(v > before ? `${c.name} agora tem ${v} PV temporários.` : `Você já tinha ${before} PV temporários (não somam; fica o maior).`); },
  concClear(el, c) { c.play.concDC = 0; },
  delExtraSpell(el, c) { c.extraSpells = (c.extraSpells || []).filter(n => n !== el.dataset.n); },
  print() { S.ui.view = 'char'; S.ui.tab = 'ficha'; render(); setTimeout(() => window.print(), 80); return false; }
});
const toggleIn = (arr, v, on) => { const i = arr.indexOf(v); if (on && i < 0) arr.push(v); if (!on && i >= 0) arr.splice(i, 1); };
Object.assign(CH, {
  cantrip(el, c) { toggleIn(c.cantrips, el.dataset.n, el.checked); },
  tomo(el, c) { c.tomo = c.tomo || []; toggleIn(c.tomo, el.dataset.n, el.checked); },
  npcFlag(el, c) {
    if (CLOUD && !isAdmin()) return false;
    c.npc = el.checked;
    if (c.npc) { delete c.draft; S.advs.forEach(a => { a.members = a.members.filter(id => id !== c.id); }); }
  },
  spell(el, c) { toggleIn(c.spells, el.dataset.n, el.checked); },
  arcanum(el, c) { c.arcanum[el.dataset.lv] = el.value; },
  play(el, c) { c.play[el.dataset.f] = el.type === 'checkbox' ? el.checked : +el.value || 0; }
});
FORM.addExtraSpell = (form, c) => {
  const v = form.spell.value.trim(), s = SPELL_N.get(v) || SPELLS.find(x => x.n.toLowerCase() === v.toLowerCase() || x.en.toLowerCase() === v.toLowerCase());
  if (!s) { toast('Magia não encontrada.'); return false; }
  c.extraSpells = c.extraSpells || [];
  if (!c.extraSpells.includes(s.n)) c.extraSpells.push(s.n);
};
