// Janela de subida de nível e edição de aumentos de atributo.
'use strict';

let lvlUp = null;

function asiSection(e, scores, title) {
  const opts = (sel, other) => `<option value="">—</option>${ABILS.map(([a, n]) => `<option value="${a}" ${sel === a ? 'selected' : ''} ${other === a ? 'disabled' : ''}>${n} (${scores[a]})</option>`).join('')}`;
  const f = FEAT_ID.get(e.feat);
  return `<div class="section"><h4>${icon('up')} ${title}</h4>
    <div class="seg wide">
      <button data-act="luAsiType" data-t="asi2" class="${e.type === 'asi2' ? 'on' : ''}"${tipText('+2 em um atributo', 'Sobe um valor de habilidade em 2 pontos, o que normalmente aumenta o modificador em +1. O máximo é 20.')}>+2 em um atributo</button>
      <button data-act="luAsiType" data-t="asi11" class="${e.type === 'asi11' ? 'on' : ''}"${tipText('+1 em dois atributos', 'Bom para acertar dois valores ímpares de uma vez — cada um vira par e ganha +1 no modificador.')}>+1 em dois atributos</button>
      <button data-act="luAsiType" data-t="feat" class="${e.type === 'feat' ? 'on' : ''}"${tipText('Talento', 'Regra opcional: em vez de aumentar atributos, você ganha uma habilidade especial. Alguns talentos também dão +1 em um atributo.')}>Talento</button>
    </div>
    <div class="row">
      ${e.type === 'feat' ? `<div style="flex-basis:100%"><label>Talento</label>${featPicker(e.feat, 'luFeatPick', 'luFeat')}</div>
        ${f && f.asi && f.asi.from.length > 1 ? `<div><label>Atributo (+${f.asi.amount || 1})</label><select data-ch="luFeatAbil"><option value="">—</option>${f.asi.from.map(a => `<option value="${a}" ${e.featAbil === a ? 'selected' : ''}>${ABIL_NAME[a]} (${scores[a]})</option>`).join('')}</select></div>` : ''}`
      : `<div><label>Atributo</label><select data-ch="luAsiA">${opts(e.a, e.type === 'asi11' ? e.b : '')}</select></div>
         ${e.type === 'asi11' ? `<div><label>Segundo atributo</label><select data-ch="luAsiB">${opts(e.b, e.a)}</select></div>` : ''}`}
    </div>
    ${e.type === 'feat' && f ? `<div class="trait"><b>${esc(f.name)}</b> ${srcTag(f.src)}<p>${esc(f.desc)}${f.req ? `<br><i>Requisito: ${esc(f.req)}</i>` : ''}</p></div>` : ''}
    <p class="muted small">${e.type === 'feat' ? 'Talentos marcados com * têm requisito.' : 'O máximo de um atributo é 20 (o excedente é perdido).'}</p></div>`;
}
function asiValid(e) {
  if (e.type === 'asi2') return !!e.a;
  if (e.type === 'asi11') return !!(e.a && e.b && e.a !== e.b);
  const f = FEAT_ID.get(e.feat);
  return !!f && (!f.asi || f.asi.from.length === 1 || !!e.featAbil);
}

function openLevelUp() {
  const c = cur();
  if (c.level >= 20) return;
  const r = c.lvlRoll && c.lvlRoll.L === c.level + 1 ? c.lvlRoll.v : null;   // já rolou para este nível: vale o que saiu
  lvlUp = { hpMode: r != null ? 'roll' : 'avg', rolled: r, subclass: c.subclass, asi: { type: 'asi2', a: '', b: '', feat: '', featAbil: '' } };
  renderLevelUp();
}

