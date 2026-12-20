// Mesa de jogo: marcadores de personagem, alvo (grupo / em cena), pedidos de teste,
// rolagens da campanha, diário e mapas com locais e marcadores.
'use strict';

// ---------------------------------------------------------------- marcadores (nome + imagem)
const MON_COLOR = '#8f2a2a';
function tokOf(c) {
  const k = getClass(c);
  return { id: c.id, name: c.name || 'Sem nome', portrait: c.portrait || '', color: k.color || '#d9a441', icon: k.icon || k.id, npc: !!c.npc };
}
const tokMon = n => ({ id: 'n:' + n.id, name: n.name, portrait: '', color: MON_COLOR, icon: 'skull', mon: true });
const shortName = n => { const w = String(n || '').trim().split(/\s+/).filter(Boolean), last = w[w.length - 1] || ''; const f = w.find(x => x.length > 3 && !/^(sir|lady|lorde?|dona?|frei)$/i.test(x)) || w[0] || ''; return f + (/^\d+$/.test(last) && f !== last ? ' ' + last : ''); };
function tokHtml(t, o = {}) {
  const kind = t.mon ? ' mon' : t.npc ? ' npc' : '';
  return `<span class="tok${o.cls ? ' ' + o.cls : ''}${kind}" style="--cls:${esc(t.color || '#d9a441')};${o.style || ''}"${o.attr || ''}>` +
    `<span class="tok-pic">${t.portrait ? `<img src="${esc(t.portrait)}" alt="" draggable="false">` : icon(t.icon || 'person')}</span>` +
    `${o.noName ? '' : `<b class="tok-name">${esc(o.short ? shortName(t.name) : t.name)}</b>`}${o.extra || ''}</span>`;
}
const sameTok = (x, y) => stableJSON(x) === stableJSON(y);

// ---------------------------------------------------------------- alvo das ações do mestre
const TARGETS = [['grupo', 'Grupo'], ['cena', 'Em cena'], ['ambos', 'Grupo + cena']];
const sceneChars = a => ((a.scene && a.scene.items) || []).map(x => S.chars.find(c => c.id === x.id)).filter(Boolean);
function targetChars(a) {
  const m = S.ui.advTarget || 'grupo', g = advMembers(a), sc = sceneChars(a);
  if (m === 'cena') return sc;
  if (m === 'ambos') return g.concat(sc.filter(c => !g.includes(c)));
  return g;
}
const targetName = () => (TARGETS.find(t => t[0] === (S.ui.advTarget || 'grupo')) || TARGETS[0])[1];

// estado de saúde mostrado aos jogadores (sem números)
const HP_STATE = { ok: ['Ileso', 'ok'], hurt: ['Ferido', 'sub'], bad: ['Muito ferido', 'warn'], down: ['Caído', 'bad'] };
const hpState = (hp, max) => (hp <= 0 ? 'down' : !max || hp >= max ? 'ok' : hp > max / 2 ? 'hurt' : 'bad');

// mantém nome, retrato e estado de cada combatente guardados na ordem (os jogadores não têm as fichas de NPC)
function syncCombat(a) {
  if (!isAdmin() || !a.combat) return;
  let changed = false;
  a.combat.order = a.combat.order.filter(o => {
    let t, st;
    if (o.kind === 'c') { const c = S.chars.find(x => x.id === o.id); if (!c) { changed = true; return false; } const d = calc(c); playState(c, d); t = tokOf(c); st = hpState(c.play.hp, d.hp); }
    else { const n = a.npcs.find(x => x.id === o.id); if (!n) { changed = true; return false; } t = tokMon(n); st = hpState(n.hp, n.hpMax); }
    if (!o.t || !sameTok(o.t, t) || o.st !== st) { o.t = t; o.st = st; changed = true; }
    return true;
  });
  if (a.combat.turn >= a.combat.order.length) { a.combat.turn = 0; changed = true; }
  if (changed) save();
}
function rollInitFor(c) {
  const d = calc(c), e = doRoll({ expr: d20(d.init), label: 'Iniciativa', who: c.name, silent: true, adv: null });
  return { kind: 'c', id: c.id, init: e.total, tie: d.init, t: tokOf(c) };
}
const sortOrder = o => o.sort((x, y) => y.init - x.init || y.tie - x.tie);

