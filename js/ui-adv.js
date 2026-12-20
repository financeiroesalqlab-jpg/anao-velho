// Aventuras: grupo de personagens, rolagens em grupo, iniciativa e monstros/NPCs.
'use strict';

const ADV_ICONS = ['castle', 'strahd', 'bat', 'wolf', 'raven', 'coffin', 'skull', 'map', 'crown', 'tomb', 'reaper', 'pentacle'];
let groupResult = null;

function blankAdv() { return { id: uid(), name: 'Nova aventura', icon: 'castle', notes: '', members: [], npcs: [], parts: [], combat: { active: false, round: 1, turn: 0, order: [] } }; }

const ADV_TESTS = () => [['init', 'Iniciativa'], ...SKILLS.map(s => ['sk:' + s[0], s[1]]), ...ABILS.map(a => ['sv:' + a[0], 'Resistência de ' + a[1]]), ...ABILS.map(a => ['ab:' + a[0], 'Teste de ' + a[1]])];
function memberTest(d, test) {
  const [kind, id] = test.split(':');
  if (kind === 'init') return { label: 'Iniciativa', mod: d.init };
  if (kind === 'sk') { const s = d.skills.find(x => x.id === id); return { label: s.name, mod: s.val }; }
  if (kind === 'sv') { const s = d.saves.find(x => x.a === id); return { label: 'Resistência de ' + ABIL_NAME[id], mod: s.val }; }
  return { label: 'Teste de ' + ABIL_NAME[id], mod: d.md[id] };
}
const advMembers = a => a.members.map(id => S.chars.find(c => c.id === id)).filter(Boolean);

if (typeof docsCard === 'undefined') window.docsCard = () => '';
// cena: NPCs que o mestre está mostrando aos jogadores (só nome, retrato, raça e descrição pública)
const sceneItem = c => Object.assign(tokOf(c), { sub: raceProps(c).name, desc: c.npc ? c.pubDesc || '' : '' });
const inScene = (a, id) => !!(a.scene && a.scene.items.some(x => x.id === id));
function syncScene(a) {   // mantém a cena igual às fichas (mestre)
  if (!a.scene || !isAdmin()) return;
  let changed = false;
  a.scene.items = a.scene.items.map(x => { const c = S.chars.find(y => y.id === x.id); if (!c) { changed = true; return null; } const n = sceneItem(c); if (stableJSON(n) !== stableJSON(x)) changed = true; return n; }).filter(Boolean);
  if (!a.scene.items.length) { a.scene = null; changed = true; }
  if (changed) save();
}
const stableJSON = o => JSON.stringify(o, Object.keys(o).sort());
const sceneFig = (x, big) => `<figure class="scene-fig${big ? ' big' : ''}" style="--cls:${esc(x.color || '#d9a441')}"><div class="scene-pic">${x.portrait ? `<img src="${esc(x.portrait)}" alt="">` : icon(x.icon || 'ghost')}</div>
  <figcaption><b>${esc(x.name)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}${x.desc ? `<p>${esc(x.desc)}</p>` : ''}</figcaption></figure>`;
function sceneCard(a) {
  const sc = a.scene, adm = isAdmin();
  if (!sc || !sc.items.length) return '';
  return `<div class="card scene-card"><h2>${icon('eye')} Em cena${sc.title ? ` <span class="tag">${esc(sc.title)}</span>` : ''}${adm ? ` <small class="muted">${CLOUD ? 'os jogadores estão vendo isto' : 'o que os jogadores veriam'}</small>` : ''}</h2>
    <div class="tok-row scene-toks">${sc.items.map(x => `<div class="scene-wrap">${tokHtml(x, { cls: 'lg', attr: ` data-act="sceneInfo" data-id="${x.id}"` })}${adm ? `<button class="mini danger" data-act="advSceneDel" data-id="${x.id}" aria-label="Tirar da cena">✕</button>` : ''}</div>`).join('')}</div>
    <p class="muted small">${adm ? 'Toque num marcador para ver a descrição. No painel abaixo, escolha "Em cena" para rolar testes, iniciativa e descansos só para eles.' : 'Toque num marcador para ver mais.'}</p>
    ${adm ? `<p class="btn-row"><button class="ghost" data-act="advSceneClear">${icon('cancel')} Ocultar todos</button></p>` : ''}</div>`;
}
function showSceneModal(a) {
  const sc = a.scene;
  if (!sc || !sc.items.length) return;
  openModal(`<h2>${icon('eye')} O mestre está mostrando${sc.title ? ': ' + esc(sc.title) : ''}</h2>
    <div class="scene-row in-modal">${sc.items.map(x => sceneFig(x, true)).join('')}</div>
    <div class="foot"><button class="ghost" data-act="closeModal">Fechar</button><button class="primary" data-act="sceneGo" data-id="${a.id}">Abrir a campanha</button></div>`);
}