function renderLevelUp() {
  const c = cur(), k = getClass(c);
  if (lvlUp.edit) {
    const d = calc(Object.assign({}, c, { asi: Object.assign({}, c.asi, { [lvlUp.edit]: undefined }) }));
    openModal(`<h2>Aumento do ${ordinal(lvlUp.edit)} nível</h2>${asiSection(lvlUp.asi, d.scores, 'Incremento no Valor de Habilidade')}
      <div class="foot"><button class="ghost" data-act="closeModal">Cancelar</button><button class="primary" data-act="luConfirm" ${asiValid(lvlUp.asi) ? '' : 'disabled'}>Salvar</button></div>`);
    return;
  }
  const L = c.level + 1;
  const before = calc(c);
  const gainDie = lvlUp.hpMode === 'avg' ? avgHit(k) : lvlUp.rolled;
  const isAsi = asiLevels(k).includes(L);
  const needSub = L === k.subclassLevel && subclassList(k).length > 0;
  const c2 = Object.assign({}, c, { level: L, subclass: lvlUp.subclass, hpGains: [...c.hpGains.slice(0, L - 2), gainDie ?? avgHit(k)],
    asi: Object.assign({}, c.asi, isAsi && asiValid(lvlUp.asi) ? { [L]: lvlUp.asi } : {}) });
  const after = calc(c2);
  const feats = featuresAt(c2, L).filter(f => !f.asi);
  const ch = [];
  if (after.pb !== before.pb) ch.push(`Bônus de proficiência: ${sgn(before.pb)} → <span class="diff">${sgn(after.pb)}</span>`);
  after.extras.forEach(x => { const a = x.at(L - 1), b = x.at(L); if (String(a) !== String(b)) ch.push(`${esc(x.label)}: ${esc(a)} → <span class="diff">${esc(b)}</span>`); });
  after.resources.forEach(r => { const o = before.resources.find(x => x.n === r.n); if (!o) ch.push(`Novo recurso: <b>${esc(r.n)}</b> (${r.max >= 99 ? 'ilimitado' : r.max} por descanso ${r.rest})`); });
  after.groups.forEach(g => { const o = before.groups.find(x => x.id === g.id); const was = o ? o.count : 0; if (g.count > was) ch.push(`${esc(g.name)}: ${was} → <span class="diff">${g.count}</span> — escolha na aba Classe`); });
  if (after.expLimit > before.expLimit) ch.push(`Especialização: escolha mais ${after.expLimit - before.expLimit} perícia(s) na aba Perícias`);
  after.skillGroups.forEach(g => { const o = before.skillGroups.find(x => x.key === g.key); if (g.n > (o ? o.n : 0)) ch.push(`Novas perícias (${esc(g.label)}): escolha na aba Perícias`); });
  after.racialSpells.filter(x => !before.racialSpells.some(y => y.spell === x.spell)).forEach(x => ch.push(`Magia racial: <b data-spell="${esc(x.spell.n)}">${esc(x.spell.n)}</b>`));
  if (after.rp.dragonChoice && [6, 11, 16].includes(L)) ch.push('Sua Arma de Sopro causa +1d6 de dano.');
  if (after.speed !== before.speed) ch.push(`Deslocamento: ${fmtM(before.speed)} → <span class="diff">${fmtM(after.speed)}</span>`);

  const sb = before.spell, sa = after.spell, sch = [];
  if (sa) {
    if (!sb) sch.push('<b>Você passa a conjurar magias!</b>');
    if (sa.pact) {
      if (!sb || sa.pact.n !== sb.pact.n) sch.push(`Espaços de pacto: ${sb ? sb.pact.n : 0} → <span class="diff">${sa.pact.n}</span>`);
      if (!sb || sa.pact.lvl !== sb.pact.lvl) sch.push(`Nível dos espaços: ${sb ? ordinal(sb.pact.lvl) : '—'} → <span class="diff">${ordinal(sa.pact.lvl)}</span>`);
      sa.arcanum.filter(x => !sb || !sb.arcanum.includes(x)).forEach(x => sch.push(`Arcana Mística: escolha uma magia de <b>${ordinal(x)} nível</b>`));
    } else for (let i = 0; i < 9; i++) { const a = (sb && sb.slots[i]) || 0, b = sa.slots[i] || 0; if (a !== b) sch.push(`Espaços de ${ordinal(i + 1)} nível: ${a} → <span class="diff">${b}</span>`); }
    if (sa.maxLevel > ((sb && sb.maxLevel) || 0)) sch.push(`<b>Novo nível de magia liberado: ${ordinal(sa.maxLevel)}</b>`);
    if (sa.cantrips !== ((sb && sb.cantrips) || 0)) sch.push(`Truques conhecidos: ${(sb && sb.cantrips) || 0} → <span class="diff">${sa.cantrips}</span>`);
    if (sa.limit !== ((sb && sb.limit) || 0)) sch.push(`${sa.limitLabel}: ${(sb && sb.limit) || 0} → <span class="diff">${sa.limit}</span>`);
    sa.always.filter(s => !sb || !sb.alwaysNames.has(s.n)).forEach(s => sch.push(`Sempre preparada: <b data-spell="${esc(s.n)}">${esc(s.n)}</b>`));
  }
  const con = before.md.con;
  const hpGain = gainDie != null ? after.hp - before.hp : null;
  const ok = gainDie != null && (!isAsi || asiValid(lvlUp.asi)) && (!needSub || lvlUp.subclass);
  if (lvlUp.preview) {   // mestre: só o resumo do que muda; as escolhas ficam com o jogador
    const m = Cloud.meta[c.id] || {}, who = esc(profName(m.owner)), granted = (m.max_level || 1) > c.level;
    const choices = [needSub ? `${esc(k.subclassType)} (${subclassList(k).map(x => esc(x.name)).join(', ')})` : '', isAsi ? 'Aumento de atributo: +2 em um, +1 em dois ou um talento' : '', 'Pontos de vida: média ou rolar 1d' + k.hd,
      ...ch.filter(x => /escolha/i.test(x)).map(x => x.replace(/ — escolha.*$/, '')), ...sch.filter(x => /escolha/i.test(x))].filter(Boolean);
    openModal(`
      <h2>${icon(k.icon || k.id)} ${esc(k.name)} — nível ${L}</h2>
      <p class="muted">Resumo do que muda para <b>${esc(c.name)}</b> no nível ${L}. Ao liberar, <b>${who}</b> sobe o personagem e faz as escolhas.</p>
      <div class="section"><h4>${icon('hp')} Pontos de vida</h4><p>Pela média: <span class="diff">+${hpGain} PV</span> · PV máximo ${before.hp} → <span class="diff">${after.hp}</span></p></div>
      <div class="section"><h4>${icon('list')} Novas características</h4>
        ${feats.length ? feats.map(f => `<div class="trait"><b>${esc(f.name)}</b>${f.sub ? `<span class="tag sub">${esc(f.sub)}</span>` : ''}<p>${esc(f.desc)}</p></div>`).join('') : `<p class="muted">${needSub ? 'As características vêm da subclasse que o jogador escolher.' : 'Nenhuma característica nova neste nível.'}</p>`}</div>
      ${ch.length ? `<div class="section"><h4>${icon('info')} Outras mudanças</h4><ul>${ch.map(x => `<li>${x.replace(/ — escolha.*$/, '')}</li>`).join('')}</ul></div>` : ''}
      ${sch.length ? `<div class="section"><h4>${icon('spells')} Magias</h4><ul>${sch.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      <div class="section"><h4>${icon('person')} ${who} vai escolher</h4><ul>${choices.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="foot"><button class="ghost" data-act="closeModal">Fechar</button>
        ${granted ? `<span class="tag ok">Nível ${m.max_level} já liberado: aguardando ${who}</span>` : `<button class="primary" data-act="grantLevel">${icon('up')} Liberar nível ${L} para ${who}</button>`}</div>`, true);
    return;
  }

  openModal(`
    <h2>${icon(k.icon || k.id)} ${esc(k.name)} — nível ${L}</h2>
    <p class="muted">${esc(c.name)} vai do nível ${L - 1} para o ${L}. Veja o que acontece:</p>

    <div class="section"><h4>${icon('hp')} Pontos de vida</h4>
      <div class="seg wide">
        <button data-act="luHp" data-m="avg" class="${lvlUp.hpMode === 'avg' ? 'on' : ''}">Usar a média (${avgHit(k)})</button>
        <button data-act="luHp" data-m="roll" class="${lvlUp.hpMode === 'roll' ? 'on' : ''}">${icon('d' + (k.hd === 6 ? 6 : k.hd))} ${lvlUp.rolled != null ? `Rolou 1d${k.hd}: <b>${lvlUp.rolled}</b>` : `Rolar 1d${k.hd}`}</button>
      </div>
      <p class="muted small">${lvlUp.rolled != null ? 'O dado já foi rolado e não dá para rolar de novo. Você pode ficar com o resultado ou usar a média.' : 'A média está sempre disponível. O dado só pode ser rolado uma vez por nível.'}</p>
      ${hpGain != null ? `<p>Ganho: <span class="diff">+${hpGain} PV</span> (dado ${gainDie} ${sgn(con)} CON${before.perLvl ? ' +' + before.perLvl + ' bônus' : ''}) · PV máximo: ${before.hp} → <span class="diff">${after.hp}</span></p>` : '<p class="warn">Clique em “Rolar” para rolar o dado.</p>'}
    </div>

    ${needSub ? `<div class="section"><h4>${icon('crown')} Escolha: ${esc(k.subclassType)}</h4>
      <div class="grid-pick sub-pick">${subclassList(k).map(s => `<button class="pick ${lvlUp.subclass === s.id ? 'active' : ''}" data-act="luSub" data-id="${s.id}"${tip(subclassTip(s))}><span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></span>${srcTag(s.src)}</button>`).join('')}</div></div>` : ''}

    <div class="section"><h4>${icon('list')} Novas características</h4>
      ${feats.length ? feats.map(f => `<div class="trait"><b>${esc(f.name)}</b>${f.sub ? `<span class="tag sub">${esc(f.sub)}</span>` : ''}<p>${esc(f.desc)}</p></div>`).join('') : `<p class="muted">${needSub && !lvlUp.subclass ? 'Escolha a subclasse acima para ver o que ela concede.' : 'Nenhuma característica nova neste nível.'}</p>`}
    </div>

    ${isAsi ? asiSection(lvlUp.asi, before.scores, 'Incremento no Valor de Habilidade ou Talento') : ''}
    ${ch.length ? `<div class="section"><h4>${icon('info')} Outras mudanças</h4><ul>${ch.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
    ${sch.length ? `<div class="section"><h4>${icon('spells')} Magias</h4><ul>${sch.map(x => `<li>${x}</li>`).join('')}</ul><p class="muted small">Depois de confirmar, escolha as novas magias na aba Magias.</p></div>` : ''}

    <div class="foot"><button class="ghost" data-act="closeModal">Cancelar</button>
      <button class="primary" data-act="luConfirm" ${ok ? '' : 'disabled'}>Confirmar nível ${L}</button></div>`, true);
}

Object.assign(ACT, {
  levelup() { openLevelUp(); return false; },
  editAsi(el, c) {
    const lv = +el.dataset.lv;
    lvlUp = { edit: lv, asi: Object.assign({ type: 'asi2', a: '', b: '', feat: '', featAbil: '' }, c.asi[lv] || {}) };
    renderLevelUp(); return false;
  },
  closeModal() { closeModal(); return false; },
  luHp(el) {
    const c = cur(), k = getClass(c), L = c.level + 1;
    if (el.dataset.m === 'avg') { lvlUp.hpMode = 'avg'; renderLevelUp(); return false; }   // a média vale sempre, mesmo depois de rolar
    if (lvlUp.rolled != null) { lvlUp.hpMode = 'roll'; renderLevelUp(); return false; }   // já rolou: volta ao resultado, sem rolar de novo
    const e = doRoll({ expr: '1d' + k.hd, label: `Pontos de vida — nível ${L}`, who: c.name || '', adv: null });
    if (!e) return false;
    lvlUp.hpMode = 'roll'; lvlUp.rolled = e.total;
    c.lvlRoll = { L, v: e.total };   // guardado na ficha: fechar e abrir a janela não deixa rolar de novo
    save();
    if (typeof cloudLogRoll === 'function') cloudLogRoll(e, { cid: c.id });
    renderLevelUp(); return false;
  },
  luSub(el) { lvlUp.subclass = el.dataset.id; renderLevelUp(); return false; },
  luFeatPick(el) { lvlUp.asi.feat = lvlUp.asi.feat === el.dataset.id ? '' : el.dataset.id; lvlUp.asi.featAbil = ''; renderLevelUp(); return false; },
  luAsiType(el) { Object.assign(lvlUp.asi, { type: el.dataset.t, a: '', b: '', feat: '', featAbil: '' }); renderLevelUp(); return false; },
  luConfirm(el, c) {
    if (lvlUp.edit) { c.asi[lvlUp.edit] = Object.assign({}, lvlUp.asi); closeModal(); return; }
    const k = getClass(c), L = c.level + 1;
    const g = lvlUp.hpMode === 'avg' ? avgHit(k) : lvlUp.rolled;
    const oldMax = calc(c).hp;
    c.hpGains = c.hpGains.slice(0, L - 2);
    while (c.hpGains.length < L - 2) c.hpGains.push(avgHit(k));
    c.hpGains.push(g);
    if (asiLevels(k).includes(L)) c.asi[L] = Object.assign({}, lvlUp.asi);
    if (L === k.subclassLevel && lvlUp.subclass) c.subclass = lvlUp.subclass;
    c.level = L;
    c.play.hp = Math.max(0, (c.play.hp ?? oldMax) + (calc(c).hp - oldMax));
    c.play.max = calc(c).hp;
    closeModal();
    toast(`${c.name} alcançou o nível ${L}!`);
  }
});
Object.assign(CH, {
  luAsiA(el) { lvlUp.asi.a = el.value; renderLevelUp(); return false; },
  luAsiB(el) { lvlUp.asi.b = el.value; renderLevelUp(); return false; },
  luFeat(el) { lvlUp.asi.feat = el.value; lvlUp.asi.featAbil = ''; renderLevelUp(); return false; },
  luFeatAbil(el) { lvlUp.asi.featAbil = el.value; renderLevelUp(); return false; }
});
