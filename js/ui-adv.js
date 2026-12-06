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
const sceneItem = c => ({ id: c.id, name: c.name || 'Sem nome', portrait: c.portrait || '', sub: raceProps(c).name, desc: c.pubDesc || '' });
const inScene = (a, id) => !!(a.scene && a.scene.items.some(x => x.id === id));
function syncScene(a) {   // mantém a cena igual às fichas (mestre)
  if (!a.scene || !isAdmin()) return;
  let changed = false;
  a.scene.items = a.scene.items.map(x => { const c = S.chars.find(y => y.id === x.id); if (!c) { changed = true; return null; } const n = sceneItem(c); if (stableJSON(n) !== stableJSON(x)) changed = true; return n; }).filter(Boolean);
  if (!a.scene.items.length) { a.scene = null; changed = true; }
  if (changed) save();
}
const stableJSON = o => JSON.stringify(o, Object.keys(o).sort());
const sceneFig = (x, big) => `<figure class="scene-fig${big ? ' big' : ''}"><div class="scene-pic">${x.portrait ? `<img src="${esc(x.portrait)}" alt="">` : icon('ghost')}</div>
  <figcaption><b>${esc(x.name)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}${x.desc ? `<p>${esc(x.desc)}</p>` : ''}</figcaption></figure>`;
function sceneCard(a) {
  const sc = a.scene, adm = isAdmin();
  if (!sc || !sc.items.length) return '';
  return `<div class="card scene-card"><h2>${icon('eye')} Em cena${sc.title ? ` <span class="tag">${esc(sc.title)}</span>` : ''}${adm ? ` <small class="muted">${CLOUD ? 'os jogadores estão vendo isto' : 'o que os jogadores veriam'}</small>` : ''}</h2>
    <div class="scene-row">${sc.items.map(x => `<div class="scene-wrap">${sceneFig(x)}${adm ? `<button class="mini danger" data-act="advSceneDel" data-id="${x.id}" aria-label="Tirar da cena">✕</button>` : ''}</div>`).join('')}</div>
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
  if (!adm && !parts.length) return '';
  const open = id => (S.ui.partOpen || {})[id] !== false;
  const chip = (p, c) => {
    const k = getClass(c);
    return `<span class="part-chip${c.npc ? ' npc' : ''}" style="--cls:${k.color || '#d9a441'}"><span class="pc-open" data-act="selChar" data-id="${c.id}"${tipText(c.name || 'Sem nome', 'Clique para abrir a ficha.')}><span class="badge${c.portrait ? ' has-img' : ''}">${portrait(c, k)}</span><span class="li-txt"><b>${esc(c.name || 'Sem nome')}</b><small>${c.npc ? 'NPC · ' : ''}${esc(k.name)} ${c.level}</small></span></span>${adm && c.npc ? `<button class="mini eye${inScene(a, c.id) ? ' on' : ''}" data-act="advSceneToggle" data-id="${c.id}" data-pid="${p.id}"${tipText(inScene(a, c.id) ? 'Em cena' : 'Mostrar aos jogadores', inScene(a, c.id) ? 'Clique para tirar este NPC da tela dos jogadores.' : 'Mostra nome, retrato, raça e a descrição pública deste NPC para os jogadores da campanha.')}>${icon('eye')}</button>` : ''}${adm ? `<button class="mini danger" data-act="advPartDel" data-pid="${p.id}" data-id="${c.id}" aria-label="Tirar desta divisão">✕</button>` : ''}</span>`;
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
        ${adm && sheets.some(c => c.npc) ? `<button class="mini show-npcs" data-act="advSceneShowPart" data-pid="${p.id}"${tipText('Mostrar NPCs', `Mostra aos jogadores todos os NPCs ${isLoc ? 'deste local' : 'deste capítulo'} (troca o que estiver em cena).`)}>${icon('eye')} Mostrar NPCs</button>` : ''}
        ${adm ? `<span class="part-tools"><button class="mini" data-act="advPartMove" data-pid="${p.id}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Subir">↑</button><button class="mini" data-act="advPartMove" data-pid="${p.id}" data-d="1" ${i === parts.length - 1 ? 'disabled' : ''} aria-label="Descer">↓</button><button class="mini danger" data-act="advPartRemove" data-pid="${p.id}" aria-label="Excluir divisão">✕</button></span>` : ''}</div>
      ${o ? `<div class="part-body">
        <div class="part-chips">${sheets.map(c => chip(p, c)).join('') || '<span class="muted small">Nenhuma ficha aqui ainda.</span>'}</div>
        ${adm ? addSel(p) : ''}
        ${adm ? `<textarea data-ptext="notes" data-pid="${p.id}" placeholder="Anotações ${isLoc ? 'deste local' : 'deste capítulo'}…">${esc(p.notes || '')}</textarea>` : (p.notes ? `<p class="part-notes">${esc(p.notes)}</p>` : '')}
      </div>` : ''}
    </div>`;
  };
  return `<div class="card parts-card"><h2>${icon('book')} Capítulos e locais</h2>
    ${adm ? `<p class="muted small">Divida a campanha em capítulos ou locais e coloque em cada um as fichas (personagens e NPCs) que aparecem ali.${CLOUD ? ' Os jogadores veem as divisões e as fichas dos personagens; as fichas de NPC continuam só suas.' : ''}</p>
    <form class="expr part-form" data-form="advPartNew"><input name="name" placeholder="Ex.: Capítulo 1 — Vila de Barovia" autocomplete="off"><select name="kind"><option value="cap">Capítulo</option><option value="local">Local</option></select><button>Criar</button></form>` : ''}
    ${parts.map(block).join('') || '<p class="muted small">Nenhuma divisão ainda.</p>'}
  </div>`;
}