// divisões da campanha (capítulos ou locais) com as fichas que aparecem em cada uma
function partsCard(a) {
  const adm = isAdmin(), parts = a.parts || [];
  if (!adm) return '';   // capítulos e locais: só o mestre vê
  const open = id => (S.ui.partOpen || {})[id] !== false;
  const chip = (p, c) => {
    const k = getClass(c);
    return `<span class="part-chip${c.npc ? ' npc' : ''}" style="--cls:${k.color || '#d9a441'}"><span class="pc-open" data-act="selChar" data-id="${c.id}"${tipText(c.name || 'Sem nome', 'Clique para abrir a ficha.')}><span class="badge${c.portrait ? ' has-img' : ''}">${portrait(c, k)}</span><span class="li-txt"><b>${esc(c.name || 'Sem nome')}</b><small>${c.npc ? 'NPC · ' : ''}${esc(k.name)} ${c.level}</small></span></span>${adm ? `<button class="mini eye${inScene(a, c.id) ? ' on' : ''}" data-act="advSceneToggle" data-id="${c.id}" data-pid="${p.id}"${tipText(inScene(a, c.id) ? 'Em cena' : 'Mostrar aos jogadores', inScene(a, c.id) ? 'Clique para tirar este NPC da tela dos jogadores.' : 'Mostra o marcador (nome, retrato e, nos NPCs, a descrição pública) aos jogadores da campanha.')}>${icon('eye')}</button>` : ''}${adm ? `<button class="mini danger" data-act="advPartDel" data-pid="${p.id}" data-id="${c.id}" aria-label="Tirar desta divisão">✕</button>` : ''}</span>`;
  };
  const addSel = p => {
    const free = S.chars.filter(c => !p.refs.includes(c.id)), opt = c => `<option value="${c.id}">${esc(c.name || 'Sem nome')}</option>`;
    const pcs = free.filter(c => !c.npc), npcs = free.filter(c => c.npc);
    return `<select class="part-add" data-ch="advPartAdd" data-pid="${p.id}"><option value="">+ Adicionar ficha…</option>${pcs.length ? `<optgroup label="Personagens">${pcs.map(opt).join('')}</optgroup>` : ''}${npcs.length ? `<optgroup label="NPCs">${npcs.map(opt).join('')}</optgroup>` : ''}</select>`;
  };
  const block = (p, i) => {
    const sheets = p.refs.map(id => S.chars.find(c => c.id === id)).filter(Boolean), isLoc = p.kind === 'local', o = open(p.id);
    return `<div class="part${o ? ' open' : ''}">
      <div class="part-head"><button class="part-tog" data-act="partToggle" data-pid="${p.id}" aria-label="${o ? 'Recolher' : 'Abrir'}">${o ? '▾' : '▸'}</button>${icon(isLoc ? 'map' : 'book')}
        ${adm ? `<input class="part-name" data-ptext="name" data-pid="${p.id}" value="${esc(p.name)}" placeholder="Nome">` : `<b class="part-name" data-act="partToggle" data-pid="${p.id}">${esc(p.name)}</b>`}
        <span class="tag">${isLoc ? 'Local' : 'Capítulo'}</span><small class="muted nowrap">${sheets.length} ficha(s)</small>
        ${adm && sheets.length ? `<span class="part-acts"><button class="mini show-npcs" data-act="partScene" data-pid="${p.id}"${tipText('Pôr em cena', `Coloca todos ${isLoc ? 'deste local' : 'deste capítulo'} em cena: os jogadores veem os marcadores e o painel passa a agir sobre eles.`)}>${icon('eye')} Em cena</button><button class="mini" data-act="partInit" data-pid="${p.id}"${tipText('Iniciativa', 'Rola a iniciativa de todos daqui e coloca na ordem de combate.')}>${icon('init')} Iniciativa</button><button class="mini" data-act="partMap" data-pid="${p.id}"${tipText('No mapa', 'Põe os marcadores de todos daqui no local ligado a esta divisão no mapa.')}>${icon('map')} Mapa</button></span>` : ''}
        ${adm ? `<span class="part-tools"><button class="mini" data-act="advPartMove" data-pid="${p.id}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Subir">↑</button><button class="mini" data-act="advPartMove" data-pid="${p.id}" data-d="1" ${i === parts.length - 1 ? 'disabled' : ''} aria-label="Descer">↓</button><button class="mini danger" data-act="advPartRemove" data-pid="${p.id}" aria-label="Excluir divisão">✕</button></span>` : ''}</div>
      ${o ? `<div class="part-body">
        <div class="part-chips">${sheets.map(c => chip(p, c)).join('') || '<span class="muted small">Nenhuma ficha aqui ainda.</span>'}</div>
        ${adm ? `<div class="row">${addSel(p)}${advMembers(a).some(c => !p.refs.includes(c.id)) ? `<button class="mini" data-act="advPartGroup" data-pid="${p.id}"${tipText('Adicionar o grupo', 'Coloca aqui todos os personagens dos jogadores desta campanha. Depois é só usar Iniciativa para rolar a de todos de uma vez.')}>${icon('init')} + Grupo</button>` : ''}</div>` : ''}
        ${adm ? `<textarea data-ptext="notes" data-pid="${p.id}" placeholder="Anotações do mestre sobre ${isLoc ? 'este local' : 'este capítulo'} (só você vê)…">${esc(p.notes || '')}</textarea>` : ''}
      </div>` : ''}
    </div>`;
  };
  return `<div class="card parts-card"><h2>${icon('book')} Capítulos e locais</h2>
    ${adm ? `<p class="muted small">Divida a campanha em capítulos ou locais e coloque em cada um as fichas (personagens e NPCs) que aparecem ali.${CLOUD ? ' Os jogadores não veem esta lista: capítulos, fichas e anotações são só seus. Para mostrar um texto aos jogadores, use o Diário.' : ''}</p>
    <form class="expr part-form" data-form="advPartNew"><input name="name" placeholder="Ex.: Capítulo 1 — Vila de Barovia" autocomplete="off"><select name="kind"><option value="cap">Capítulo</option><option value="local">Local</option></select><button>Criar</button></form>` : ''}
    ${parts.map(block).join('') || '<p class="muted small">Nenhuma divisão ainda.</p>'}
  </div>`;
}