// ---------------------------------------------------------------- pedidos de teste (só no site)
const reqTests = () => ADV_TESTS();
function reqMine(a) {   // personagens do jogador que ainda devem rolar o pedido
  if (!CLOUD || !a || !a.req) return [];
  return a.req.targets.map(t => S.chars.find(c => c.id === t.id)).filter(c => c && ownChar(c) && !reqRoll(a, c.id));
}
const reqRoll = (a, cid) => (typeof Cloud !== 'undefined' ? Cloud.rolls.find(r => r.req === a.req.id && r.char_id === cid) : null);
function reqButtons(a) {
  return reqMine(a).map(c => {
    const t = memberTest(calc(c), a.req.test);
    return `<button class="primary req-roll"${rollAttr(d20(t.mod), t.label + ' (pedido do mestre)', { who: c.name, req: a.req.id, cid: c.id, camp: a.id })}>${tokHtml(tokOf(c), { noName: true, cls: 'xs' })} ${icon('d20')} Rolar ${esc(t.label)} ${sgn(t.mod)}<small>${esc(c.name)}</small></button>`;
  }).join('');
}
function reqBanner(a) {
  if (!CLOUD || isAdmin() || !a.req || !reqMine(a).length) return '';
  return `<div class="card req-banner"><h2>${icon('target')} O mestre pede um teste</h2>
    <p><b>${esc(a.req.label)}</b>${a.req.dc ? ` · CD ${a.req.dc}` : ''}</p><div class="btn-row">${reqButtons(a)}</div></div>`;
}
function reqModal(a) {
  openModal(`<h2>${icon('target')} O mestre pede um teste</h2>
    <p class="req-big"><b>${esc(a.req.label)}</b>${a.req.dc ? ` · CD ${a.req.dc}` : ''}</p>
    <div class="req-modal-btns">${reqButtons(a)}</div>
    <div class="foot"><button class="ghost" data-act="closeModal">Depois</button></div>`);
}
// faixa no topo da ficha do jogador: pedidos de teste e "é a sua vez"
function playBanner(c) {
  if (!CLOUD || isAdmin() || !ownChar(c)) return '';
  let html = '';
  for (const a of S.advs) {
    if (reqMine(a).length) html += `<div class="play-banner req">${icon('target')}<span><b>O mestre pede: ${esc(a.req.label)}</b>${a.req.dc ? ` · CD ${a.req.dc}` : ''}</span><span class="btn-row">${reqButtons(a)}</span></div>`;
    const cb = a.combat, o = cb && cb.active && cb.order[cb.turn];
    if (o && o.kind === 'c' && S.chars.some(x => x.id === o.id && ownChar(x))) html += `<div class="play-banner turn">${icon('clash')}<span><b>É a vez de ${esc(o.t ? o.t.name : 'seu personagem')}!</b> Rodada ${cb.round} em ${esc(a.name)}.</span><button class="mini" data-act="selAdv" data-id="${a.id}">Ver iniciativa</button></div>`;
  }
  return html;
}
function reqCard(a) {
  if (!CLOUD || !isAdmin()) return '';
  if (a.req) {
    const rows = a.req.targets.map(t => {
      const r = reqRoll(a, t.id), ok = r && a.req.dc ? r.total >= a.req.dc : null;
      return tokHtml(t, { cls: 'res', extra: r ? `<em class="res-v ${ok === true ? 'ok' : ok === false ? 'bad' : ''}">${r.total}${ok === true ? ' ✓' : ok === false ? ' ✗' : ''}</em>` : '<em class="res-v wait">…</em>' });
    }).join('');
    const done = a.req.targets.filter(t => reqRoll(a, t.id)).length;
    return `<div class="card req-card"><h2>${icon('target')} Pedido de teste <span class="tag">${done}/${a.req.targets.length}</span></h2>
      <p><b>${esc(a.req.label)}</b>${a.req.dc ? ` · CD ${a.req.dc}${a.req.showDc ? '' : ' <small class="muted">(escondida dos jogadores)</small>'}` : ''}</p>
      <div class="tok-row">${rows}</div>
      <p class="btn-row"><button class="ghost" data-act="advReqEnd">${icon('cancel')} Encerrar pedido</button></p></div>`;
  }
  const cands = targetChars(a).filter(c => !c.npc && Cloud.meta[c.id] && Cloud.meta[c.id].owner !== Cloud.user.id);
  const test = S.ui.advTest || 'sk:percepcao';
  return `<div class="card req-card"><h2>${icon('target')} Pedir teste aos jogadores</h2>
    <form data-form="advReq" class="req-form">
      <div class="row"><div><label>Teste</label><select name="test">${reqTests().map(([v, n]) => `<option value="${v}" ${v === test ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="dc-in"><label>CD</label><input name="dc" type="number" min="0" max="40" placeholder="—"></div></div>
      <label class="inline"><input type="checkbox" name="showDc"> Mostrar a CD aos jogadores</label>
      ${cands.length ? `<div class="tok-pick">${cands.map(c => `<label class="tok-check"><input type="checkbox" name="who" value="${c.id}" checked>${tokHtml(tokOf(c))}</label>`).join('')}</div>
        <p class="btn-row"><button class="primary">${icon('target')} Pedir teste</button></p>`
        : `<p class="muted small">Nenhum personagem de jogador em "${esc(targetName())}". Os pedidos vão para fichas de jogadores (as fichas do mestre você rola aqui mesmo).</p>`}
    </form></div>`;
}

// ---------------------------------------------------------------- rolagens da campanha
const fmtWhen = iso => { const d = new Date(iso), now = new Date(); const t = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === now.toDateString() ? t : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + t; };
function rollsCard(a) {
  if (!CLOUD) {
    return `<div class="card"><h2>${icon('dice')} Rolagens</h2><p class="muted small">No site, as rolagens de todos os jogadores da campanha aparecem aqui em tempo real. Neste aplicativo fica só o histórico desta sessão:</p>
      <div class="roll-log">${LOG.map(e => rollEntryHtml(e)).join('') || '<p class="muted small">Nenhuma rolagem ainda.</p>'}</div></div>`;
  }
  const adm = isAdmin(), rows = Cloud.rolls.filter(r => r.campaign_id === a.id);
  const line = r => {
    const c = S.chars.find(x => x.id === r.char_id), t = c ? tokOf(c) : { name: r.who || profName(r.user_id), icon: (Cloud.profiles[r.user_id] || {}).is_admin ? 'crown' : 'person', color: '#8a7a5a' };
    const cls = r.nat === 20 && /^1?d20/.test(r.expr) ? 'crit' : r.nat === 1 && /^1?d20/.test(r.expr) ? 'fumble' : '';
    return `<div class="rl ${cls}">${tokHtml(t, { noName: true, cls: 'sm' })}<span class="rl-txt"><b>${esc(r.label)}</b><small>${esc(r.who || t.name)} · ${esc(profName(r.user_id))}${r.req ? ' · pedido do mestre' : ''}${r.secret ? ` · ${icon('lock')} secreta` : ''}</small><small class="muted">${esc(r.expr)} → ${esc(r.detail)}</small></span><span class="rl-tot">${r.total}</span><time>${fmtWhen(r.created_at)}</time></div>`;
  };
  return `<div class="card rolls-card"><h2>${icon('dice')} Rolagens da campanha <small class="muted">tempo real</small></h2>
    ${Cloud.rollsOk ? `<p class="btn-row">${rollToggle()}${adm && rows.length ? `<button class="ghost mini danger" data-act="rollsClear">Limpar histórico</button>` : ''}</p>
      <div class="roll-log">${rows.map(line).join('') || '<p class="muted small">Nenhuma rolagem ainda. Toda rolagem feita numa ficha desta campanha aparece aqui.</p>'}</div>`
      : '<p class="warn">As rolagens da campanha ainda não foram ativadas no banco (rode a parte v2.7 do supabase/schema.sql).</p>'}</div>`;
}
function rollToggle() {
  if (!CLOUD || !Cloud.started) return '';
  return isAdmin()
    ? `<button class="chip${S.ui.openRolls ? ' on' : ''}" data-act="rollSecret"${tipText('Rolagens do mestre', 'Desligado: suas rolagens ficam escondidas dos jogadores (atrás do escudo). Ligado: eles veem.')}>${icon(S.ui.openRolls ? 'eye' : 'lock')} ${S.ui.openRolls ? 'Jogadores veem minhas rolagens' : 'Minhas rolagens: secretas'}</button>`
    : `<button class="chip${S.ui.secretRoll ? ' on' : ''}" data-act="rollSecret"${tipText('Rolagem secreta', 'Ligado: só você e o mestre veem suas próximas rolagens.')}>${icon(S.ui.secretRoll ? 'lock' : 'eye')} ${S.ui.secretRoll ? 'Rolagem secreta (só o mestre vê)' : 'Rolagens visíveis ao grupo'}</button>`;
}

// ---------------------------------------------------------------- diário da campanha
function journalCard(a) {
  const adm = isAdmin(), all = (a.journal || []).slice().sort((x, y) => y.at - x.at), list = adm ? all : all.filter(j => j.shared);
  if (!adm && !list.length) return '';
  const parts = a.parts || [], pName = id => (parts.find(p => p.id === id) || {}).name || '';
  const partSel = (j) => `<select data-ch="jPart" data-jid="${j.id}"><option value="">Geral</option>${parts.map(p => `<option value="${p.id}" ${p.id === j.part ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
  const entry = j => adm
    ? `<div class="jentry${j.shared ? ' shared' : ''}"><div class="j-head"><input data-jtext="title" data-jid="${j.id}" value="${esc(j.title)}" placeholder="Título">${partSel(j)}
        <button class="mini eye${j.shared ? ' on' : ''}" data-act="jShare" data-jid="${j.id}"${tipText(j.shared ? 'Visível aos jogadores' : 'Só você vê', j.shared ? 'Clique para esconder dos jogadores.' : 'Clique para mostrar esta entrada aos jogadores da campanha.')}>${icon(j.shared ? 'eye' : 'lock')}<span>${j.shared ? 'Jogadores veem' : 'Só você'}</span></button>
        <button class="mini danger" data-act="jDel" data-jid="${j.id}" aria-label="Excluir entrada">✕</button></div>
        <textarea data-jtext="text" data-jid="${j.id}" placeholder="O que aconteceu, pistas, resumo da sessão…">${esc(j.text)}</textarea><small class="muted">${new Date(j.at).toLocaleDateString('pt-BR')}</small></div>`
    : `<article class="jentry ro"><h4>${esc(j.title || 'Sem título')}${j.part && pName(j.part) ? ` <span class="tag">${esc(pName(j.part))}</span>` : ''}</h4><p>${esc(j.text)}</p><small class="muted">${new Date(j.at).toLocaleDateString('pt-BR')}</small></article>`;
  return `<div class="card journal-card"><h2>${icon('notes')} Diário da campanha</h2>
    ${adm ? `<p class="muted small">Resumo das sessões, pistas e textos para ler em voz alta. Cada entrada começa <b>só sua</b>; toque no cadeado para mostrar aos jogadores.</p>
      <form class="expr j-form" data-form="jNew"><input name="title" placeholder="Ex.: Sessão 3 — A morte de Kolyan" autocomplete="off"><select name="part"><option value="">Geral</option>${parts.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><button>Nova entrada</button></form>` : ''}
    ${list.map(entry).join('') || '<p class="muted small">Nenhuma entrada ainda.</p>'}</div>`;
}

// ---------------------------------------------------------------- mapas
const MAP_URLS = {};
function mapSrc(m) {
  if (m.img) return m.img;
  if (!m.doc || !CLOUD) return '';
  const c = MAP_URLS[m.doc];
  if (c && c.url && c.exp > Date.now()) return c.url;
  if (!c || (!c.loading && c.exp < Date.now())) {
    const d = Cloud.docs.find(x => x.id === m.doc);
    if (!d) return '';
    MAP_URLS[m.doc] = { loading: true, exp: Date.now() + 60e3 };
    docUrl(d).then(u => { MAP_URLS[m.doc] = { url: u || '', exp: Date.now() + (u ? 50 : 1) * 60e3 }; if (u) softRender(); });
  }
  return '';
}
const mapsOf = a => (a.maps = a.maps || []);
function curMap(a) {
  const list = isAdmin() ? mapsOf(a) : mapsOf(a).filter(m => m.shown);
  const sel = (S.ui.map || {})[a.id];
  return list.find(m => m.id === sel) || list[0] || null;
}
const mapTool = () => (S.ui.mapTool = S.ui.mapTool || { mode: 'move' });
function mapTokChoices(a) {
  const g = advMembers(a), sc = sceneChars(a).filter(c => !g.includes(c)), rest = S.chars.filter(c => !g.includes(c) && !sc.includes(c));
  const opt = (v, n) => `<option value="${v}" ${mapTool().tok === v ? 'selected' : ''}>${esc(n)}</option>`;
  return `${g.length ? `<optgroup label="Grupo">${g.map(c => opt(c.id, c.name)).join('')}</optgroup>` : ''}${sc.length ? `<optgroup label="Em cena">${sc.map(c => opt(c.id, c.name)).join('')}</optgroup>` : ''}
    ${a.npcs.length ? `<optgroup label="Monstros">${a.npcs.map(n => opt('n:' + n.id, n.name)).join('')}</optgroup>` : ''}${rest.length ? `<optgroup label="Outras fichas">${rest.map(c => opt(c.id, c.name)).join('')}</optgroup>` : ''}`;
}
function mapCard(a) {
  const adm = isAdmin(), maps = adm ? mapsOf(a) : mapsOf(a).filter(m => m.shown), m = curMap(a);
  const imgDocs = CLOUD && adm ? Cloud.docs.filter(d => d.campaign_id === a.id && /^image\//.test(d.mime) && !mapsOf(a).some(x => x.doc === d.id)) : [];
  const newBtns = adm ? `<button class="primary" data-act="mapNew">${icon('map')} Novo mapa (imagem)</button><input type="file" id="mapFile" data-ch="mapUpload" accept="image/png,image/jpeg,image/webp" hidden>
    ${imgDocs.length ? `<select data-ch="mapFromDoc"><option value="">…ou usar uma imagem dos documentos</option>${imgDocs.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select>` : ''}` : '';
  if (!m) {
    return `<div class="card map-card"><h2>${icon('map')} Mapa</h2>
      ${adm ? `<p class="muted small">Envie a imagem de um mapa (região, cidade, masmorra). Depois marque os locais e coloque os marcadores dos personagens. Os jogadores só olham: não conseguem mexer.</p><p class="btn-row">${newBtns}</p>`
        : '<p class="muted">O mestre ainda não mostrou nenhum mapa.</p>'}</div>`;
  }
  const z = Math.max(1, Math.min(4, S.ui.mapZoom || 1)), tool = mapTool(), src = mapSrc(m);
  const marks = (m.marks || []).filter(k => adm || k.shown), toks = m.toks || [];
  const pName = id => ((a.parts || []).find(p => p.id === id) || {}).name || '';
  const sel = maps.length > 1 ? `<select data-ch="mapSel" data-free="1">${maps.map(x => `<option value="${x.id}" ${x.id === m.id ? 'selected' : ''}>${esc(x.name)}${adm && !x.shown ? ' (oculto)' : ''}</option>`).join('')}</select>` : '';
  const toolBtn = (mode, ic, label) => `<button class="${tool.mode === mode ? 'on' : ''}" data-act="mapMode" data-mode="${mode}">${icon(ic)}<span>${label}</span></button>`;
  const hint = { move: 'Arraste locais e marcadores para mudar de lugar. Toque num deles para editar.', mark: 'Toque no mapa onde fica o novo local.', tok: 'Escolha o personagem e toque no mapa para pôr o marcador.', party: 'Toque no mapa para pôr o grupo inteiro ali.' }[tool.mode];
  return `<div class="card map-card"><h2>${icon('map')} Mapa ${adm ? `<span class="tag ${m.shown ? 'ok' : ''}">${m.shown ? 'Jogadores veem' : 'Oculto'}</span>` : ''}</h2>
    <div class="map-head">${sel}
      ${adm ? `<input class="map-name" data-mtext="name" data-mid="${m.id}" value="${esc(m.name)}" placeholder="Nome do mapa">
        <button class="mini eye${m.shown ? ' on' : ''}" data-act="mapShow"${tipText(m.shown ? 'Visível' : 'Oculto', m.shown ? 'Clique para esconder este mapa dos jogadores.' : 'Clique para mostrar este mapa aos jogadores (só os locais marcados como visíveis aparecem).')}>${icon(m.shown ? 'eye' : 'lock')}<span>${m.shown ? 'Visível' : 'Mostrar'}</span></button>
        <button class="mini danger" data-act="mapDel" aria-label="Excluir mapa">✕</button>` : `<b class="map-title">${esc(m.name)}</b>`}
      <span class="map-zoom"><button class="mini" data-act="mapZoom" data-d="-1" ${z <= 1 ? 'disabled' : ''} aria-label="Diminuir">−</button><b>${Math.round(z * 100)}%</b><button class="mini" data-act="mapZoom" data-d="1" ${z >= 4 ? 'disabled' : ''} aria-label="Aumentar">+</button>
        <button class="mini map-full-btn" data-act="mapFull"${tipText('Tela cheia', 'Mostra o mapa ocupando a tela toda. Use dois dedos para aproximar.')}>${S.ui.mapFull ? '✕ Sair' : '⛶ Tela cheia'}</button></span></div>
    ${adm ? `<div class="map-tools"><div class="seg">${toolBtn('move', 'cog', 'Mover')}${toolBtn('mark', 'map', '+ Local')}${toolBtn('tok', 'person', '+ Marcador')}${toolBtn('party', 'party', 'Grupo aqui')}</div>
      ${tool.mode === 'mark' ? `<div class="row"><input id="markName" data-free="1" placeholder="Nome do local (ex.: Vallaki)" autocomplete="off"><select id="markPart" data-free="1"><option value="">Ligar a um capítulo/local…</option>${(a.parts || []).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>` : ''}
      ${tool.mode === 'tok' ? `<select data-ch="mapTokPick">${mapTokChoices(a)}</select>` : ''}
      <p class="muted small">${hint}</p></div>` : ''}
    <div class="map-stage${adm ? ' edit mode-' + tool.mode : ''}" data-keep="map-stage">
      ${S.ui.mapFull ? `<div class="map-full-bar"><button class="mini" data-act="mapZoom" data-d="-1" ${z <= 1 ? 'disabled' : ''} aria-label="Diminuir">−</button><b>${Math.round(z * 100)}%</b><button class="mini" data-act="mapZoom" data-d="1" ${z >= 4 ? 'disabled' : ''} aria-label="Aumentar">+</button><button class="mini map-dice" data-act="drawer" data-d="dock" aria-label="Dados">${icon('d20')}<span>Dados</span></button><button class="mini" data-act="mapFull" aria-label="Sair da tela cheia">✕</button></div>` : ''}
      <div class="map-inner${z < 2 ? ' z1' : ''}" data-map="${m.id}" style="--z:${z};${MAP_AR[src] ? `--ar:${MAP_AR[src]}` : ''}">
        ${src ? `<img class="map-img" src="${esc(src)}" alt="" draggable="false">` : `<div class="map-wait">${m.doc ? 'Carregando o mapa…' : 'Imagem indisponível'}</div>`}
        ${marks.map(k => `<button class="map-mark${k.shown ? '' : ' hid'}" style="left:${k.x}%;top:${k.y}%" data-mk="${k.id}">${icon('map')}<span>${esc(k.name)}</span></button>`).join('')}
        ${toks.map((t, i) => tokHtml(t, { cls: 'map-tok' + (i % 2 ? ' up' : ''), short: true, style: `left:${t.x}%;top:${t.y}%`, attr: ` data-tk="${esc(t.id)}" title="${esc(t.name)}"` })).join('')}
      </div></div>
    ${toks.length && z < 2 ? '<p class="muted small map-zhint">Toque num marcador para ver quem é, ou aumente o zoom (+) para ver os nomes no mapa.</p>' : ''}
    ${toks.length || marks.length ? `<div class="map-legend">${marks.map(k => `<button class="chip${k.shown ? '' : ' dim'}" data-act="mapInfo" data-mk="${k.id}">${icon('map')} ${esc(k.name)}${k.part && pName(k.part) ? ` <small>${esc(pName(k.part))}</small>` : ''}</button>`).join('')}
      ${toks.map(t => `<button class="chip tok-chip" data-act="mapInfo" data-tk="${esc(t.id)}">${tokHtml(t, { noName: true, cls: 'xs' })} ${esc(t.name)}</button>`).join('')}</div>` : ''}
    ${adm ? `<p class="btn-row">${newBtns}</p>` : ''}
  </div>`;
}

let MAP_VH = { w: 0, h: 0 };   // maior altura vista nesta largura (ignora o teclado)
function mapFit() {
  if (!S) return;   // ainda carregando (ex.: tela de entrar)
  const full = !!S.ui.mapFull && S.ui.view === 'adv' && S.ui.advTab === 'mapa';
  document.body.classList.toggle('map-full', full);
  const st = $('.map-stage');
  if (!st) return;
  if (MAP_VH.w !== window.innerWidth || window.innerHeight > MAP_VH.h) MAP_VH = { w: window.innerWidth, h: window.innerHeight };
  const h = MAP_VH.h, bar = id => { const e = $(id); return e && e.offsetParent !== null ? e.offsetHeight : 0; };
  const avail = full ? h - 8 : Math.min(h * 0.75, h - bar('#topbar') - bar('#bottombar') - 24);
  st.style.setProperty('--mh', Math.max(220, Math.round(avail)) + 'px');
}
window.addEventListener('resize', () => mapFit());
// proporção de cada imagem de mapa: em 100% o mapa inteiro cabe na tela (também os compridos)
const MAP_AR = {};
document.addEventListener('load', ev => {
  const img = ev.target;
  if (!img.classList || !img.classList.contains('map-img') || !img.naturalHeight) return;
  const ar = Math.round(img.naturalWidth / img.naturalHeight * 1000) / 1000;
  MAP_AR[img.getAttribute('src')] = ar;
  const inner = img.closest('.map-inner');
  if (inner) inner.style.setProperty('--ar', ar);
}, true);
// pinça com dois dedos para dar zoom no mapa (celular)
const PINCH = { g: null };
const pinchDist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
document.addEventListener('touchstart', ev => {
  const st = ev.target.closest && ev.target.closest('.map-stage');
  if (!st || ev.touches.length !== 2) return;
  mapDrag = null;
  const inner = $('.map-inner', st), r = st.getBoundingClientRect(), t = ev.touches;
  const mid = { x: (t[0].clientX + t[1].clientX) / 2 - r.left, y: (t[0].clientY + t[1].clientY) / 2 - r.top };
  const z0 = Math.max(1, Math.min(4, S.ui.mapZoom || 1));
  PINCH.g = { st, inner, z0, z: z0, d0: pinchDist(t), mid, cx: (st.scrollLeft + mid.x) / inner.offsetWidth, cy: (st.scrollTop + mid.y) / inner.offsetHeight };
}, { capture: true, passive: true });
document.addEventListener('touchmove', ev => {
  const g = PINCH.g;
  if (!g || ev.touches.length < 2) return;
  ev.preventDefault();
  g.z = Math.max(1, Math.min(4, g.z0 * pinchDist(ev.touches) / g.d0));
  g.inner.style.setProperty('--z', g.z);
  g.inner.classList.toggle('z1', g.z < 2);
  g.st.scrollLeft = g.cx * g.inner.offsetWidth - g.mid.x;
  g.st.scrollTop = g.cy * g.inner.offsetHeight - g.mid.y;
  const lb = $('.map-zoom b', g.st.parentNode);
  if (lb) lb.textContent = Math.round(g.z * 100) + '%';
}, { capture: true, passive: false });
const pinchEnd = ev => {
  const g = PINCH.g;
  if (!g || ev.touches.length >= 2) return;
  PINCH.g = null; mapDrag = null;
  S.ui.mapZoom = Math.round(g.z * 10) / 10;
  save(); render();
};
document.addEventListener('touchend', pinchEnd, true);
document.addEventListener('touchcancel', pinchEnd, true);

// arrastar e tocar no mapa
let mapDrag = null;
const mapPct = (inner, ev) => { const r = inner.getBoundingClientRect(); return { x: Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)), y: Math.max(0, Math.min(100, (ev.clientY - r.top) / r.height * 100)) }; };
const round1 = v => Math.round(v * 10) / 10;
document.addEventListener('pointerdown', ev => {
  const inner = ev.target.closest && ev.target.closest('.map-inner');
  if (!inner || ev.button > 0 || PINCH.g || (mapDrag && ev.pointerType === 'touch')) { mapDrag = null; return; }   // segundo dedo = pinça
  const item = ev.target.closest('[data-mk],[data-tk]');
  const r = inner.getBoundingClientRect();
  let off = { x: 0, y: 0 };
  if (item) { const ax = r.left + parseFloat(item.style.left) / 100 * r.width, ay = r.top + parseFloat(item.style.top) / 100 * r.height; off = { x: ev.clientX - ax, y: ev.clientY - ay }; }
  mapDrag = { inner, item, x0: ev.clientX, y0: ev.clientY, moved: false, off, p0: mapPct(inner, ev) };
  if (item && isAdmin() && mapTool().mode === 'move') { try { item.setPointerCapture(ev.pointerId); } catch { /* ok */ } ev.preventDefault(); }
});
document.addEventListener('pointermove', ev => {
  const g = mapDrag;
  if (!g || !g.item || !isAdmin() || mapTool().mode !== 'move') return;
  if (!g.moved && Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) < 5) return;
  g.moved = true;
  const p = mapPct(g.inner, { clientX: ev.clientX - g.off.x, clientY: ev.clientY - g.off.y });
  g.item.style.left = p.x + '%'; g.item.style.top = p.y + '%';
});
document.addEventListener('pointercancel', () => { mapDrag = null; });
document.addEventListener('pointerup', ev => {
  const g = mapDrag; mapDrag = null;
  if (!g) return;
  const a = curAdv(), m = a && mapsOf(a).find(x => x.id === g.inner.dataset.map);
  if (!m) return;
  if (!g.moved && Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) > 8) return;   // rolou a tela
  const p = g.item && g.moved ? mapPct(g.inner, { clientX: ev.clientX - g.off.x, clientY: ev.clientY - g.off.y }) : g.p0;
  if (g.item && g.moved) {
    const obj = g.item.dataset.mk ? (m.marks || []).find(k => k.id === g.item.dataset.mk) : (m.toks || []).find(t => t.id === g.item.dataset.tk);
    if (obj) { obj.x = round1(p.x); obj.y = round1(p.y); save(); }
    return;
  }
  if (g.item) { mapInfo(a, m, g.item.dataset.mk, g.item.dataset.tk); return; }
  if (isAdmin() && mapPlace(a, m, p)) { save(); render(); }
});
function placeToks(m, list, p) {   // vários marcadores em volta de um ponto
  m.toks = m.toks || [];
  const per = Math.min(4, list.length), rows = Math.ceil(list.length / per), dx = 6.5, dy = 11;
  const under = p.name !== undefined ? 6 : 0;   // num local marcado, o grupo fica logo abaixo do alfinete; num toque, centrado onde tocou
  list.forEach((t, i) => {
    const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, list.length - row * per);
    const pos = { x: round1(Math.max(1, Math.min(99, p.x + (col - (inRow - 1) / 2) * dx))), y: round1(Math.max(1, Math.min(99, p.y + under + (row - (under ? 0 : (rows - 1) / 2)) * dy))) };
    const old = m.toks.find(x => x.id === t.id);
    if (old) Object.assign(old, t, pos); else m.toks.push(Object.assign({}, t, pos));
  });
}
function mapPlace(a, m, p) {
  const tool = mapTool();
  if (tool.mode === 'mark') {
    const nm = ($('#markName') || {}).value || '', part = ($('#markPart') || {}).value || '';
    const pn = part ? ((a.parts || []).find(x => x.id === part) || {}).name : '';
    m.marks = m.marks || [];
    m.marks.push({ id: uid(), name: nm.trim() || pn || `Local ${m.marks.length + 1}`, part, x: round1(p.x), y: round1(p.y), shown: false });
    toast('Local criado. Ele começa oculto: toque nele para mostrar aos jogadores.');
    tool.mode = 'move';
    return true;
  }
  if (tool.mode === 'tok') {
    const v = tool.tok || ($('[data-ch="mapTokPick"]') || {}).value;
    const c = S.chars.find(x => x.id === v), n = !c && v && v.startsWith('n:') ? a.npcs.find(x => 'n:' + x.id === v) : null;
    if (!c && !n) { toast('Escolha um personagem primeiro.'); return false; }
    placeToks(m, [c ? tokOf(c) : tokMon(n)], p);
    return true;
  }
  if (tool.mode === 'party') {
    const g = advMembers(a);
    if (!g.length) { toast('O grupo está vazio.'); return false; }
    placeToks(m, g.map(tokOf), p);
    tool.mode = 'move';
    return true;
  }
  return false;
}
// mantém nome e retrato dos marcadores iguais às fichas (mestre)
function syncMapToks(a) {
  if (!isAdmin()) return;
  let changed = false;
  mapsOf(a).forEach(m => (m.toks || []).forEach(t => {
    const c = S.chars.find(x => x.id === t.id), n = !c && t.id.startsWith('n:') ? a.npcs.find(x => 'n:' + x.id === t.id) : null;
    const fresh = c ? tokOf(c) : n ? tokMon(n) : null;
    if (!fresh) return;
    const now = Object.assign({}, t, fresh);
    if (!sameTok(now, t)) { Object.assign(t, fresh); changed = true; }
  }));
  if (changed) save();
}
function mapInfo(a, m, mk, tk) {
  const adm = isAdmin();
  if (mk) {
    const k = (m.marks || []).find(x => x.id === mk);
    if (!k) return;
    const parts = a.parts || [], p = parts.find(x => x.id === k.part);
    if (adm) {
      openModal(`<h2>${icon('map')} Local no mapa</h2>
        <form data-form="mapMarkSave" data-mid="${m.id}" data-mk="${k.id}">
          <label>Nome</label><input name="name" value="${esc(k.name)}" maxlength="80">
          <label>Capítulo ou local da campanha</label><select name="part"><option value="">—</option>${parts.map(x => `<option value="${x.id}" ${x.id === k.part ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
          <label class="inline"><input type="checkbox" name="shown" ${k.shown ? 'checked' : ''}> Os jogadores veem este local</label>
          <div class="foot"><button type="button" class="ghost danger" data-act="mapMarkDel" data-mid="${m.id}" data-mk="${k.id}">Excluir local</button><button type="button" data-act="mapPartyAt" data-mid="${m.id}" data-mk="${k.id}">${icon('party')} Grupo aqui</button><button class="primary">Salvar</button></div>
        </form>`);
    } else {
      const notes = (a.journal || []).filter(j => j.shared && j.part && j.part === k.part);
      openModal(`<h2>${icon('map')} ${esc(k.name)}</h2>${p ? `<p><span class="tag">${esc(p.name)}</span></p>` : ''}
        ${notes.map(j => `<article class="jentry ro"><h4>${esc(j.title || 'Sem título')}</h4><p>${esc(j.text)}</p></article>`).join('') || '<p class="muted">Nada anotado sobre este lugar ainda.</p>'}
        <div class="foot"><button class="primary" data-act="closeModal">Fechar</button></div>`);
    }
    return;
  }
  const t = (m.toks || []).find(x => x.id === tk);
  if (!t) return;
  const c = S.chars.find(x => x.id === t.id), sc = a.scene && a.scene.items.find(x => x.id === t.id);
  openModal(`<div class="tok-modal">${tokHtml(t, { cls: 'xl' })}${sc && sc.desc ? `<p>${esc(sc.desc)}</p>` : ''}</div>
    <div class="foot">${adm ? `<button class="ghost danger" data-act="mapTokDel" data-mid="${m.id}" data-tk="${esc(t.id)}">Tirar do mapa</button>` : ''}${c && (adm || !c.npc) ? `<button data-act="selChar" data-id="${c.id}">Abrir ficha</button>` : ''}<button class="primary" data-act="closeModal">Fechar</button></div>`);
}
function mapUploadLocal(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); resolve(cv.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagem inválida')); };
    img.src = url;
  });
}
async function mapUploadCloud(file, a) {
  await cloudPush();
  let blob = file, type = file.type, fname = file.name;
  if (file.size > 6 * 1048576) { try { blob = await shrinkBig(file, 4000); type = 'image/jpeg'; fname = file.name.replace(/\.\w+$/, '') + '.jpg'; } catch { /* original */ } }
  setStatus('Enviando o mapa…', 'busy');
  const id = crypto.randomUUID(), path = `${a.id}/${id}-${safeName(fname)}`;
  const up = await Cloud.sb.storage.from('docs').upload(path, blob, { contentType: type, upsert: false });
  if (up.error) { setStatus('Erro', 'err'); toast('Erro ao enviar o mapa: ' + errPt(up.error)); return null; }
  const { data, error } = await Cloud.sb.from('documents').insert({ id, campaign_id: a.id, name: 'Mapa — ' + file.name.replace(/\.\w+$/, ''), path, mime: type, size: blob.size }).select().single();
  if (error) { toast('Erro ao registrar o mapa: ' + errPt(error)); await Cloud.sb.storage.from('docs').remove([path]); return null; }
  if (!Cloud.docs.some(d => d.id === data.id)) Cloud.docs.push(data);
  setStatus('Salvo ✓', 'ok');
  return data;
}
function addMap(a, o) {
  const m = Object.assign({ id: uid(), at: Date.now(), name: 'Mapa ' + (mapsOf(a).length + 1), img: '', doc: '', shown: false, marks: [], toks: [] }, o);
  mapsOf(a).push(m);
  S.ui.map = Object.assign({}, S.ui.map, { [a.id]: m.id });
  S.ui.advTab = 'mapa';
  return m;
}
// liberar/ocultar o arquivo do mapa junto com o mapa (site)
async function mapDocVis(m, show) {
  if (!CLOUD || !m.doc) return;
  const d = Cloud.docs.find(x => x.id === m.doc);
  if (!d) return;
  if (show && d.visibility === 'none') { m.docAuto = true; }
  else if (!show && m.docAuto && d.visibility === 'all') { m.docAuto = false; }
  else return;
  const vis = show ? 'all' : 'none';
  const { data, error } = await Cloud.sb.from('documents').update({ visibility: vis, allowed: [] }).eq('id', d.id).select().single();
  if (error) return toast('Erro ao liberar a imagem do mapa: ' + errPt(error));
  Object.assign(d, data); save();
}

// ---------------------------------------------------------------- ações
const findMap = el => { const a = curAdv(); return a && mapsOf(a).find(m => m.id === (el.dataset.mid || (curMap(a) || {}).id)); };
Object.assign(ACT, {
  advTab(el) { S.ui.advTab = el.dataset.t; const c = $('#content'); if (c) c.scrollTop = 0; },
  advTarget(el) { S.ui.advTarget = el.dataset.t; },
  sceneInfo(el) {
    const a = curAdv(), x = a && a.scene && a.scene.items.find(i => i.id === el.dataset.id);
    if (!x) return false;
    openModal(`<div class="tok-modal">${tokHtml(x, { cls: 'xl' })}${x.sub ? `<small class="muted">${esc(x.sub)}</small>` : ''}${x.desc ? `<p>${esc(x.desc)}</p>` : ''}</div>
      <div class="foot"><button class="primary" data-act="closeModal">Fechar</button></div>`);
    return false;
  },
  advReqEnd() { curAdv().req = null; },
  rollSecret() { if (isAdmin()) S.ui.openRolls = !S.ui.openRolls; else S.ui.secretRoll = !S.ui.secretRoll; toast(isAdmin() ? (S.ui.openRolls ? 'Os jogadores vão ver suas rolagens.' : 'Suas rolagens ficam secretas.') : (S.ui.secretRoll ? 'Próximas rolagens: só você e o mestre veem.' : 'Suas rolagens aparecem para o grupo.')); },
  rollsClear() {
    const a = curAdv();
    if (!a || !confirm('Apagar todo o histórico de rolagens desta campanha (para todos)?')) return false;
    (async () => {
      const { error } = await Cloud.sb.from('rolls').delete().eq('campaign_id', a.id);
      if (error) return toast('Erro: ' + errPt(error));
      Cloud.rolls = Cloud.rolls.filter(r => r.campaign_id !== a.id); render(); toast('Histórico apagado.');
    })();
    return false;
  },
  // partes da campanha → cena, iniciativa e mapa
  partScene(el) {
    const a = curAdv(), p = (a.parts || []).find(x => x.id === el.dataset.pid);
    const list = p ? p.refs.map(id => S.chars.find(c => c.id === id)).filter(Boolean) : [];
    if (!list.length) return false;
    a.scene = { at: Date.now(), title: p.name, items: list.map(sceneItem) };
    S.ui.advTarget = 'cena';
    toast(`${list.length} personagem(ns) de "${p.name}" em cena.`);
  },
  partInit(el) {
    const a = curAdv(), p = (a.parts || []).find(x => x.id === el.dataset.pid), cb = a.combat;
    const list = p ? p.refs.map(id => S.chars.find(c => c.id === id)).filter(c => c && !cb.order.some(o => o.kind === 'c' && o.id === c.id)) : [];
    if (!list.length) { toast('Todos desta divisão já estão na iniciativa.'); return false; }
    const curKey = cb.order[cb.turn];
    list.forEach(c => cb.order.push(rollInitFor(c)));
    sortOrder(cb.order);
    if (curKey) cb.turn = Math.max(0, cb.order.indexOf(curKey));
    toast(`${list.length} personagem(ns) entraram na iniciativa.`);
  },
  partMap(el) {
    const a = curAdv(), p = (a.parts || []).find(x => x.id === el.dataset.pid);
    let m = null, k = null;
    for (const x of mapsOf(a)) { k = (x.marks || []).find(y => y.part === p.id); if (k) { m = x; break; } }
    if (!m) { toast('Marque este local num mapa primeiro (aba Mapa → + Local).'); return false; }
    const list = p.refs.map(id => S.chars.find(c => c.id === id)).filter(Boolean).map(tokOf);
    placeToks(m, list, k);
    S.ui.map = Object.assign({}, S.ui.map, { [a.id]: m.id }); S.ui.advTab = 'mapa';
    toast(`Marcadores de "${p.name}" no mapa.`);
  },
  // diário
  jShare(el) { const j = (curAdv().journal || []).find(x => x.id === el.dataset.jid); if (!j) return false; j.shared = !j.shared; toast(j.shared ? 'Os jogadores agora veem esta entrada.' : 'Entrada escondida dos jogadores.'); },
  jDel(el) { const a = curAdv(), j = (a.journal || []).find(x => x.id === el.dataset.jid); if (!j || !confirm(`Excluir a entrada "${j.title || 'sem título'}"?`)) return false; a.journal = a.journal.filter(x => x !== j); },
  // mapa
  mapNew() { const i = $('#mapFile'); if (i) i.click(); return false; },
  mapMode(el) { mapTool().mode = el.dataset.mode; },
  mapFull() { S.ui.mapFull = !S.ui.mapFull; },
  mapZoom(el) { S.ui.mapZoom = Math.max(1, Math.min(4, (S.ui.mapZoom || 1) + (+el.dataset.d) * 0.5)); },
  mapShow(el) { const m = findMap(el); if (!m) return false; m.shown = !m.shown; mapDocVis(m, m.shown); toast(m.shown ? 'Mapa visível para os jogadores.' : 'Mapa escondido dos jogadores.'); },
  mapDel(el) { const a = curAdv(), m = findMap(el); if (!m || !confirm(`Excluir o mapa "${m.name}" com seus locais e marcadores?${m.doc ? ' (a imagem continua em Documentos)' : ''}`)) return false; a.maps = a.maps.filter(x => x !== m); },
  mapInfo(el) { const a = curAdv(), m = curMap(a); if (m) mapInfo(a, m, el.dataset.mk, el.dataset.tk); return false; },
  mapMarkDel(el) { const m = findMap(el); if (!m) return false; m.marks = (m.marks || []).filter(k => k.id !== el.dataset.mk); closeModal(); },
  mapTokDel(el) { const m = findMap(el); if (!m) return false; m.toks = (m.toks || []).filter(t => t.id !== el.dataset.tk); closeModal(); },
  mapPartyAt(el) {
    const a = curAdv(), m = findMap(el), k = m && (m.marks || []).find(x => x.id === el.dataset.mk), g = advMembers(a);
    if (!k || !g.length) { toast('O grupo está vazio.'); return false; }
    placeToks(m, g.map(tokOf), k); closeModal(); toast(`Grupo em ${k.name}.`);
  }
});
Object.assign(CH, {
  jPart(el) { const j = (curAdv().journal || []).find(x => x.id === el.dataset.jid); if (j) j.part = el.value; },
  mapSel(el) { S.ui.map = Object.assign({}, S.ui.map, { [curAdv().id]: el.value }); },
  mapTokPick(el) { mapTool().tok = el.value; return false; },
  mapUpload(el) {
    const f = (el.files || [])[0]; el.value = '';
    const a = curAdv();
    if (!f || !a || !isAdmin()) return false;
    (async () => {
      try {
        if (CLOUD) { const d = await mapUploadCloud(f, a); if (!d) return; addMap(a, { name: f.name.replace(/\.\w+$/, ''), doc: d.id }); }
        else addMap(a, { name: f.name.replace(/\.\w+$/, ''), img: await mapUploadLocal(f) });
        save(); render(); toast('Mapa adicionado. Ele começa oculto para os jogadores.');
      } catch (e) { toast('Não foi possível usar esta imagem: ' + e.message); }
    })();
    return false;
  },
  mapFromDoc(el) {
    const a = curAdv(), d = Cloud.docs.find(x => x.id === el.value);
    if (!d) return false;
    addMap(a, { name: d.name.replace(/^Mapa — /, ''), doc: d.id });
  }
});
FORM.advReq = form => {
  const a = curAdv(), test = form.test.value, who = Array.from(form.querySelectorAll('[name="who"]:checked')).map(x => x.value);
  if (!who.length) { toast('Marque pelo menos um personagem.'); return false; }
  const label = (reqTests().find(t => t[0] === test) || [0, 'Teste'])[1], dc = +form.dc.value || 0;
  a.req = { id: uid(), at: Date.now(), test, label, dc, showDc: form.showDc.checked, targets: who.map(id => tokOf(S.chars.find(c => c.id === id))) };
  S.ui.advTest = test;
  toast(`Pedido enviado: ${label} para ${who.length} personagem(ns).`);
};
FORM.jNew = form => {
  const a = curAdv();
  a.journal = a.journal || [];
  a.journal.push({ id: uid(), at: Date.now(), title: form.title.value.trim() || 'Nova entrada', part: form.part.value || '', text: '', shared: false });
};
FORM.mapMarkSave = form => {
  const a = curAdv(), m = mapsOf(a).find(x => x.id === form.dataset.mid), k = m && (m.marks || []).find(x => x.id === form.dataset.mk);
  if (!k) return false;
  Object.assign(k, { name: form.name.value.trim() || k.name, part: form.part.value, shown: form.shown.checked });
  closeModal();
};
document.addEventListener('input', ev => {
  const el = ev.target, ds = el.dataset || {}, a = curAdv();
  if (!a) return;
  if (ds.jtext) { const j = (a.journal || []).find(x => x.id === ds.jid); if (j) { j[ds.jtext] = el.value; save(); } }
  else if (ds.mtext) { const m = mapsOf(a).find(x => x.id === ds.mid); if (m) { m[ds.mtext] = el.value; save(); } }
});

// histórico de rolagens no painel de dados: lembra se está aberto
document.addEventListener('toggle', ev => { if (ev.target.id === 'dockHist' && $('#dock .abil-grid') && S.ui.dockLogOpen !== ev.target.open) { S.ui.dockLogOpen = ev.target.open; save(); } }, true);

// no celular (sem mouse) não existe "passar o mouse": tocar no nome de uma magia abre a descrição
const touchUI = () => matchMedia('(hover: none), (max-width: 860px)').matches;
document.addEventListener('click', ev => {
  if (!touchUI()) return;
  const el = ev.target.closest && ev.target.closest('[data-spell]');
  if (!el || ev.target.closest('[data-act], [data-roll], input, select, textarea, a')) return;
  const s = SPELL_N.get(el.dataset.spell);
  if (!s) return;
  hideTip();
  openModal(`<div class="spell-modal">${spellTipHtml(s)}</div><div class="foot"><button class="primary" data-act="closeModal">Fechar</button></div>`);
});

// ---------------------------------------------------------------- barra de baixo (celular): o que mais se usa na mesa
function renderBottombar() {
  let el = $('#bottombar');
  if (!el) { el = document.createElement('nav'); el.id = 'bottombar'; el.className = 'bottombar'; document.body.appendChild(el); }
  const bb = (on, attrs, ic, label) => `<button class="${on ? 'on' : ''}" ${attrs}>${icon(ic)}<span>${label}</span></button>`;
  if (S.ui.view === 'home' || !cur()) {   // Início: atalhos para criar, fichas e dados
    el.innerHTML = bb(true, 'data-act="goHome"', 'castle', 'Início') + bb(false, 'data-act="newChar"', 'anvil', 'Criar')
      + bb(false, 'data-act="drawer" data-d="side"', 'person', 'Fichas') + bb(false, 'data-act="drawer" data-d="dock"', 'd20', 'Dados');
    return;
  }
  const inAdv = S.ui.view === 'adv', peek = peekOnly(cur()), c = peek ? (S.chars.find(x => ownChar(x) && !x.npc) || cur()) : cur();
  const m = CLOUD && typeof Cloud !== 'undefined' && Cloud.meta[c.id];
  const camp = (m && S.advs.find(a => a.id === m.campaign_id)) || S.advs.find(a => a.members.includes(c.id)) || S.advs[0];
  const caster = hasMagic(c, calc(c));
  const btn = (on, attrs, ic, label, dot) => `<button class="${on ? 'on' : ''}" ${attrs}>${icon(ic)}<span>${label}</span>${dot ? `<em class="tab-dot">${dot}</em>` : ''}</button>`;
  const tab = t => !inAdv && !peek && S.ui.tab === t;
  const req = camp && CLOUD && !isAdmin() ? reqMine(camp).length : 0;
  if (c.draft && !inAdv && !peek) {   // em criação: Início · Voltar · Próximo (ou Criar ficha) · Dados
    const steps = draftSteps(calc(c), c), i = Math.max(0, steps.indexOf(S.ui.tab)), next = steps[i + 1];
    el.innerHTML = bb(false, 'data-act="goHome"', 'castle', 'Início')
      + bb(false, `data-act="goTab" data-tab="${steps[Math.max(0, i - 1)]}"${i ? '' : ' disabled'}`, 'back', 'Voltar')
      + (next ? bb(true, `data-act="goTab" data-tab="${next}"`, 'next', 'Próximo') : bb(true, 'data-act="createChar"', 'scroll', 'Criar ficha'))
      + bb(false, 'data-act="drawer" data-d="dock"', 'd20', 'Dados');
    return;
  }
  const first = c.draft && !inAdv
    ? btn(draftSteps(calc(c), c).includes(S.ui.tab), 'data-act="goTab" data-tab="origem"', 'scroll', 'Criação')
    : btn(tab('jogo'), 'data-act="goTab" data-tab="jogo"', 'tabletop', 'Em jogo');
  el.innerHTML = first
    + btn(tab('pericias'), 'data-act="goTab" data-tab="pericias"', 'skills', 'Perícias')
    + (caster ? btn(tab('magias'), 'data-act="goTab" data-tab="magias"', 'spells', 'Magias') : btn(tab('equip'), 'data-act="goTab" data-tab="equip"', 'sword', 'Ataques'))
    + (camp ? btn(inAdv, `data-act="selAdv" data-id="${camp.id}"`, 'map', CLOUD ? 'Campanha' : 'Aventura', req ? '!' : (camp.combat && camp.combat.active ? '⚔' : '')) : '')
    + btn(false, 'data-act="drawer" data-d="dock"', 'd20', 'Dados');
}

// ---------------------------------------------------------------- menus que rolam para o lado: seta indicando que há mais
const HS_SEL = '.tabs, .pills, .hero.adv .chips, .scroll-x, table.order, table.prog';
const HS_NUDGED = new Set();
function hsUpdate(el) {
  const max = el.scrollWidth - el.clientWidth, more = max > 4;
  el.classList.toggle('hs-r', more && el.scrollLeft < max - 4);
  el.classList.toggle('hs-l', more && el.scrollLeft > 4);
  return more;
}
function markHScroll() {
  $$(HS_SEL).forEach(el => {
    if (!hsUpdate(el)) return;
    // a aba ativa fica sempre à vista (senão, ao tocar em "Equipamento", a barra volta para o começo)
    const act = el.querySelector(':scope > .active, :scope > .on');
    if (act && el.scrollLeft === 0) {
      const r = act.offsetLeft + act.offsetWidth - el.clientWidth;
      if (r > 0) { el.scrollLeft = r + 24; hsUpdate(el); return; }
    }
    // na primeira vez que cada menu aparece no celular, um "empurrãozinho" mostra que ele rola
    const key = el.className.split(' ')[0];
    if (HS_NUDGED.has(key) || el.scrollLeft > 0 || !touchUI()) return;
    HS_NUDGED.add(key);
    setTimeout(() => {
      if (!el.isConnected) return;
      el.scrollTo({ left: 56, behavior: 'smooth' });
      setTimeout(() => el.isConnected && el.scrollTo({ left: 0, behavior: 'smooth' }), 500);
    }, 600);
  });
}
document.addEventListener('scroll', ev => { const t = ev.target; if (t && t.matches && t.matches(HS_SEL)) hsUpdate(t); }, { capture: true, passive: true });
window.addEventListener('resize', () => markHScroll());

// ---------------------------------------------------------------- botão "voltar" do celular/navegador
// Cada tela (ficha + aba, campanha + aba) vira um passo no histórico; janelas e gavetas abertas também.
// Voltar fecha a janela/gaveta aberta ou volta para a tela anterior; só sai do site quando acabam os passos.
const NAV = { ready: false, applying: false, pendingBack: false };
const navKey = () => (S.ui.view === 'home' ? 'h' : S.ui.view === 'adv' && curAdv() ? `c/${S.ui.adv}/${ADV_TABS.some(t => t[0] === S.ui.advTab) ? S.ui.advTab : 'mesa'}` : `f/${S.ui.char}/${S.ui.tab}`);
const navOverlay = () => (!$('#modal').hidden ? 'modal' : document.body.classList.contains('map-full') ? 'map' : document.body.classList.contains('open-dock') ? 'dock' : document.body.classList.contains('open-side') ? 'side' : '');
const navAuthHash = () => /access_token|refresh_token|type=recovery|error_description/.test(location.hash);
const navUrl = k => (navAuthHash() ? undefined : location.pathname + location.search + '#' + k);
function navApply(k) {   // aplica um passo do histórico (ou um link) ao estado da tela; true se mudou algo
  const [kind, id, tab] = String(k || '').split('/');
  if (kind === 'h') { if (S.ui.view === 'home') return false; S.ui.view = 'home'; return true; }
  if (kind === 'f' && S.chars.some(c => c.id === id)) {
    if (S.ui.view === 'char' && S.ui.char === id && S.ui.tab === tab) return false;
    S.ui.view = 'char'; S.ui.char = id; if (TABS[tab]) S.ui.tab = tab; draftStartTab();
    return true;
  }
  if (kind === 'c' && S.advs.some(a => a.id === id)) {
    if (S.ui.view === 'adv' && S.ui.adv === id && S.ui.advTab === tab) return false;
    S.ui.view = 'adv'; S.ui.adv = id; S.ui.advTab = tab;
    return true;
  }
  return false;
}
function navSync() {
  if (NAV.applying || NAV.pendingBack || typeof S === 'undefined' || !S || !S.ui || !$('#main') || !history.replaceState) return;
  if (!NAV.ready) {   // primeira tela: abre o link (#f/... ou #c/...), se houver, e marca o passo inicial
    NAV.ready = true;
    if (/^#([fc]\/|h$)/.test(location.hash) && navApply(location.hash.slice(1))) { NAV.applying = true; save(); render(); NAV.applying = false; }
    history.replaceState({ forja: 1, k: navKey(), o: '' }, '', navUrl(navKey()));
  }
  const cur = history.state && history.state.forja ? history.state : { k: '', o: '' }, k = navKey(), o = navOverlay();
  if (cur.k !== k) {
    if (cur.o) history.replaceState({ forja: 1, k, o: '' }, '', navUrl(k));   // mudou de tela de dentro de uma janela: troca o passo da janela pela tela nova
    else history.pushState({ forja: 1, k, o: '' }, '', navUrl(k));
    if (o) history.pushState({ forja: 1, k, o }, '', navUrl(k));
  } else if (o && !cur.o) history.pushState({ forja: 1, k, o }, '', navUrl(k));
  else if (o && cur.o !== o) history.replaceState({ forja: 1, k, o }, '', navUrl(k));
  else if (!o && cur.o) { NAV.pendingBack = true; history.back(); }   // janela fechada pelo botão: tira o passo dela
}
window.addEventListener('popstate', ev => {
  if (NAV.pendingBack) { NAV.pendingBack = false; navSync(); return; }
  if (!NAV.ready) return;
  const st = ev.state && ev.state.forja ? ev.state : null;
  NAV.applying = true;
  try {
    const o = navOverlay();
    let again = false;
    if (!st || !st.o) {   // fecha o que estiver aberto
      if (o === 'modal') closeModal();
      document.body.classList.remove('open-side', 'open-dock');
      if (S.ui.mapFull) { S.ui.mapFull = false; again = true; }
    }
    if (st && navApply(st.k)) { save(); render(); }
    else if (again) { save(); render(); }
    else if (!st && /^#([fc]\/|h$)/.test(location.hash) && navApply(location.hash.slice(1))) { save(); render(); }
  } finally { NAV.applying = false; }
  // passo de janela que não está mais aberta (ex.: avançar): vira passo de tela
  if (st && st.o && navOverlay() !== st.o) history.replaceState({ forja: 1, k: navKey(), o: '' }, '', navUrl(navKey()));
  else if (!st) history.replaceState({ forja: 1, k: navKey(), o: '' }, '', navUrl(navKey()));
});
// janelas e gavetas abrem/fecham sem passar pelo render: observa e sincroniza
new MutationObserver(() => { if (NAV.ready) navSync(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(() => { if (NAV.ready) navSync(); }).observe($('#modal'), { attributes: true, attributeFilter: ['hidden'] });