function renderAdventure() {
  const a = curAdv();
  syncScene(a);
  a.combat = a.combat || { active: false, round: 1, turn: 0, order: [] };
  const members = advMembers(a).map(c => { const d = calc(c); playState(c, d); return { c, d }; });
  const test = S.ui.advTest || 'sk:percepcao';
  const tests = ADV_TESTS();
  const others = S.chars.filter(c => !a.members.includes(c.id) && !c.npc);
  const cb = a.combat;
  const hpCtl = (kind, id) => `<span class="hpctl"><input type="number" min="0" placeholder="0"><button class="mini danger" data-act="advHp" data-kind="${kind}" data-id="${id}" data-m="dmg"${tipText('Dano', 'Subtrai o valor digitado dos PV.')}>−</button><button class="mini heal" data-act="advHp" data-kind="${kind}" data-id="${id}" data-m="heal"${tipText('Cura', 'Soma o valor digitado aos PV.')}>+</button></span>`;
  const bar = (hp, max) => `<div class="hpbar"><i style="width:${max ? Math.max(0, Math.min(100, hp / max * 100)) : 0}%"></i><b>${hp}/${max}</b></div>`;

  const memberRow = ({ c, d }) => {
    const t = memberTest(d, test), who = { who: c.name };
    return `<tr style="--cls:${d.k.color || '#d9a441'}">
      <td><div class="mem" data-act="selChar" data-id="${c.id}"${tipText(c.name, 'Clique para abrir a ficha completa.')}><span class="badge${c.portrait ? ' has-img' : ''}">${portrait(c, d.k)}</span><span><b>${esc(c.name)}</b><small>${esc(d.rp.name)} · ${esc(d.k.name)} ${d.L}</small></span></div>
        ${c.play.cond.length ? `<div class="conds">${c.play.cond.map(n => `<span class="tag bad">${esc(n)}</span>`).join('')}</div>` : ''}</td>
      <td>${bar(c.play.hp, d.hp)}${hpCtl('c', c.id)}</td>
      <td class="c"><b class="big">${d.ac}</b></td>
      <td class="c">${d.passive}</td>
      <td class="nowrap">
        <button class="rollbtn"${rollAttr(d20(d.init), 'Iniciativa', who)}${tipText('Iniciativa', 'Rolar iniciativa só deste personagem.')}>${icon('init')} ${sgn(d.init)}</button>
        <button class="rollbtn"${rollAttr(d20(t.mod), t.label, who)}${tipText(t.label, 'Rola o teste selecionado acima só para este personagem.')}>${icon('d20')} ${sgn(t.mod)}</button>
      </td>
      <td class="atk-cell">${d.attacks.filter(x => !x.natural || d.attacks.length <= 2).slice(0, 3).map(x => `<button class="rollbtn"${rollAttr(d20(x.hit), 'Ataque — ' + x.name, { who: c.name, dmg: x.dmg, dt: x.dt, kind: 'atk' })}${tipText(x.name, `Acerto ${sgn(x.hit)} · dano ${x.dmg} ${x.dt}`)}>${esc(x.name)} ${sgn(x.hit)}</button>`).join('')}</td>
      <td class="r"><button class="mini danger" data-act="advRemove" data-id="${c.id}"${tipText('Remover', 'Tira o personagem desta aventura (não apaga a ficha).')}>✕</button></td></tr>`;
  };

  const orderRows = cb.order.map((o, i) => {
    const isC = o.kind === 'c';
    const m = isC ? members.find(x => x.c.id === o.id) : null, n = !isC ? a.npcs.find(x => x.id === o.id) : null;
    if (!m && !n) return '';
    const name = m ? m.c.name : n.name, hp = m ? m.c.play.hp : n.hp, max = m ? m.d.hp : n.hpMax, ac = m ? m.d.ac : n.ac;
    return `<tr class="${cb.active && i === cb.turn ? 'turn' : ''} ${hp <= 0 ? 'down' : ''}">
      <td class="c"><input type="number" class="initv" data-ch="advInit" data-i="${i}" value="${o.init}"></td>
      <td><b>${esc(name)}</b> ${isC ? '<span class="tag sub">jogador</span>' : ''}${cb.active && i === cb.turn ? ' <span class="tag ok">vez</span>' : ''}</td>
      <td>${bar(hp, max)}${hpCtl(o.kind, o.id)}</td><td class="c">${ac}</td></tr>`;
  }).join('');

  const fresh = lastView !== 'adv|' + a.id;
  lastView = 'adv|' + a.id;
  $('#main').innerHTML = `
  <header class="hero adv" style="--cls:#b3283a">
    <div class="crest${a.image ? ' has-img' : ''}${isAdmin() ? '' : ' ro'}" ${isAdmin() ? 'data-act="advImgMenu"' : ''}${isAdmin() ? tipText(a.image ? 'Imagem da campanha' : 'Adicionar imagem', a.image ? 'Clique para ver maior, trocar ou remover a imagem.' : 'Clique para enviar uma imagem da campanha (JPG, PNG ou WebP). Ela é reduzida automaticamente.') : ''}>${advPic(a)}</div>
    <div class="hero-main"><input class="title-input" data-atext="name" value="${esc(a.name)}" placeholder="Nome da aventura">
      <p>${members.length} personagem(ns) · ${a.npcs.length} monstro(s)/NPC(s)${cb.active ? ` · combate na rodada ${cb.round}` : ''}</p>
      ${cloudAdvInfo(a)}
      <div class="chips">${ADV_ICONS.map(n => `<button class="chip icon-chip ${a.icon === n ? 'on' : ''}" data-act="advIcon" data-n="${n}">${icon(n)}</button>`).join('')}</div></div>
    ${isAdmin() ? `<div class="hero-actions"><button class="ghost danger" data-act="delAdv">Excluir ${CLOUD ? 'campanha' : 'aventura'}</button></div>` : ''}
  </header>
  <section id="content" class="adv-content">
    ${sceneCard(a)}
    <div class="card">
      <h2>${icon('party')} Grupo</h2>
      <div class="row" style="align-items:flex-end">
        <div><label>Teste em grupo</label><select data-ch="advTest">${tests.map(([v, n]) => `<option value="${v}" ${v === test ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><button class="primary" data-act="advGroupRoll" ${members.length ? '' : 'disabled'}${tipText('Rolar para todos', 'Rola o teste escolhido para cada personagem do grupo, já com os bônus de cada um, e mostra os resultados lado a lado. Ótimo para Percepção, Furtividade em grupo e resistências contra o mesmo efeito.')}>${icon('dice')} Rolar para todos</button></div>
        <div><label>Adicionar personagem</label><select data-ch="advAdd"><option value="">Escolha…</option>${others.map(c => `<option value="${c.id}">${esc(c.name)} (${esc(getClass(c).name)} ${c.level})</option>`).join('')}</select></div>
      </div>
      ${groupResult && groupResult.adv === a.id ? `<div class="group-res"><b>${esc(groupResult.label)}</b>${groupResult.rows.map(r => `<span class="gr ${r.nat === 20 ? 'crit' : r.nat === 1 ? 'fumble' : ''}"${tipText(r.name, r.detail)}><small>${esc(r.name)}</small><b>${r.total}</b></span>`).join('')}</div>` : ''}
      ${members.length ? `<div class="scroll-x"><table class="party"><tr><th>Personagem</th><th>Pontos de vida</th><th class="c"${tipText('Classe de Armadura', 'Um ataque acerta se o resultado for igual ou maior que a CA.')}>CA</th><th class="c"${tipText('Percepção passiva', '10 + bônus de Percepção. O mestre compara com a Furtividade de quem tenta passar despercebido, sem precisar pedir rolagem.')}>Perc. passiva</th><th>Rolagens</th><th>Ataques</th><th></th></tr>${members.map(memberRow).join('')}</table></div>`
        : '<p class="muted">Adicione personagens a esta aventura para ver uma linha de cada um, com vida, CA e botões de rolagem.</p>'}
      ${members.length ? `<div class="btn-row"><button class="ghost" data-act="advRest" data-m="curto"${tipText('Descanso curto do grupo', 'Aplica um descanso curto a todos os personagens da aventura: recupera recursos de descanso curto e espaços de pacto.')}>${icon('rest_short')} Descanso curto do grupo</button><button class="ghost" data-act="advRest" data-m="longo"${tipText('Descanso longo do grupo', 'Aplica um descanso longo a todos: PV, espaços de magia e recursos recuperados.')}>${icon('rest_long')} Descanso longo do grupo</button></div>` : ''}
    </div>

    ${partsCard(a)}
    ${docsCard(a)}

    <div class="adv-cols">
      <div class="card">
        <h2>${icon('clash')} Iniciativa ${cb.active ? `<span class="tag ok">Rodada ${cb.round}</span>` : ''}</h2>
        <div class="btn-row">
          <button class="primary" data-act="advInitRoll" ${members.length + a.npcs.length ? '' : 'disabled'}>${icon('init')} Rolar iniciativa de todos</button>
          <button data-act="advNext" ${cb.order.length ? '' : 'disabled'}>${icon('next')} ${cb.active ? 'Próximo turno' : 'Iniciar combate'}</button>
          <button class="ghost" data-act="advEnd" ${cb.order.length ? '' : 'disabled'}>Encerrar</button>
        </div>
        ${orderRows ? `<table class="order"><tr><th class="c">Inic.</th><th>Combatente</th><th>PV</th><th class="c">CA</th></tr>${orderRows}</table>` : '<p class="muted small">Role a iniciativa para montar a ordem dos turnos. Você pode corrigir os valores à mão.</p>'}
      </div>

      <div class="card">
        <h2>${icon('skull')} Monstros e NPCs</h2>
        <form class="npc-form" data-form="advNpc">
          <div><label${tipText('Criatura', 'Digite qualquer nome, ou escolha uma criatura da lista para preencher CA, PV, iniciativa e ataque com os valores de referência (você pode ajustar antes de adicionar).')}>Nome</label><input name="name" list="monsterList" data-ch="npcPreset" placeholder="Digite ou escolha: Lobo atroz, Zumbi, Cria vampírica…" autocomplete="off"></div>
          <div><label>CA</label><input name="ac" type="number" value="12"></div>
          <div><label>PV</label><input name="hp" type="number" value="10"></div>
          <div><label${tipText('Iniciativa', 'Bônus somado ao d20 de iniciativa (normalmente o modificador de Destreza).')}>Inic.</label><input name="init" type="number" value="0"></div>
          <div><label>Qtd.</label><input name="qty" type="number" min="1" max="20" value="1"></div>
          <div><label${tipText('Ataque', 'Bônus de ataque somado ao d20. Deixe o dano vazio se não quiser botão de ataque.')}>Ataque</label><input name="atk" type="number" value="3"></div>
          <div><label>Dano</label><input name="dmg" placeholder="1d6+1" autocomplete="off"></div>
          <div><label>Tipo</label><input name="dt" placeholder="cortante" autocomplete="off"></div>
          <div><label>&nbsp;</label><button class="primary">Adicionar</button></div>
        </form>
        <datalist id="monsterList">${MONSTERS.map(m => `<option value="${esc(m[0])}">CA ${m[1]} · ${m[2]} PV · ataque ${sgn(m[4])} (${m[5]})</option>`).join('')}</datalist>
        ${a.npcs.length ? `<table class="order"><tr><th>Nome</th><th>PV</th><th class="c">CA</th><th>Inic. / ataque</th><th></th></tr>${a.npcs.map(n => `<tr class="${n.hp <= 0 ? 'down' : ''}">
          <td><b>${esc(n.name)}</b></td><td>${bar(n.hp, n.hpMax)}${hpCtl('n', n.id)}</td><td class="c">${n.ac}</td>
          <td class="nowrap"><button class="rollbtn"${rollAttr(d20(+n.init || 0), 'Iniciativa', { who: n.name })}${tipText('Iniciativa', 'Rola a iniciativa só desta criatura.')}>${icon('init')} ${sgn(+n.init || 0)}</button>${n.dmg ? `<button class="rollbtn dmg"${rollAttr(d20(+n.atk || 0), 'Ataque — ' + n.name, { who: n.name, dmg: n.dmg, dt: n.dt || '', kind: 'atk' })}${tipText('Ataque de ' + n.name, `Acerto ${sgn(+n.atk || 0)} · dano ${n.dmg} ${n.dt || ''}. Depois do ataque aparece o botão para rolar o dano.`)}>${icon('clash')} ${sgn(+n.atk || 0)}</button>` : ''}</td>
          <td class="r"><button class="mini danger" data-act="advDelNpc" data-id="${n.id}">✕</button></td></tr>`).join('')}</table>
          <p class="btn-row"><button class="ghost" data-act="advClearDead">Remover derrotados</button></p>` : '<p class="muted small">Cadastre os inimigos e aliados do encontro para controlar vida e iniciativa.</p>'}
      </div>
    </div>

    <div class="card"><h2>${icon('notes')} Anotações da aventura</h2>
      <textarea data-atext="notes" style="min-height:140px" placeholder="Pistas, nomes de NPCs, tesouros, o que aconteceu na última sessão…">${esc(a.notes)}</textarea></div>
  </section>`;
  if (fresh) { $('#main').scrollTop = 0; $('#content').scrollTop = 0; }
}

Object.assign(ACT, {
  selAdv(el) { S.ui.view = 'adv'; S.ui.adv = el.dataset.id; },
  newAdv() { const a = blankAdv(); S.advs.push(a); S.ui.view = 'adv'; S.ui.adv = a.id; },
  delAdv() { const a = curAdv(); if (!a || !confirm(`Excluir a aventura "${a.name}"? As fichas dos personagens não são apagadas.`)) return false; S.advs = S.advs.filter(x => x !== a); S.ui.view = 'char'; },
  advIcon(el) { curAdv().icon = el.dataset.n; },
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
    const rows = advMembers(a).map(c => { const t = memberTest(calc(c), test); const e = doRoll({ expr: d20(t.mod), label: t.label, who: c.name, silent: true }); return { name: c.name, total: e.total, nat: e.nat, detail: e.detail, label: t.label }; });
    if (!rows.length) return false;
    rows.sort((x, y) => y.total - x.total);
    groupResult = { adv: a.id, label: rows[0].label + ' — grupo', rows };
  },
  advInitRoll() {
    const a = curAdv(), order = [];
    advMembers(a).forEach(c => { const d = calc(c); const e = doRoll({ expr: d20(d.init), label: 'Iniciativa', who: c.name, silent: true, adv: null }); order.push({ kind: 'c', id: c.id, init: e.total, tie: d.init }); });
    a.npcs.forEach(n => { const e = doRoll({ expr: d20(+n.init || 0), label: 'Iniciativa', who: n.name, silent: true, adv: null }); order.push({ kind: 'n', id: n.id, init: e.total, tie: +n.init || 0 }); });
    order.sort((x, y) => y.init - x.init || y.tie - x.tie);
    a.combat = { active: true, round: 1, turn: 0, order };
    toast('Iniciativa rolada — combate iniciado!');
  },
  advNext() {
    const cb = curAdv().combat;
    if (!cb.order.length) return false;
    if (!cb.active) { cb.active = true; cb.round = 1; cb.turn = 0; return; }
    const a = curAdv(), down = o => o.kind === 'n' && ((a.npcs.find(n => n.id === o.id) || {}).hp || 0) <= 0;
    // avança pulando monstros já derrotados
    for (let i = 0; i < cb.order.length; i++) {
      cb.turn++;
      if (cb.turn >= cb.order.length) { cb.turn = 0; cb.round++; }
      if (!down(cb.order[cb.turn])) break;
    }
  },
  advRest(el) {
    const longo = el.dataset.m === 'longo';
    if (longo && !confirm('Aplicar descanso longo a todos os personagens desta aventura?')) return false;
    advMembers(curAdv()).forEach(c => { const d = calc(c); playState(c, d); if (longo) longRest(c, d); else shortRest(c, d); });
    toast(longo ? 'Descanso longo: grupo recuperado.' : 'Descanso curto aplicado ao grupo.');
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