function renderAdventure() {
  const a = curAdv(), adm = isAdmin();
  a.combat = a.combat || { active: false, round: 1, turn: 0, order: [] };
  syncScene(a); syncCombat(a); syncMapToks(a);
  const tab = ADV_TABS.some(t => t[0] === S.ui.advTab) ? S.ui.advTab : 'mesa';
  const members = advMembers(a);
  const cb = a.combat;
  const fresh = lastView !== 'adv|' + a.id;
  lastView = 'adv|' + a.id;
  const nReq = CLOUD && !adm ? reqMine(a).length : 0;
  const badge = { mesa: (cb.active ? '⚔' : '') || (nReq ? '!' : ''), mapa: '', historia: '', barovia: '', rolagens: '' };
  let body = '';
  if (tab === 'mesa') body = sceneCard(a) + reqBanner(a) + (cb.active ? initCard(a) : '') + reqCard(a) + partyCard(a) + `<div class="adv-cols">${cb.active ? '' : initCard(a)}${adm ? monstersCard(a) : ''}</div>`;
  else if (tab === 'mapa') body = mapCard(a);
  else if (tab === 'historia') body = partsCard(a) + journalCard(a) + docsCard(a) + (adm ? `<div class="card"><h2>${icon('lock')} Anotações do mestre <small class="muted">só você vê</small></h2>
      <textarea data-atext="notes" style="min-height:140px" placeholder="Pistas, segredos, tesouros, o que aconteceu na última sessão…">${esc(a.notes)}</textarea></div>` : '');
  else if (tab === 'barovia') body = baroviaTab(a);
  else body = rollsCard(a);
  $('#main').innerHTML = `
  <header class="hero adv${S.ui.advOpts ? ' show-opts' : ''}" style="--cls:#b3283a">
    <div class="crest${a.image ? ' has-img' : ''}${adm ? '' : ' ro'}" ${adm ? 'data-act="advImgMenu"' : ''}${adm ? tipText(a.image ? 'Imagem da campanha' : 'Adicionar imagem', a.image ? 'Clique para ver maior, trocar ou remover a imagem.' : 'Clique para enviar uma imagem da campanha (JPG, PNG ou WebP). Ela é reduzida automaticamente.') : ''}>${advPic(a)}</div>
    <div class="hero-main">${adm ? `<input class="title-input" data-atext="name" value="${esc(a.name)}" placeholder="Nome da aventura">` : `<h1>${esc(a.name)}</h1>`}
      ${a.clock ? `<p class="hero-clock">${icon(clkTime(a)[2])} ${esc(clockText(a))}</p>` : ''}
      <p>${members.length} personagem(ns)${adm ? ` · ${a.npcs.length} monstro(s)` : ''}${cb.active ? ` · combate na rodada ${cb.round}` : ''}</p>
      ${cloudAdvInfo(a)}
      ${adm ? `<button class="mini ghost adv-opts-btn" data-act="advOpts">${icon('cog')} ${S.ui.advOpts ? 'Fechar opções' : 'Ícone e opções'}</button>` : ''}
      ${adm ? `<div class="chips adv-icons">${ADV_ICONS.map(n => `<button class="chip icon-chip ${a.icon === n ? 'on' : ''}" data-act="advIcon" data-n="${n}">${icon(n)}</button>`).join('')}</div>` : ''}</div>
    ${adm ? `<div class="hero-actions"><button class="ghost danger" data-act="delAdv">Excluir ${CLOUD ? 'campanha' : 'aventura'}</button></div>` : ''}
  </header>
  <nav class="tabs adv-tabs">${ADV_TABS.map(([id, label, ic]) => `<button data-act="advTab" data-t="${id}" class="${id === tab ? 'active' : ''}">${icon(ic)}<span>${label}</span>${badge[id] ? `<em class="tab-dot">${badge[id]}</em>` : ''}</button>`).join('')}</nav>
  <section id="content" class="adv-content adv-${tab}">${body}</section>`;
  if (fresh) { $('#main').scrollTop = 0; $('#content').scrollTop = 0; }
}
const ADV_TABS = [['mesa', 'Mesa', 'tabletop'], ['mapa', 'Mapa', 'map'], ['historia', 'História', 'book'], ['barovia', 'Barovia', 'moon'], ['rolagens', 'Rolagens', 'dice']];

