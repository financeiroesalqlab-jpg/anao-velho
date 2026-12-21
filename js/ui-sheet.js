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
  if (sp) { sp.always.forEach(s => add(s, 'sempre')); c.spells.forEach(n => { const s = SPELL_N.get(n); if (s && s.l <= sp.maxLevel) add(s); }); }
  Object.entries(c.arcanum || {}).forEach(([lv, n]) => { if (n && sp && sp.arcanum.includes(+lv)) add(SPELL_N.get(n), 'arcana'); });
  (c.extraSpells || []).forEach(n => add(SPELL_N.get(n), 'extra'));
  rows.sort((a, b) => a.s.l - b.s.l || a.s.n.localeCompare(b.s.n, 'pt'));
  return { rows, atk: sp ? sp.atk : d.pb + d.md.car, dc: sp ? sp.dc : 8 + d.pb + d.md.car, cm: sp ? sp.mod : d.md.car };
}
function playSpellList(c, d) {
  const { rows, atk, dc, cm } = readySpells(c, d);
  if (!rows.length) return '';
  return `<div class="card"><h2>${icon('spells')} Magias prontas <small class="muted">CD ${dc} · ataque ${sgn(atk)}</small></h2>
    <table class="atk-table"><tr><th>Magia</th><th class="c">Nível</th><th class="c">Rolar</th><th>Resumo</th><th></th></tr>
    ${rows.map(({ s, tag }) => { const dmg = spellDamage(s, d.L, cm); return `<tr>
      <td data-spell="${esc(s.n)}"><b>${esc(s.n)}</b> ${spellBadges(s)}${tag ? `<span class="tag">${tag}</span>` : ''}</td>
      <td class="c">${s.l === 0 ? 'truque' : s.l + 'º'}</td>
      <td class="c nowrap">${s.atk ? `<button class="rollbtn"${rollAttr(d20(atk), 'Ataque — ' + s.n, { who: c.name, dmg: dmg || '', dt: s.dt || '', kind: 'atk' })}>${icon('d20')} ${sgn(atk)}</button>` : ''}
        ${dmg ? `<button class="rollbtn ${s.dt === 'cura' ? 'heal' : 'dmg'}"${rollAttr(dmg, (s.dt === 'cura' ? 'Cura — ' : 'Dano — ') + s.n, { who: c.name, dt: s.dt || '', kind: 'dmg' })}>${esc(dmg)}</button>` : ''}
        ${s.save ? `<span class="tag"${tipText('Resistência', `O alvo faz resistência de ${ABIL_NAME[s.save]} contra CD ${dc}.`)}>${ABIL_SHORT[s.save]} ${dc}</span>` : ''}</td>
      <td class="small muted">${esc(s.t)} · ${esc(s.r)}<span class="sp-sum">${esc(firstSentence(s.desc, 150))}</span></td>
      <td class="r">${s.l > 0 ? `<button class="mini" data-act="cast" data-n="${esc(s.n)}"${tipText('Conjurar', 'Gasta um espaço de magia do menor nível disponível.')}>Conjurar</button>` : ''}</td></tr>`; }).join('')}
    </table></div>`;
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

  <div class="card"><h2>${icon('clash')} Ataques</h2>${attacksTable(c, d)}</div>

  ${sp && (sp.slots.length || sp.pact) || d.resources.length ? `<div class="card"><h2>${icon('mshield')} Espaços de magia e recursos <small class="muted">clique num marcador para gastar ou recuperar</small></h2>
    <div class="res-grid">
    ${sp && sp.pact ? `<div class="res"${tipText('Magia de Pacto', 'Espaços de magia de bruxo. Recuperam em descanso curto ou longo. Clique num marcador para gastar ou recuperar.')}><b>Magia de Pacto (${ordinal(sp.pact.lvl)})</b><span class="pips">${pips(sp.pact.n, Math.min(sp.pact.n, p.pact || 0), 'pact')}</span><small>descanso curto</small></div>` : ''}
    ${sp ? sp.slots.map((n, i) => `<div class="res"${tipText(`Espaços de ${ordinal(i + 1)} nível`, 'Gasto ao conjurar uma magia deste nível (ou uma de nível menor ampliada). Recuperam em descanso longo. Clique num marcador para gastar ou recuperar.')}><b>${ordinal(i + 1)} nível</b><span class="pips">${pips(n, Math.min(n, p.slots[i + 1] || 0), 'slot', `data-l="${i + 1}"`)}</span></div>`).join('') : ''}
    ${d.resources.map(r => { const used = Math.min(r.max, p.res[r.n] || 0); return `<div class="res"${tipText(r.n, featureDesc(c, d, r.n) || 'Recurso de classe. Clique num marcador para gastar ou recuperar.', `${r.max >= 99 ? 'usos ilimitados' : 'máximo ' + r.max} · recupera em descanso ${r.rest}`)}><b>${esc(r.n)}</b>${r.max <= 8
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
  spellPick(el, c) { const arr = el.dataset.kind === 'cantrip' ? c.cantrips : c.spells; toggleIn(arr, el.dataset.n, !arr.includes(el.dataset.n)); S.ui.spellPeek = ''; },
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
  cast(el, c) {
    const s = SPELL_N.get(el.dataset.n), d = calc(c), sp = d.spell, p = c.play;
    if (!s) return false;
    if (sp && sp.pact && s.l <= sp.pact.lvl && (p.pact || 0) < sp.pact.n) { p.pact = (p.pact || 0) + 1; toast(`${s.n}: gastou 1 espaço de pacto (${ordinal(sp.pact.lvl)} nível).`); }
    else {
      let lvl = 0;
      if (sp) for (let l = s.l; l <= sp.slots.length; l++) if ((p.slots[l] || 0) < sp.slots[l - 1]) { lvl = l; break; }
      if (!lvl) { toast('Sem espaços de magia disponíveis para esta magia.'); return false; }
      p.slots[lvl] = (p.slots[lvl] || 0) + 1;
      toast(`${s.n}: gastou 1 espaço de ${ordinal(lvl)} nível.`);
    }
    if (s.conc) { p.concDC = 0; p.conc = s.n; if (!p.cond.includes('Concentrando')) p.cond.push('Concentrando'); }
  },
  concClear(el, c) { c.play.concDC = 0; },
  delExtraSpell(el, c) { c.extraSpells = (c.extraSpells || []).filter(n => n !== el.dataset.n); },
  print() { S.ui.view = 'char'; S.ui.tab = 'ficha'; render(); setTimeout(() => window.print(), 80); return false; }
});
const toggleIn = (arr, v, on) => { const i = arr.indexOf(v); if (on && i < 0) arr.push(v); if (!on && i >= 0) arr.splice(i, 1); };
Object.assign(CH, {
  cantrip(el, c) { toggleIn(c.cantrips, el.dataset.n, el.checked); },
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