const hpBar = (hp, max) => `<div class="hpbar"><i style="width:${max ? Math.max(0, Math.min(100, hp / max * 100)) : 0}%"></i><b>${hp}/${max}</b></div>`;
const hpCtl = (kind, id) => `<span class="hpctl"><input type="number" min="0" placeholder="0" inputmode="numeric"><button class="mini danger" data-act="advHp" data-kind="${kind}" data-id="${id}" data-m="dmg"${tipText('Dano', 'Subtrai o valor digitado dos PV.')}>−</button><button class="mini heal" data-act="advHp" data-kind="${kind}" data-id="${id}" data-m="heal"${tipText('Cura', 'Soma o valor digitado aos PV.')}>+</button></span>`;

// cartão de cada personagem (painel do mestre; para jogadores, só leitura)
function memberCard(a, c, test) {
  const adm = isAdmin(), d = calc(c); playState(c, d);
  const mine = adm || ownChar(c), inGroup = a.members.includes(c.id), t = memberTest(d, test), who = { who: c.name };
  if (!mine) {   // personagem de outro jogador: só nome e imagem
    return `<div class="mcard peek" style="--cls:${d.k.color || '#d9a441'}"><div class="mc-head">${tokHtml(tokOf(c), { noName: true, cls: 'md' })}
      <div class="mc-name"><b>${esc(c.name || 'Sem nome')}</b>${c.npc ? '<small>NPC</small>' : ''}</div>${!inGroup ? '<span class="tag sub">em cena</span>' : ''}</div></div>`;
  }
  const conds = c.play.cond.filter(n => n !== 'Concentrando');
  return `<div class="mcard${c.play.hp <= 0 ? ' down' : ''}" style="--cls:${d.k.color || '#d9a441'}">
    <div class="mc-head">${tokHtml(tokOf(c), { noName: true, cls: 'md', attr: ` data-act="selChar" data-id="${c.id}"` })}
      <div class="mc-name" data-act="selChar" data-id="${c.id}"><b>${esc(c.name || 'Sem nome')}</b><small>${esc(d.rp.name)} · ${esc(d.k.name)} ${d.L}${c.npc ? ' · NPC' : ''}</small></div>
      ${!inGroup ? '<span class="tag sub">em cena</span>' : ''}
      ${adm && inGroup ? `<button class="mini danger" data-act="advRemove" data-id="${c.id}"${tipText('Remover', 'Tira o personagem desta aventura (não apaga a ficha).')}>✕</button>` : ''}</div>
    <div class="mc-stats"><div class="mc-hp">${hpBar(c.play.hp, d.hp)}${mine ? hpCtl('c', c.id) : ''}</div>
      <span class="mc-stat"${tipText('Classe de Armadura', 'Um ataque acerta se o resultado for igual ou maior que a CA.')}>${icon('ac')}<b>${d.ac}</b><small>CA</small></span>
      <span class="mc-stat"${tipText('Percepção passiva', '10 + bônus de Percepção. O mestre compara com a Furtividade de quem tenta passar despercebido.')}>${icon('eye')}<b>${d.passive}</b><small>Passiva</small></span></div>
    ${conds.length || c.play.conc ? `<div class="conds">${c.play.conc ? `<span class="tag conc">${icon('magic')} ${esc(c.play.conc)}</span>` : ''}${conds.map(n => `<span class="tag bad">${esc(n)}</span>`).join('')}</div>` : ''}
    ${mine ? `<div class="mc-rolls"><button class="rollbtn"${rollAttr(d20(d.init), 'Iniciativa', who)}>${icon('init')} Inic. ${sgn(d.init)}</button><button class="rollbtn"${rollAttr(d20(t.mod), t.label, who)}>${icon('d20')} ${esc(t.label)} ${sgn(t.mod)}</button>
      ${d.attacks.filter(x => !x.natural || d.attacks.length <= 2).slice(0, 2).map(x => `<button class="rollbtn dmg"${rollAttr(d20(x.hit), 'Ataque — ' + x.name, { who: c.name, dmg: x.dmg, dt: x.dt, kind: 'atk' })}${tipText(x.name, `Acerto ${sgn(x.hit)} · dano ${x.dmg} ${x.dt}`)}>${icon('clash')} ${esc(x.name)} ${sgn(x.hit)}</button>`).join('')}</div>` : ''}
  </div>`;
}
function partyCard(a) {
  const adm = isAdmin(), test = S.ui.advTest || 'sk:percepcao';
  const list = adm ? targetChars(a) : advMembers(a);
  const others = S.chars.filter(c => !a.members.includes(c.id) && !c.npc);
  const scN = sceneChars(a).length;
  return `<div class="card party-card">
    <h2>${icon('party')} ${adm ? 'Painel do mestre' : 'Grupo'}</h2>
    ${adm ? `<div class="target-bar"><span class="muted small">Agir sobre:</span><div class="seg">${TARGETS.map(([v, n]) => `<button class="${(S.ui.advTarget || 'grupo') === v ? 'on' : ''}" data-act="advTarget" data-t="${v}">${n}${v !== 'grupo' ? ` <small>${v === 'cena' ? scN : advMembers(a).length + scN}</small>` : ` <small>${a.members.length}</small>`}</button>`).join('')}</div></div>
      <div class="row party-tools">
        <div><label>Teste</label><select data-ch="advTest">${ADV_TESTS().map(([v, n]) => `<option value="${v}" ${v === test ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><button class="primary" data-act="advGroupRoll" ${list.length ? '' : 'disabled'}${tipText('Rolar para todos', `Rola o teste escolhido para cada personagem de "${targetName()}", já com os bônus de cada um.`)}>${icon('dice')} Rolar para todos</button></div>
        <div><label>Adicionar ao grupo</label><select data-ch="advAdd"><option value="">Escolha…</option>${others.map(c => `<option value="${c.id}">${esc(c.name)} (${esc(getClass(c).name)} ${c.level})</option>`).join('')}</select></div>
      </div>` : ''}
    ${groupResult && groupResult.adv === a.id ? `<div class="group-res"><b>${esc(groupResult.label)}</b>${groupResult.rows.map(r => `<span class="gr ${r.nat === 20 ? 'crit' : r.nat === 1 ? 'fumble' : ''}"${tipText(r.name, r.detail)}>${r.t ? tokHtml(r.t, { noName: true, cls: 'xs' }) : ''}<small>${esc(r.name)}</small><b>${r.total}</b></span>`).join('')}</div>` : ''}
    ${list.length ? `<div class="mcards">${list.map(c => memberCard(a, c, test)).join('')}</div>`
      : `<p class="muted">${adm ? ((S.ui.advTarget || 'grupo') === 'cena' ? 'Ninguém em cena. Use "Pôr em cena" num capítulo/local (aba História) ou o olho de uma ficha.' : 'Adicione personagens a esta aventura para ver um cartão de cada um, com vida, CA e rolagens.') : 'Nenhum personagem no grupo ainda.'}</p>`}
    ${adm && list.length ? `<div class="btn-row"><button class="ghost" data-act="advRest" data-m="curto"${tipText('Descanso curto', `Aplica um descanso curto a "${targetName()}".`)}>${icon('rest_short')} Descanso curto</button><button class="ghost" data-act="advRest" data-m="longo"${tipText('Descanso longo', `Aplica um descanso longo a "${targetName()}": PV, espaços de magia e recursos.`)}>${icon('rest_long')} Descanso longo</button></div>` : ''}
  </div>`;
}
function initCard(a) {
  const adm = isAdmin(), cb = a.combat;
  if (!adm && !cb.order.length) return '';
  const rows = cb.order.map((o, i) => {
    const c = o.kind === 'c' ? S.chars.find(x => x.id === o.id) : null, n = o.kind === 'n' ? a.npcs.find(x => x.id === o.id) : null;
    const t = o.t || (c ? tokOf(c) : n ? tokMon(n) : null);
    if (!t) return '';
    const turn = cb.active && i === cb.turn, mine = c && !adm && ownChar(c);
    let hp = '';
    if (adm) { const d = c ? calc(c) : null; hp = (c ? hpBar(c.play.hp, d.hp) : hpBar(n.hp, n.hpMax)) + hpCtl(o.kind, o.id); }
    else if (mine) { const d = calc(c); playState(c, d); hp = hpBar(c.play.hp, d.hp) + hpCtl('c', c.id); }
    else if (c && !c.npc) hp = '';   // vida de outro jogador: só o mestre vê
    else { const s = HP_STATE[o.st || 'ok']; hp = `<span class="tag ${s[1]}">${s[0]}</span>`; }
    const ac = adm ? (c ? calc(c).ac : n.ac) : null;
    return `<div class="ord-row ini${turn ? ' turn' : ''}${o.st === 'down' ? ' down' : ''}${mine ? ' mine' : ''}">
      ${adm ? `<input type="number" class="initv" data-ch="advInit" data-i="${i}" value="${o.init}" inputmode="numeric">` : `<b class="initv ro">${o.init}</b>`}
      ${tokHtml(t, { noName: true, cls: 'sm' })}
      <div class="ord-name"><b>${esc(t.name)}</b>${turn ? ' <span class="tag ok">vez</span>' : ''}${adm && ac !== null ? `<small>CA ${ac}</small>` : ''}</div>
      <div class="ord-hp">${hp}</div></div>`;
  }).join('');
  return `<div class="card init-card"><h2>${icon('clash')} Iniciativa ${cb.active ? `<span class="tag ok">Rodada ${cb.round}</span>` : ''}</h2>
    ${adm ? `<div class="btn-row">
      <button class="primary" data-act="advInitRoll" ${targetChars(a).length + a.npcs.length ? '' : 'disabled'}${tipText('Rolar iniciativa', `Rola para "${targetName()}" e para os monstros cadastrados, e monta a ordem.`)}>${icon('init')} Rolar iniciativa</button>
      <button data-act="advNext" ${cb.order.length ? '' : 'disabled'}>${icon('next')} ${cb.active ? 'Próximo turno' : 'Iniciar combate'}</button>
      <button class="ghost" data-act="advEnd" ${cb.order.length ? '' : 'disabled'}>Encerrar</button></div>` : ''}
    ${rows ? `<div class="ord-list">${rows}</div>` : `<p class="muted small">${adm ? 'Role a iniciativa para montar a ordem dos turnos. Você pode corrigir os valores à mão. Os jogadores veem a ordem e de quem é a vez.' : ''}</p>`}
  </div>`;
}
function monstersCard(a) {
  return `<div class="card">
    <h2>${icon('skull')} Monstros e NPCs</h2>
    <form class="npc-form" data-form="advNpc">
      <div class="nf-name"><label${tipText('Criatura', 'Digite qualquer nome, ou escolha uma criatura da lista para preencher CA, PV, iniciativa e ataque com os valores de referência (você pode ajustar antes de adicionar).')}>Nome</label><input name="name" list="monsterList" data-ch="npcPreset" placeholder="Digite ou escolha: Lobo atroz, Zumbi…" autocomplete="off"></div>
      <div><label>CA</label><input name="ac" type="number" value="12" inputmode="numeric"></div>
      <div><label>PV</label><input name="hp" type="number" value="10" inputmode="numeric"></div>
      <div><label${tipText('Iniciativa', 'Bônus somado ao d20 de iniciativa (normalmente o modificador de Destreza).')}>Inic.</label><input name="init" type="number" value="0" inputmode="numeric"></div>
      <div><label>Qtd.</label><input name="qty" type="number" min="1" max="20" value="1" inputmode="numeric"></div>
      <div><label${tipText('Ataque', 'Bônus de ataque somado ao d20. Deixe o dano vazio se não quiser botão de ataque.')}>Ataque</label><input name="atk" type="number" value="3" inputmode="numeric"></div>
      <div><label>Dano</label><input name="dmg" placeholder="1d6+1" autocomplete="off"></div>
      <div><label>Tipo</label><input name="dt" placeholder="cortante" autocomplete="off"></div>
      <div><label>&nbsp;</label><button class="primary">Adicionar</button></div>
    </form>
    <datalist id="monsterList">${MONSTERS.map(m => `<option value="${esc(m[0])}">CA ${m[1]} · ${m[2]} PV · ataque ${sgn(m[4])} (${m[5]})</option>`).join('')}</datalist>
    ${a.npcs.length ? `<div class="ord-list">${a.npcs.map(n => `<div class="ord-row mon${n.hp <= 0 ? ' down' : ''}">${tokHtml(tokMon(n), { noName: true, cls: 'sm' })}
      <div class="ord-name"><b>${esc(n.name)}</b><small>CA ${n.ac}</small></div><div class="ord-hp">${hpBar(n.hp, n.hpMax)}${hpCtl('n', n.id)}</div>
      <div class="ord-act"><button class="rollbtn"${rollAttr(d20(+n.init || 0), 'Iniciativa', { who: n.name })}${tipText('Iniciativa', 'Rola a iniciativa só desta criatura.')}>${icon('init')} ${sgn(+n.init || 0)}</button>${n.dmg ? `<button class="rollbtn dmg"${rollAttr(d20(+n.atk || 0), 'Ataque — ' + n.name, { who: n.name, dmg: n.dmg, dt: n.dt || '', kind: 'atk' })}${tipText('Ataque de ' + n.name, `Acerto ${sgn(+n.atk || 0)} · dano ${n.dmg} ${n.dt || ''}. Depois do ataque aparece o botão para rolar o dano.`)}>${icon('clash')} ${sgn(+n.atk || 0)}</button>` : ''}
      <button class="mini danger" data-act="advDelNpc" data-id="${n.id}" aria-label="Remover">✕</button></div></div>`).join('')}</div>
      <p class="btn-row"><button class="ghost" data-act="advClearDead">Remover derrotados</button></p>` : '<p class="muted small">Cadastre os inimigos e aliados do encontro para controlar vida e iniciativa.</p>'}
  </div>`;
}

Object.assign(ACT, {
  selAdv(el) { S.ui.view = 'adv'; S.ui.adv = el.dataset.id; },
  newAdv() { const a = blankAdv(); S.advs.push(a); S.ui.view = 'adv'; S.ui.adv = a.id; },
  delAdv() { const a = curAdv(); if (!a || !confirm(`Excluir a aventura "${a.name}"? As fichas dos personagens não são apagadas.`)) return false; S.advs = S.advs.filter(x => x !== a); S.ui.view = 'char'; },
  advIcon(el) { curAdv().icon = el.dataset.n; },
  advOpts() { S.ui.advOpts = !S.ui.advOpts; },
  advSceneShowPart(el) {
    const a = curAdv(), p = (a.parts || []).find(x => x.id === el.dataset.pid);
    const npcs = p ? p.refs.map(id => S.chars.find(c => c.id === id)).filter(c => c && c.npc) : [];
    if (!npcs.length) return false;
    a.scene = { at: Date.now(), title: p.name, items: npcs.map(sceneItem) };
    toast(`Mostrando ${npcs.length} NPC(s) aos jogadores.`);
  },
  advSceneToggle(el) {
    const a = curAdv(), id = el.dataset.id, c = S.chars.find(x => x.id === id);
    if (!c) return false;
    if (inScene(a, id)) { a.scene.items = a.scene.items.filter(x => x.id !== id); if (!a.scene.items.length) a.scene = null; return; }
    const p = (a.parts || []).find(x => x.id === el.dataset.pid);
    if (!a.scene) a.scene = { at: 0, title: p ? p.name : '', items: [] };
    a.scene.items.push(sceneItem(c)); a.scene.at = Date.now();
    toast(`${c.name} está sendo mostrado aos jogadores.`);
  },
  advSceneDel(el) { const a = curAdv(); if (!a.scene) return false; a.scene.items = a.scene.items.filter(x => x.id !== el.dataset.id); if (!a.scene.items.length) a.scene = null; },
  advSceneClear() { curAdv().scene = null; toast('Nada mais em cena para os jogadores.'); },
  sceneGo(el) { closeModal(); S.ui.view = 'adv'; S.ui.adv = el.dataset.id; },
  partToggle(el) { S.ui.partOpen = S.ui.partOpen || {}; const id = el.dataset.pid; S.ui.partOpen[id] = S.ui.partOpen[id] === false; render(); return false; },
  advPartDel(el) { const p = (curAdv().parts || []).find(x => x.id === el.dataset.pid); if (p) p.refs = p.refs.filter(id => id !== el.dataset.id); },
  advPartGroup(el) {
    const a = curAdv(), p = (a.parts || []).find(x => x.id === el.dataset.pid);
    const add = p ? advMembers(a).filter(c => !p.refs.includes(c.id)) : [];
    if (!add.length) { toast('O grupo todo já está aqui.'); return false; }
    add.forEach(c => p.refs.push(c.id));
    toast(`${add.length} personagem(ns) do grupo em "${p.name}".`);
  },
  advPartMove(el) { const ps = curAdv().parts || [], i = ps.findIndex(x => x.id === el.dataset.pid), j = i + +el.dataset.d; if (i < 0 || j < 0 || j >= ps.length) return false; [ps[i], ps[j]] = [ps[j], ps[i]]; },
  advPartRemove(el) {
    const a = curAdv(), p = (a.parts || []).find(x => x.id === el.dataset.pid);
    if (!p || !confirm(`Excluir "${p.name || 'divisão'}"? As fichas não são apagadas.`)) return false;
    a.parts = a.parts.filter(x => x !== p);
  },
  advImgMenu() {
    const a = curAdv();
    imgTarget = 'adv';
    if (!a.image) { $('#portraitFile').click(); return false; }
    openModal(`<h2>${icon(a.icon || 'castle')} ${esc(a.name)}</h2>
      <div class="portrait-big"><img src="${esc(a.image)}" alt=""></div>
      <div class="foot"><button class="ghost danger" data-act="advImgDel">Remover imagem</button><button data-act="advImgPick">Trocar imagem</button><button class="primary" data-act="closeModal">Fechar</button></div>`);
    return false;
  },
  advImgPick() { imgTarget = 'adv'; $('#portraitFile').click(); return false; },
  advImgDel() { if (!confirm('Remover a imagem desta campanha?')) return false; curAdv().image = ''; closeModal(); },
  advRemove(el) { const a = curAdv(); a.members = a.members.filter(id => id !== el.dataset.id); a.combat.order = a.combat.order.filter(o => !(o.kind === 'c' && o.id === el.dataset.id)); },
  advGroupRoll() {
    const a = curAdv(), test = S.ui.advTest || 'sk:percepcao';
    const rows = targetChars(a).map(c => { const t = memberTest(calc(c), test); const e = doRoll({ expr: d20(t.mod), label: t.label, who: c.name, silent: true }); return { name: c.name, t: tokOf(c), total: e.total, nat: e.nat, detail: e.detail, label: t.label }; });
    if (!rows.length) return false;
    rows.sort((x, y) => y.total - x.total);
    groupResult = { adv: a.id, label: rows[0].label + ' — ' + targetName().toLowerCase(), rows };
  },
  advInitRoll() {
    const a = curAdv(), order = [];
    targetChars(a).forEach(c => order.push(rollInitFor(c)));
    a.npcs.forEach(n => { const e = doRoll({ expr: d20(+n.init || 0), label: 'Iniciativa', who: n.name, silent: true, adv: null }); order.push({ kind: 'n', id: n.id, init: e.total, tie: +n.init || 0, t: tokMon(n) }); });
    sortOrder(order);
    a.combat = { active: true, round: 1, turn: 0, order };
    toast('Iniciativa rolada — combate iniciado!');
  },
  advNext() {
    const cb = curAdv().combat;
    if (!cb.order.length) return false;
    if (!cb.active) { cb.active = true; cb.round = 1; cb.turn = 0; return; }
    const a = curAdv(), down = o => o.kind === 'n' ? ((a.npcs.find(n => n.id === o.id) || {}).hp || 0) <= 0 : o.st === 'down' && (S.chars.find(c => c.id === o.id) || {}).npc;
    // avança pulando monstros já derrotados
    for (let i = 0; i < cb.order.length; i++) {
      cb.turn++;
      if (cb.turn >= cb.order.length) { cb.turn = 0; cb.round++; }
      if (!down(cb.order[cb.turn])) break;
    }
  },
  advRest(el) {
    const longo = el.dataset.m === 'longo';
    if (longo && !confirm(`Aplicar descanso longo a "${targetName()}"?`)) return false;
    targetChars(curAdv()).forEach(c => { const d = calc(c); playState(c, d); if (longo) longRest(c, d); else shortRest(c, d); });
    toast(longo ? `Descanso longo aplicado (${targetName()}).` : `Descanso curto aplicado (${targetName()}).`);
  },
  advEnd() { curAdv().combat = { active: false, round: 1, turn: 0, order: [] }; },
  advHp(el) {
    const a = curAdv(), amt = Math.abs(+el.parentElement.querySelector('input').value || 0) || 1, heal = el.dataset.m === 'heal';
    if (el.dataset.kind === 'c') { const c = S.chars.find(x => x.id === el.dataset.id); if (c) applyHp(c, calc(c), heal ? 'heal' : 'dmg', amt); }
    else { const n = a.npcs.find(x => x.id === el.dataset.id); if (n) n.hp = Math.max(0, Math.min(n.hpMax, n.hp + (heal ? amt : -amt))); }
  },
  advDelNpc(el) { const a = curAdv(); a.npcs = a.npcs.filter(n => n.id !== el.dataset.id); a.combat.order = a.combat.order.filter(o => !(o.kind === 'n' && o.id === el.dataset.id)); },
  advClearDead() { const a = curAdv(); const dead = a.npcs.filter(n => n.hp <= 0).map(n => n.id); a.npcs = a.npcs.filter(n => n.hp > 0); a.combat.order = a.combat.order.filter(o => !(o.kind === 'n' && dead.includes(o.id))); }
});
Object.assign(CH, {
  advTest(el) { S.ui.advTest = el.value; },
  npcPreset(el) {
    const m = MONSTERS.find(x => x[0].toLowerCase() === el.value.trim().toLowerCase()), f = el.form;
    if (m && f) { f.ac.value = m[1]; f.hp.value = m[2]; f.init.value = m[3]; f.atk.value = m[4]; f.dmg.value = m[5]; f.dt.value = m[6]; }
    return false;
  },
  advPartAdd(el) { const p = (curAdv().parts || []).find(x => x.id === el.dataset.pid); if (p && el.value && !p.refs.includes(el.value)) p.refs.push(el.value); },
  advAdd(el) { if (el.value && !curAdv().members.includes(el.value)) curAdv().members.push(el.value); },
  advInit(el) { const cb = curAdv().combat; cb.order[+el.dataset.i].init = +el.value || 0; const curKey = cb.order[cb.turn]; cb.order.sort((x, y) => y.init - x.init); cb.turn = Math.max(0, cb.order.indexOf(curKey)); }
});
FORM.advPartNew = form => {
  const a = curAdv(), kind = form.kind.value === 'local' ? 'local' : 'cap';
  a.parts = a.parts || [];
  const n = a.parts.filter(p => p.kind === kind).length + 1;
  a.parts.push({ id: uid(), name: form.name.value.trim() || (kind === 'local' ? `Local ${n}` : `Capítulo ${n}`), kind, notes: '', refs: [] });
};
FORM.advNpc = form => {
  const a = curAdv(), name = form.name.value.trim() || 'Criatura', qty = Math.max(1, Math.min(20, +form.qty.value || 1));
  for (let i = 1; i <= qty; i++) a.npcs.push({ id: uid(), name: qty > 1 ? `${name} ${i}` : name, ac: +form.ac.value || 10, hp: Math.max(1, +form.hp.value || 1), hpMax: Math.max(1, +form.hp.value || 1), init: +form.init.value || 0,
    atk: +form.atk.value || 0, dmg: /\d/.test(form.dmg.value) ? form.dmg.value.trim() : '', dt: form.dt.value.trim() });
};
