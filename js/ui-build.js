// Abas de criação: Origem, Classe, Atributos, Perícias e Equipamento.
'use strict';

const ALIGNMENTS = ['Leal e Bom', 'Neutro e Bom', 'Caótico e Bom', 'Leal e Neutro', 'Neutro', 'Caótico e Neutro', 'Leal e Mau', 'Neutro e Mau', 'Caótico e Mau'];
const RACE_GROUPS = ['Comuns', 'Linhagens de Ravenloft', 'Exóticas', 'Monstruosas', 'Eberron', 'Outras'];
const asiLine = asi => Object.entries(asi || {}).map(([a, v]) => sgn(v) + ' ' + ABIL_SHORT[a]).join(', ');
const traitList = list => list.map(([n, t]) => `<div class="trait"><b>${esc(n)}</b><p>${esc(t)}</p></div>`).join('');
// ⓘ ao lado de cada opção (raça, classe, subclasse, antecedente): abre logo abaixo uma gaveta com a descrição,
// sem escolher nada. No celular substitui o "segurar o dedo"; no computador o tooltip continua.
// cell: { kind, id, act, active, disabled, btn (html do botão), info (html da descrição), why (motivo de não poder escolher) }
function pickCell(o) {
  const key = o.kind + ':' + o.id, open = S.ui.info === key;
  const choose = o.active ? '<span class="tag ok">✓ Escolhida</span>'
    : o.disabled ? `<span class="muted small">${esc(o.why || '')}</span>`
    : `<button class="mini primary" data-act="${o.act}" data-id="${esc(o.id)}">Escolher</button>`;
  return `<div class="pick-cell${o.active ? ' on' : ''}${open ? ' open' : ''}">${o.btn}<button class="pick-i" data-act="pickInfo" data-k="${esc(key)}" aria-label="Ver descrição" aria-expanded="${open}">${icon('info')}</button></div>`
    + (open ? `<div class="pick-drawer" data-drawer="${esc(key)}">${o.info}<div class="pd-foot">${choose}<button class="mini ghost" data-act="pickInfo" data-k="${esc(key)}">Fechar ▴</button></div></div>` : '');
}
ACT.pickInfo = el => {
  const k = el.dataset.k;
  S.ui.info = S.ui.info === k ? '' : k;
  render();
  const dr = S.ui.info && $(`#content [data-drawer="${CSS.escape(S.ui.info)}"]`);
  if (dr) { const r = dr.getBoundingClientRect(); if (r.bottom > innerHeight - 70 || r.top < 0) dr.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  return false;
};
const spellChip = (s, extra = '') => `<span class="chip spell-chip" data-spell="${esc(s.n)}">${icon('magic')} ${esc(s.n)}${extra}</span>`;

// ---------------------------------------------------------------- descrições (tooltips) de raças, classes, talentos, armas e armaduras
const METHOD_DESC = {
  pointbuy: 'Compra de pontos: todos começam em 8 e você tem 27 pontos para distribuir. Subir até 13 custa 1 ponto por valor; 14 e 15 custam 2 cada. É o método mais equilibrado.',
  array: 'Arranjo padrão: distribua os valores 15, 14, 13, 12, 10 e 8 entre os seis atributos, um em cada.',
  manual: 'Manual: digite os valores combinados com o mestre ou role 4d6 descartando o menor dado para cada atributo.'
};
function raceTip(x) {
  const asi = x.asiFlex ? '+2 em um atributo e +1 em outro (ou +1 em três), à sua escolha' : [asiLine(x.asi), x.asiChoice ? `+${x.asiChoice.amount || 1} em ${x.asiChoice.count || 1} à escolha` : ''].filter(Boolean).join(', ') || 'definidos pela sub-raça';
  const rows = [['Atributos', asi], ['Tamanho', x.size], ['Deslocamento', fmtM(x.speed) + Object.entries(x.speeds || {}).map(([n, v]) => `, ${n} ${fmtM(v)}`).join('')],
    x.darkvision ? ['Visão no escuro', fmtM(x.darkvision)] : null, (x.resist || []).length ? ['Resistência', x.resist.join(', ')] : null].filter(Boolean);
  return `<div class="tt-title">${esc(x.name)}</div><div class="tt-sub">${esc(SOURCES[x.src] || x.src)}</div>
    <div class="tt-body">${esc(RACE_LORE[x.id] || '')}</div>
    <div class="tt-grid">${rows.map(([a, b]) => `<b>${a}</b><span>${esc(b)}</span>`).join('')}</div>
    <div class="tt-body">${x.traits.map(t => '• <b>' + esc(t[0]) + ':</b> ' + esc(firstSentence(t[1]))).join('<br>')}</div>
    ${(x.subraces || []).length ? `<div class="tt-foot">Sub-raças: ${x.subraces.map(s => esc(s.name)).join(', ')}</div>` : ''}`;
}
const CASTER_LABEL = { full: 'Conjurador completo', half: 'Meio-conjurador (a partir do 2º nível)', pact: 'Magia de Pacto', artificer: 'Meio-conjurador (desde o 1º nível)' };
function classTip(x) {
  const lore = CLASS_LORE[x.id] || {};
  const rows = [['Papel', lore.papel], ['Dificuldade', lore.dif], ['Dado de Vida', 'd' + x.hd], ['Atributo principal', x.primary], ['Resistências', x.saves.map(a => ABIL_NAME[a]).join(' e ')],
    ['Armaduras', x.armor || 'nenhuma'], ['Armas', x.weapons], x.caster ? ['Magia', `${CASTER_LABEL[x.caster]} · ${ABIL_NAME[x.castAbility]}`] : ['Magia', 'não conjura pela classe']].filter(r => r && r[1]);
  return `<div class="tt-title">${esc(x.name)}</div><div class="tt-sub">${esc(x.desc || '')}</div>
    <div class="tt-grid">${rows.map(([a, b]) => `<b>${a}</b><span>${esc(b)}</span>`).join('')}</div>
    ${lore.estilo ? `<div class="tt-body"><b>Como joga:</b> ${esc(lore.estilo)}</div>` : ''}
    <div class="tt-up"><b>No 1º nível:</b> ${(x.features[1] || []).map(f => esc(f[0])).join(', ')}</div>
    ${lore.dica ? `<div class="tt-foot">${esc(lore.dica)}</div>` : ''}`;
}
const featTip = f => tipBox(esc(f.name), [esc(SOURCES[f.src] || f.src), f.req ? 'Requisito: ' + esc(f.req) : ''].filter(Boolean).join(' · '),
  esc(f.desc) + (f.asi ? `<br><br><b>Atributo:</b> +${f.asi.amount || 1} em ${f.asi.from.map(a => ABIL_NAME[a]).join(' ou ')}` : ''));
// lista de talentos em botões, com filtro e descrição ao passar o mouse
function featPicker(sel, act, key) {
  return `<input data-filter="feat" data-keep="${key}Filter" placeholder="🔍 Filtrar talentos pelo nome…" autocomplete="off">
    <div class="chips feat-pick" data-keep="${key}List">${FEATS.map(f => `<button class="chip ${sel === f.id ? 'on' : ''}" data-act="${act}" data-id="${f.id}" data-name="${esc((f.name + ' ' + f.en).toLowerCase())}"${tip(featTip(f))}>${esc(f.name)}${f.req ? ' <small>*</small>' : ''}</button>`).join('')}</div>
    <p class="muted small">Passe o mouse para ver o que cada talento faz. Os marcados com * têm requisito.</p>`;
}
function weaponTip(w, d) {
  const prof = d ? weaponProficient(d, w) : true;
  const props = (w.props || []).map(p => { const [id, v] = p.split(':'); const [n, t] = WEAPON_PROP[id] || [id, '']; return `• <b>${esc(n)}${v ? ' (' + esc(v) + ')' : ''}:</b> ${esc(t)}`; });
  return `<div class="tt-title">${esc(w.n)}</div><div class="tt-sub">Arma ${w.cat === 'marcial' ? 'marcial' : 'simples'} ${w.rng ? 'à distância' : 'corpo a corpo'}</div>
    <div class="tt-grid"><b>Dano</b><span>${esc(w.dmg)} ${esc(w.dt)}</span>${w.rng ? `<b>Alcance</b><span>${esc(w.rng)}</span>` : ''}<b>Proficiência</b><span>${prof ? 'você é proficiente' : 'você NÃO é proficiente (não soma o bônus de proficiência)'}</span></div>
    ${props.length ? `<div class="tt-body">${props.join('<br>')}</div>` : '<div class="tt-body">Sem propriedades especiais.</div>'}
    <div class="tt-foot">${esc(DAMAGE_DESC[w.dt] || '')}</div>`;
}
function attackTip(a, d) {
  if (a.custom) return tipBox(esc(a.name), 'Ataque personalizado', 'Valores digitados por você na tabela de armas.');
  const head = a.weapon ? weaponTip(a.weapon, d) : tipBox(esc(a.name), 'Arma natural', esc(a.notes || ''));
  const calc = a.abil ? `<div class="tt-up"><b>Acerto ${sgn(a.hit)}</b> = ${ABIL_SHORT[a.abil]} ${sgn(d.md[a.abil])}${a.prof ? ' + proficiência ' + d.pb : ''}${a.bonus ? ' + bônus mágico ' + a.bonus : ''}${/Arquearia/.test(a.notes) ? ' + Arquearia 2' : ''}<br><b>Dano ${esc(a.dmg)}</b> ${esc(a.dt)}</div>` : '';
  return head + calc;
}
function armorTip(a, d) {
  const ca = !a.type ? '10 + DES' : `${a.base}${a.dex === 99 ? ' + DES' : a.dex ? ' + DES (máx. +2)' : ''}`;
  const ok = !a.type || d.aprof.has(a.type);
  return `<div class="tt-title">${esc(a.name)}</div><div class="tt-sub">${a.type ? 'Armadura ' + a.type : 'Sem armadura'}</div>
    <div class="tt-grid"><b>CA</b><span>${ca}</span>${a.str ? `<b>Força mínima</b><span>${a.str}</span>` : ''}<b>Furtividade</b><span>${a.stealth ? 'desvantagem' : 'normal'}</span><b>Proficiência</b><span>${ok ? 'você pode usar' : 'sua classe NÃO é proficiente'}</span></div>
    <div class="tt-body">${esc(ARMOR_DESC[a.id] || '')}</div>${a.type ? `<div class="tt-foot">${esc(ARMOR_TYPE_DESC[a.type] || '')}</div>` : ''}`;
}
function armorPicker(c, d) {
  const grp = (label, list) => `<div class="pick-group"><small>${label}</small>${list.map(a => `<button class="chip ${c.armor === a.id ? 'on' : ''} ${a.type && !d.aprof.has(a.type) ? 'locked' : ''}" data-act="armor" data-id="${a.id}"${tip(armorTip(a, d))}>${esc(a.name)} <small>CA ${a.base}${a.dex === 99 ? '+DES' : a.dex ? '+DES≤2' : ''}</small></button>`).join('')}</div>`;
  return `<label>Armadura vestida</label>${grp('—', ARMORS.filter(a => !a.type))}${grp('Leves', ARMORS.filter(a => a.type === 'leve'))}${grp('Médias', ARMORS.filter(a => a.type === 'média'))}${grp('Pesadas', ARMORS.filter(a => a.type === 'pesada'))}
    <p class="muted small">As tracejadas são armaduras em que sua classe não é proficiente.</p>`;
}
function weaponPicker(c, d) {
  const grp = (label, cat) => `<div class="pick-group"><small>${label}</small>${WEAPONS.filter(w => w.cat === cat && w.id !== 'desarmado').map(w => `<button class="chip ${weaponProficient(d, w) ? '' : 'locked'}" data-act="addWeapon" data-id="${w.id}"${tip(weaponTip(w, d))}>${esc(w.n)} <small>${w.dmg}</small></button>`).join('')}</div>`;
  return `<div class="btn-row"><button class="${S.ui.wOpen ? 'primary' : ''}" data-act="toggleW">${icon('sword')} ${S.ui.wOpen ? 'Fechar lista de armas' : 'Adicionar arma'}</button><button class="ghost" data-act="addCustomAtk"${tipText('Ataque personalizado', 'Para armas mágicas diferentes, ataques de monstros ou qualquer coisa fora da lista: você digita o bônus e o dano.')}>+ Ataque personalizado</button></div>
    ${S.ui.wOpen ? `<div class="detail">${grp('Simples', 'simples')}${grp('Marciais', 'marcial')}<p class="muted small">Clique para adicionar. As tracejadas são armas em que você não é proficiente.</p></div>` : ''}`;
}

// ---------------------------------------------------------------- ORIGEM
TABS.origem = { label: 'Origem', icon: 'scroll', render(c, d) {
  const rp = d.rp, r = rp.race;
  const groups = [...RACE_GROUPS, ...new Set(RACES.map(x => x.group).filter(g => !RACE_GROUPS.includes(g)))];
  const raceBtn = x => {
    const asi = x.asiFlex ? '+2 e +1 livres' : (Object.keys(x.asi || {}).length === 6 ? '+1 em tudo' : asiLine(x.asi)) + (x.asiChoice ? ' + escolha' : '');
    return pickCell({ kind: 'race', id: x.id, act: 'race', active: x.id === c.race, info: raceTip(x),
      btn: `<button class="pick ${x.id === c.race ? 'active' : ''}" data-act="race" data-id="${x.id}"${tip(raceTip(x))}>
      ${icon(raceIcon(x.id))}<span><b>${esc(x.name)}</b><small>${esc(asi || '—')}</small></span>${srcTag(x.src)}</button>` });
  };
  const slots = raceBonusSlots(c, rp);
  const slotHtml = slots.map((s, i) => {
    if (s.fixed) return `<span class="chip on">+${s.amount} ${ABIL_NAME[s.fixed]}</span>`;
    const taken = slots.map((x, j) => (j !== i ? x.fixed || c.flexPicks[j] : null)).filter(Boolean);
    return `<select data-ch="flexPick" data-i="${i}"><option value="">+${s.amount} em…</option>${ABILS.filter(([a]) => !s.exclude.includes(a)).map(([a, n]) =>
      `<option value="${a}" ${c.flexPicks[i] === a ? 'selected' : ''} ${taken.includes(a) && c.flexPicks[i] !== a ? 'disabled' : ''}>+${s.amount} ${n}</option>`).join('')}</select>`;
  }).join(' ');
  const rf = c.raceFeat && FEAT_ID.get(c.raceFeat.id);
  const infoChip = (label, title, text) => `<span class="chip info-chip"${tipText(title, text)}>${esc(label)}</span>`;
  const info = [
    infoChip(`Tamanho ${rp.size}`, 'Tamanho', 'Criaturas Pequenas e Médias ocupam um espaço de 1,5 m. Criaturas Pequenas têm desvantagem ao atacar com armas pesadas.'),
    infoChip(`Deslocamento ${fmtM(rp.speed)}`, 'Deslocamento', 'Quanto você pode andar em um turno. Terreno difícil custa o dobro. Cada quadrado do mapa vale 1,5 m.'),
    ...Object.entries(rp.speeds).map(([n, v]) => infoChip(`${n} ${fmtM(v)}`, 'Deslocamento especial', `Você tem deslocamento de ${n} sem precisar de testes para se mover dessa forma.`)),
    rp.darkvision ? infoChip(`Visão no escuro ${fmtM(rp.darkvision)}`, 'Visão no escuro', 'Até essa distância, você enxerga na penumbra como se fosse luz plena e na escuridão como se fosse penumbra (em tons de cinza). Não funciona em escuridão mágica.') : '',
    ...rp.resist.map(x => infoChip('Resistência: ' + x, 'Resistência a dano', `Você sofre apenas metade do dano de ${x}.`)),
    infoChip('Idiomas: ' + rp.langs, 'Idiomas', 'Línguas que você fala, lê e escreve. O antecedente pode dar outras.')
  ].filter(Boolean);
  const bg = d.bg;
  const bgCh = d.skillGroups.find(g => g.key === 'bgSkills');
  const dragon = DRAGONS.find(x => x.id === c.dragon) || DRAGONS[0];

  return `
  <div class="card" data-sec="id">
    <h2>${icon('notes')} Identidade</h2>
    <div class="id-wrap">
    <div class="id-portrait${c.portrait ? ' has-img' : ''}" data-act="portraitMenu" style="--cls:${d.k.color || '#d9a441'}"${tipText('Retrato', 'Clique para enviar ou trocar a imagem do personagem. Ela aparece na lista, no topo da ficha, na ficha para imprimir e na aventura.')}>
      ${c.portrait ? `<img src="${esc(c.portrait)}" alt="">` : `${icon(d.k.icon || d.k.id)}<small>Enviar imagem</small>`}</div>
    <div class="id-fields">
    <div class="row">
      <div><label>Nome do personagem</label><input data-text="name" value="${esc(c.name)}"></div>
      <div><label>Jogador</label><input data-text="player" value="${esc(c.player)}"></div>
      ${cloudOwnerField(c)}
    </div>
    ${c.npc ? `<label${tipText('Descrição pública', 'É o que os jogadores leem quando você mostra este NPC em cena: aparência, primeira impressão. Não coloque segredos aqui.')}>Descrição para os jogadores</label><textarea data-text="pubDesc" class="pub-desc" placeholder="Ex.: Mulher alta de capa vermelha, fala baixo e observa todos com desconfiança.">${esc(c.pubDesc || '')}</textarea>
    <label${tipText('Lugar', 'Agrupa os NPCs em caixas na barra lateral (ex.: Vila de Barovia, Vallaki, Floresta). Escreva um lugar novo ou escolha um que já existe. Deixe vazio para ficar em "Sem lugar". Os jogadores não veem.')}>Lugar (caixa na lista de NPCs)</label><input data-text="npcPlace" list="npcPlaceList" value="${esc(c.npcPlace || '')}" placeholder="Ex.: Vila de Barovia" autocomplete="off"><datalist id="npcPlaceList">${npcPlaces().map(p => `<option value="${esc(p)}">`).join('')}</datalist>` : ''}
    ${!CLOUD || isAdmin() ? `<label class="inline npc-flag"${tipText('Ficha de NPC', 'Coloca esta ficha na seção NPCs da barra lateral e tira do grupo da campanha.' + (CLOUD ? ' No site, fichas de NPC do mestre não aparecem para os jogadores.' : ''))}><input type="checkbox" data-ch="npcFlag" ${c.npc ? 'checked' : ''}> Ficha de NPC</label>` : ''}
    <label${tipText('Tendência', 'Resume a bússola moral do personagem em dois eixos: Leal–Caótico (respeito a regras) e Bom–Mau (preocupação com os outros). É um guia de interpretação, não uma regra.')}>Tendência</label>
    <div class="chips align-pick">${ALIGNMENTS.map(a => `<button class="chip ${c.alignment === a ? 'on' : ''}" data-act="align" data-v="${a}"${tipText(a, ALIGN_DESC[a])}>${a}</button>`).join('')}</div>
    </div></div>
    <p class="btn-row"><button class="ghost" data-act="exportChar">Exportar personagem</button><button class="ghost" data-act="dupChar">Duplicar</button><button class="ghost danger" data-act="delChar">Excluir</button></p>
  </div>

  <div class="card" data-sec="raca">
    <h2>${icon('dna')} Raça</h2>
    ${groups.map(g => { const list = RACES.filter(x => x.group === g); return list.length ? `<h4>${esc(g)}</h4><div class="grid-pick">${list.map(raceBtn).join('')}</div>` : ''; }).join('')}
    <div class="detail">
      <h3>${icon(raceIcon(r.id))} ${esc(rp.name)} ${srcTag((rp.sub && rp.sub.src) || r.src)}</h3>
      <p class="lore">${esc(RACE_LORE[r.id] || '')}${rp.sub && SUBRACE_LORE[r.id + '/' + rp.sub.id] ? ` <b>${esc(rp.sub.name)}:</b> ${esc(SUBRACE_LORE[r.id + '/' + rp.sub.id])}` : ''}</p>
      ${(r.subraces || []).length ? `<div class="chips">${r.subraces.map(s => `<button class="chip ${rp.sub && rp.sub.id === s.id ? 'on' : ''}" data-act="subrace" data-id="${s.id}"${tip(tipBox(esc(s.name), esc(asiLine(s.asi)), (SUBRACE_LORE[r.id + '/' + s.id] ? esc(SUBRACE_LORE[r.id + '/' + s.id]) + '<br><br>' : '') + (s.traits || []).map(t => '• <b>' + esc(t[0]) + ':</b> ' + esc(t[1])).join('<br>')))}>${esc(s.name)}</button>`).join('')}</div>` : ''}
      <div class="asi-row"><b>Bônus de atributo:</b> ${rp.asiFlex ? `<select data-ch="field" data-f="flexMode"><option value="2-1" ${c.flexMode !== '1-1-1' ? 'selected' : ''}>+2 e +1</option><option value="1-1-1" ${c.flexMode === '1-1-1' ? 'selected' : ''}>+1, +1 e +1</option></select>` : ''} ${slotHtml}
        ${rp.asiFlex ? '' : `<label class="inline"${tipText('Atributos flexíveis', 'Regra opcional do Caldeirão de Tasha: em vez dos bônus fixos da raça, você distribui os mesmos valores nos atributos que quiser.')}><input type="checkbox" data-ch="flexAsi" ${c.flexAsi ? 'checked' : ''}> flexíveis (Tasha)</label>`}</div>
      <div class="row">
        ${rp.dragonChoice || (d.sc && /drac/i.test(d.sc.id)) ? `<div><label>Ancestral dracônico</label><select data-ch="field" data-f="dragon">${DRAGONS.map(g => `<option value="${g.id}" ${c.dragon === g.id ? 'selected' : ''}>${g.name} — ${g.dmg}</option>`).join('')}</select></div>` : ''}
        ${rp.cantripChoice ? `<div><label>Truque racial (lista de ${CLASS_CODES[rp.cantripChoice] || 'mago'})</label><select data-ch="field" data-f="raceCantrip"><option value="">—</option>${SPELLS.filter(s => s.l === 0 && s.cl.includes(rp.cantripChoice)).map(s => `<option ${c.raceCantrip === s.n ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</select></div>` : ''}
        ${rp.feat ? `${rf && rf.asi && rf.asi.from.length > 1 ? `<div><label>Atributo do talento (+${rf.asi.amount || 1})</label><select data-ch="raceFeatAbil"><option value="">—</option>${rf.asi.from.map(a => `<option value="${a}" ${c.raceFeat.abil === a ? 'selected' : ''}>${ABIL_NAME[a]}</option>`).join('')}</select></div>` : ''}` : ''}
      </div>
      ${rp.feat ? `<label>Talento racial ${rf ? '' : '<span class="tag bad">escolha um</span>'}</label>${featPicker(c.raceFeat && c.raceFeat.id, 'raceFeatPick', 'raceFeat')}` : ''}
      ${rf ? `<div class="trait"><b>${esc(rf.name)}</b> ${srcTag(rf.src)}<p>${esc(rf.desc)}${rf.req ? ` <i>(Requisito: ${esc(rf.req)})</i>` : ''}</p></div>` : ''}
      <div class="chips">${info.join('')}</div>
      ${rp.dragonChoice ? `<div class="trait"><b>Seu sopro</b><p>${d.L >= 16 ? 5 : d.L >= 11 ? 4 : d.L >= 6 ? 3 : 2}d6 de ${dragon.dmg} em ${dragon.area}; resistência de ${ABIL_NAME[dragon.save]} CD ${8 + d.md.con + d.pb}. Resistência a ${dragon.dmg}.</p></div>` : ''}
      ${traitList(rp.traits)}
      ${rp.spells.length ? `<div class="trait"><b>Magias inatas</b><p class="chips">${rp.spells.map(s => { const sp = spellEn(s.en); return `<span class="chip ${d.L >= (s.lvl || 1) ? 'on' : 'locked'}" data-spell="${esc(sp.n)}">${esc(sp.n)} <small>${ordinal(s.lvl || 1)} nível${s.note ? ' · ' + esc(s.note) : ''}</small></span>`; }).join('')}</p></div>` : ''}
    </div>
  </div>

  <div class="card" data-sec="bg">
    <h2>${icon('bg')} Antecedente</h2>
    <p class="muted small">O antecedente diz quem você era antes de se aventurar e dá duas perícias. Toque no ⓘ (ou passe o mouse) para ver os detalhes.</p>
    <div class="grid-pick small-pick">
      ${BACKGROUNDS.map(b => { const info = tipBox(esc(b.name), esc(SOURCES[b.src] || b.src), esc(b.desc) + '<br><br><b>Perícias:</b> ' + ([...(b.skills || []).map(s => SKILL_NAME[s]), b.skillChoice ? `escolha ${b.skillChoice.n}` : ''].filter(Boolean).join(', ')) + '<br><b>' + esc(b.feature[0]) + ':</b> ' + esc(b.feature[1]));
        return pickCell({ kind: 'bg', id: b.id, act: 'bg', active: c.bg === b.id, info, btn: `<button class="pick ${c.bg === b.id ? 'active' : ''}" data-act="bg" data-id="${b.id}"${tip(info)}>
        <span><b>${esc(b.name)}</b><small>${(b.skills || []).map(s => SKILL_NAME[s]).join(', ') || 'perícias à escolha'}</small></span>${srcTag(b.src)}</button>` }); }).join('')}
      <div class="pick-cell${c.bg === 'outro' ? ' on' : ''}"><button class="pick ${c.bg === 'outro' ? 'active' : ''}" data-act="bg" data-id="outro"><span><b>Outro…</b><small>digite o nome e escolha 2 perícias</small></span></button></div>
    </div>
    ${bg ? `<div class="detail">
      ${bg.custom ? `<div class="row"><div><label>Nome do antecedente</label><input data-text="bgCustom" value="${esc(c.bgCustom)}" placeholder="Ex.: Caçador de vampiros"></div></div>` : `<h3>${esc(bg.name)} ${srcTag(bg.src)}</h3><p class="muted">${esc(bg.desc)}</p>`}
      ${(bg.skills || []).length ? `<p><b>Perícias:</b> ${bg.skills.map(s => `<span class="chip on">${SKILL_NAME[s]}</span>`).join(' ')}</p>` : ''}
      ${bgCh ? `<p><b>Escolha ${bgCh.n} perícia${bgCh.n > 1 ? 's' : ''}</b> <span class="tag ${bgCh.picked.length === bgCh.n ? 'ok' : ''}">${bgCh.picked.length}/${bgCh.n}</span></p>${skillChips(bgCh, d)}` : ''}
      ${bg.custom ? '' : `<table class="info">
        <tr><th>Ferramentas</th><td>${esc(bg.tools || '—')}</td></tr><tr><th>Idiomas</th><td>${esc(bg.langs || '—')}</td></tr><tr><th>Equipamento</th><td>${esc(bg.equip || '—')}</td></tr></table>
        <div class="trait"><b>${esc(bg.feature[0])}</b><p>${esc(bg.feature[1])}</p></div>`}
    </div>` : ''}
  </div>

  <div class="card">
    <h2>${icon('talk')} Personalidade e anotações</h2>
    <div class="row">
      <div><label>Traços de personalidade</label><textarea data-text="persona.tracos">${esc(c.persona.tracos)}</textarea></div>
      <div><label>Ideais</label><textarea data-text="persona.ideais">${esc(c.persona.ideais)}</textarea></div>
    </div>
    <div class="row">
      <div><label>Vínculos</label><textarea data-text="persona.vinculos">${esc(c.persona.vinculos)}</textarea></div>
      <div><label>Defeitos</label><textarea data-text="persona.defeitos">${esc(c.persona.defeitos)}</textarea></div>
    </div>
    <label${tipText('Idiomas e proficiências extras', 'Anote aqui idiomas, ferramentas, instrumentos e jogos que vêm do antecedente, de talentos ou do mestre. Aparece na ficha impressa.')}>Idiomas e proficiências extras</label><textarea data-text="profs" style="min-height:52px" placeholder="Ex.: Élfico, ferramentas de ladrão, alaúde…">${esc(c.profs || '')}</textarea>
    <label>Anotações e histórico</label><textarea data-text="notes" style="min-height:110px">${esc(c.notes)}</textarea>
  </div>`;
} };

// chips de escolha de perícia de um grupo (antecedente, raça, classe, bônus)
function skillChips(g, d) {
  const owner = new Map();
  d.skills.forEach(s => { if (s.fixed) owner.set(s.id, s.fixed); });
  d.skillGroups.forEach(o => { if (o !== g) o.picked.forEach(s => owner.set(s, o.label)); });
  return `<div class="chips">${g.from.map(id => {
    const sk = d.skills.find(s => s.id === id), on = g.picked.includes(id), other = owner.get(id);
    return `<button class="chip ${on ? 'on' : ''}" data-act="skillPick" data-key="${g.key}" data-id="${id}" ${other ? 'disabled' : ''}${tipText(sk.name, sk.desc, ABIL_NAME[sk.a] + (other ? ' · já vem de: ' + other : ''))}>${sk.name} <small>${ABIL_SHORT[sk.a]}</small></button>`;
  }).join('')}</div>`;
}

// ---------------------------------------------------------------- CLASSE
const subclassTip = s => tipBox(esc(s.name), esc(SOURCES[s.src] || s.src), esc(s.desc) + '<br><br>' +
  Object.entries(s.features).map(([lv, fs]) => `<b>${lv}º:</b> ${fs.map(f => esc(f[0])).join(', ')}`).join('<br>'));

TABS.classe = { label: 'Classe', icon: 'sword', render(c, d) {
  const k = d.k, subs = subclassList(k), lore = CLASS_LORE[k.id] || {};
  return `
  <div class="card">
    <h2>${icon('sword')} Classe</h2>
    <div class="grid-pick">${CLASSES.map(x => pickCell({ kind: 'cls', id: x.id, act: 'cls', active: x.id === c.cls, info: classTip(x),
      btn: `<button class="pick cls ${x.id === c.cls ? 'active' : ''}" style="--cls:${x.color || '#d9a441'}" data-act="cls" data-id="${x.id}"${tip(classTip(x))}>
      ${icon(x.icon || x.id)}<span><b>${esc(x.name)}</b><small>d${x.hd} · ${esc(x.primary)}</small></span>${srcTag(x.src)}</button>` })).join('')}</div>
    <div class="detail">
      <h3>${icon(k.icon || k.id)} ${esc(k.name)} ${lore.papel ? `<span class="tag sub">${esc(lore.papel)}</span>` : ''}${lore.dif ? `<span class="tag"${tipText('Dificuldade', 'Quanto a classe exige de quem joga: quantidade de escolhas, recursos para administrar e regras para lembrar.')}>${esc(lore.dif)}</span>` : ''}</h3>
      <p class="lore">${esc(k.desc || '')}</p>
      ${lore.estilo ? `<p><b>Como joga:</b> ${esc(lore.estilo)}</p>` : ''}${lore.dica ? `<p class="muted"><b>Dica:</b> ${esc(lore.dica)}</p>` : ''}
      <table class="info">
        <tr><th${tipText('Dado de Vida', 'Define seus pontos de vida: no 1º nível você recebe o valor máximo do dado + CON; a cada nível, rola o dado (ou usa a média) + CON. Também é o dado que você gasta para se curar em descansos curtos.')}>Dado de Vida</th><td>d${k.hd} (PV no 1º nível: ${k.hd} + CON)</td></tr>
        <tr><th${tipText('Proficiência em resistências', 'Nos testes de resistência desses dois atributos você soma o bônus de proficiência.')}>Resistências</th><td>${k.saves.map(a => ABIL_NAME[a]).join(' e ')}</td></tr>
        <tr><th>Armaduras</th><td>${esc(k.armor || '—')}</td></tr><tr><th>Armas</th><td>${esc(k.weapons || '—')}</td></tr><tr><th>Ferramentas</th><td>${esc(k.tools || '—')}</td></tr>
        <tr><th>Perícias</th><td>Escolha ${k.skillsN}${k.skillList === 'any' ? ' quaisquer' : ': ' + k.skillList.map(s => SKILL_NAME[s]).join(', ')}</td></tr>
        ${k.caster ? `<tr><th>Conjuração</th><td>${{ full: 'Conjurador completo', half: 'Meio-conjurador (a partir do 2º nível)', pact: 'Magia de Pacto', artificer: 'Meio-conjurador (desde o 1º nível)' }[k.caster]} · ${ABIL_NAME[k.castAbility]}</td></tr>` : ''}
      </table>
    </div>
  </div>

  <div class="card">
    <h2>${icon('stairs')} Nível</h2>
    <div class="level-box">
      <div class="level-num">${c.level}</div>
      <div><button class="primary" data-act="levelup" ${c.level >= 20 ? 'disabled' : ''}>${icon('up')} ${levelBtnLabel(c)}</button>
        <button class="ghost" data-act="leveldown" ${c.level <= 1 ? 'disabled' : ''}>▼ Descer nível</button>
        <p class="muted small">${masterGrants(c) ? 'Você vê o que muda e libera o nível; o jogador sobe e faz as escolhas.' : 'Ao subir, você vê tudo o que muda e faz as escolhas do novo nível.'}</p></div>
      ${d.extras.length || d.resources.length ? `<table class="info compact">${d.extras.map(x => `<tr><th${tipText(x.label, featureDesc(c, d, x.label) || 'Valor da sua classe neste nível. Veja a evolução completa na aba Progressão.')}>${esc(x.label)}</th><td>${esc(x.value)}</td></tr>`).join('')}</table>` : ''}
    </div>
  </div>

  <div class="card" data-sec="sub">
    <h2>${icon('crown')} ${esc(k.subclassType)}</h2>
    ${d.L < k.subclassLevel ? `<p class="muted">Você escolhe no <b>${ordinal(k.subclassLevel)} nível</b>. Toque no ⓘ (ou passe o mouse) para conhecer as opções:</p>` : !d.sc ? '<p class="warn">Escolha uma opção:</p>' : ''}
    <div class="grid-pick sub-pick">${subs.map(s => pickCell({ kind: 'sub', id: s.id, act: 'subclass', active: c.subclass === s.id && !!d.sc, disabled: d.L < k.subclassLevel, why: `Escolha no ${ordinal(k.subclassLevel)} nível.`, info: subclassTip(s),
      btn: `<button class="pick ${c.subclass === s.id && d.sc ? 'active' : ''}" ${d.L < k.subclassLevel ? 'disabled' : ''} data-act="subclass" data-id="${s.id}"${tip(subclassTip(s))}>
      <span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></span>${srcTag(s.src)}</button>` })).join('') || '<p class="muted">Nenhuma opção cadastrada.</p>'}</div>
  </div>

  ${d.groups.map((g, gi) => `<div class="card" data-sec="grp${gi}">
    <h2>${icon('star')} ${esc(g.name)} <span class="counter tag ${g.picked.length === g.count ? 'ok' : g.picked.length > g.count ? 'bad' : ''}">${g.picked.length} / ${g.count}</span></h2>
    ${g.sub ? `<p class="muted small">Opção de ${esc(g.sub)}.</p>` : ''}
    <div class="chips">${g.options.map(o => { const locked = o.minLvl && o.minLvl > d.L; return `<button class="chip ${g.picked.includes(o.n) ? 'on' : ''} ${locked ? 'locked' : ''}" data-act="choicePick" data-g="${esc(g.id)}" data-n="${esc(o.n)}" ${locked ? 'disabled' : ''}${tip(tipBox(esc(o.n), [o.minLvl ? `Requer ${o.minLvl}º nível` : '', o.req ? 'Requisito: ' + esc(o.req) : '', o.src && SOURCES[o.src] ? esc(SOURCES[o.src]) : ''].filter(Boolean).join(' · '), esc(o.d)))}>${esc(o.n)}${locked ? ` <small>${o.minLvl}º</small>` : ''}</button>`; }).join('')}</div>
    ${g.picked.length ? `<div class="picked">${g.picked.map(n => { const o = g.options.find(x => x.n === n); return `<div class="trait"><b>${esc(n)}</b><p>${esc(o.d)}</p></div>`; }).join('')}</div>` : ''}
  </div>`).join('')}`;
} };

// ---------------------------------------------------------------- ATRIBUTOS
TABS.atributos = { label: 'Atributos', icon: 'for', render(c, d) {
  let spent = 0;
  if (c.method === 'pointbuy') for (const [a] of ABILS) spent += POINT_COST[c.base[a]] ?? 99;
  const asiRows = asiLevels(d.k).filter(lv => lv <= d.L);
  return `
  <div class="card" data-sec="attr">
    <h2>${icon('for')} Valores de habilidade</h2>
    <div class="row" style="align-items:flex-end">
      <div style="max-width:300px"><label>Método</label><select data-ch="method">
        <option value="pointbuy" ${c.method === 'pointbuy' ? 'selected' : ''}>Compra de pontos (27)</option>
        <option value="array" ${c.method === 'array' ? 'selected' : ''}>Arranjo padrão (15, 14, 13, 12, 10, 8)</option>
        <option value="manual" ${c.method === 'manual' ? 'selected' : ''}>Manual / rolagem de dados</option></select></div>
      <div>${c.method === 'pointbuy' ? `<span class="points ${spent > 27 ? 'err' : spent === 27 ? 'okc' : ''}">Pontos gastos: <b>${spent}</b> / 27</span>` : ''}
        ${c.method === 'manual' ? `<button data-act="roll4d6">${icon('dice')} Rolar 4d6 (descarta o menor) para todos</button>` : ''}</div>
    </div>
    <p class="muted small">${METHOD_DESC[c.method] || ''}</p>
    <table class="abil-table">
      <tr><th>Atributo</th><th class="c">Base</th><th class="c">Raça</th><th class="c">Níveis</th><th class="c">Talentos</th><th class="c">Total</th><th class="c">Mod.</th></tr>
      ${ABILS.map(([a, n]) => {
        const p = d.parts[a];
        let input;
        if (c.method === 'pointbuy') input = `<button class="step" data-act="pb" data-a="${a}" data-d="-1" ${c.base[a] <= 8 ? 'disabled' : ''}>−</button><b class="pbv">${c.base[a]}</b><button class="step" data-act="pb" data-a="${a}" data-d="1" ${c.base[a] >= 15 ? 'disabled' : ''}>+</button>`;
        else if (c.method === 'array') input = `<select data-ch="arr" data-a="${a}"><option value="">—</option>${STANDARD_ARRAY.map(v => `<option ${+c.base[a] === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
        else input = `<input type="number" min="1" max="20" data-ch="manual" data-a="${a}" value="${c.base[a]}">`;
        const cell = (v, l) => `<td class="c ab-b" data-l="${l}">${v ? sgn(v) : '<span class="muted">—</span>'}</td>`;
        return `<tr><td${tipText(n, ABIL_DESC[a])}><span class="abil-name">${icon(a)} <b>${n}</b></span></td><td class="c ab-in">${input}</td>${cell(p.racial, 'Raça')}${cell(p.asi, 'Níveis')}${cell(p.feat, 'Talentos')}
          <td class="c big ab-t" data-l="Total">${d.scores[a]}</td><td class="c big gold ab-m" data-l="Mod.">${sgn(d.md[a])}</td></tr>`;
      }).join('')}
    </table>
    ${c.method === 'array' && new Set(Object.values(c.base)).size < 6 ? '<p class="warn">Cada valor do arranjo padrão deve ser usado uma única vez.</p>' : ''}
    <p class="muted small">O atributo principal de ${esc(d.k.name)} é <b>${esc(d.k.primary)}</b>. Os bônus raciais são escolhidos na aba Origem.</p>
  </div>
  ${asiRows.length ? `<div class="card" data-sec="asi"><h2>${icon('up')} Aumentos por nível</h2>
    <table><tr><th>Nível</th><th>Escolha</th><th></th></tr>${asiRows.map(lv => `<tr><td>${ordinal(lv)}</td><td>${esc(asiText(c.asi[lv])) || '<span class="warn">não escolhido</span>'}</td>
      <td class="r"><button class="mini" data-act="editAsi" data-lv="${lv}">Alterar</button></td></tr>`).join('')}</table></div>` : ''}
  ${d.feats.length ? `<div class="card"><h2>${icon('feat')} Talentos</h2>${d.feats.map(f => `<div class="trait"><b>${esc(f.name)}</b> <span class="tag">${esc(f.from)}</span>${f.feat ? srcTag(f.feat.src) : ''}<p>${esc(f.feat ? f.feat.desc : 'Talento personalizado.')}</p></div>`).join('')}</div>` : ''}`;
} };

// ---------------------------------------------------------------- PERÍCIAS
TABS.pericias = { label: 'Perícias', icon: 'skills', render(c, d) {
  const who = { who: c.name };
  const fixed = d.skills.filter(s => s.fixed);
  const nExp = d.skills.filter(s => s.exp && !d.expFixed.includes(s.id)).length;
  return `
  <div class="card" data-sec="skills">
    <h2>${icon('skills')} Proficiências em perícias</h2>
    ${fixed.length ? `<p><b>Garantidas:</b> ${fixed.map(s => `<span class="chip on"${tipText(s.name, s.desc, 'Vem de: ' + s.fixed)}>${s.name} <small>${esc(s.fixed)}</small></span>`).join(' ')}</p>` : ''}
    ${d.skillGroups.filter(g => g.key !== 'bgSkills' || true).map(g => `<h4>${esc(g.label)} — escolha ${g.n} <span class="tag ${g.picked.length === g.n ? 'ok' : ''}">${g.picked.length}/${g.n}</span></h4>${skillChips(g, d)}`).join('')}
    ${!d.bg ? '<p class="warn">Escolha um antecedente na aba Origem para ganhar mais duas perícias.</p>' : ''}
    ${d.expLimit || d.expFixed.length ? `<h4>Especialização — dobra a proficiência <span class="tag ${nExp === d.expLimit ? 'ok' : ''}">${nExp}/${d.expLimit}</span></h4>
      <div class="chips">${d.skills.filter(s => s.prof).map(s => `<button class="chip ${s.exp ? 'on' : ''}" data-act="skillPick" data-key="exp" data-id="${s.id}" ${d.expFixed.includes(s.id) ? 'disabled' : ''}>${s.name}</button>`).join('') || '<span class="muted">Escolha perícias primeiro.</span>'}</div>` : ''}
  </div>
  <div class="card">
    <h2>${icon('d20')} Todas as perícias <small class="muted">clique para rolar</small></h2>
    <div class="skill-table">${d.skills.map(s => `<button class="skill-row ${s.prof ? 'prof' : ''}"${rollAttr(d20(s.val), s.name, who)}${tipText(s.name, s.desc, ABIL_NAME[s.a])}>
      <i class="dot ${s.exp ? 'exp' : s.prof ? 'on' : ''}"></i><span>${s.name}</span><small>${ABIL_SHORT[s.a]}</small><b>${sgn(s.val)}</b><i class="roll-ic">${icon('d20')}</i></button>`).join('')}</div>
    <h4>Testes de resistência</h4>
    <div class="skill-table">${d.saves.map(s => `<button class="skill-row ${s.prof ? 'prof' : ''}"${rollAttr(d20(s.val), 'Resistência de ' + ABIL_NAME[s.a], who)}${tipText('Resistência de ' + ABIL_NAME[s.a], SAVE_DESC[s.a], s.prof ? 'proficiente' : 'sem proficiência')}>
      <i class="dot ${s.prof ? 'on' : ''}"></i><span>${ABIL_NAME[s.a]}</span><small></small><b>${sgn(s.val)}</b><i class="roll-ic">${icon('d20')}</i></button>`).join('')}</div>
    <p class="muted small">Percepção passiva: <b>${d.passive}</b>${d.jack ? ' · Versatilidade: metade da proficiência nas perícias sem proficiência' : ''}</p>
  </div>`;
} };

// ---------------------------------------------------------------- EQUIPAMENTO
function attacksTable(c, d) {
  const who = { who: c.name };
  return `<table class="atk-table"><tr><th>Ataque</th><th class="c">Acerto</th><th class="c">Dano</th><th>Observações</th></tr>
    ${d.attacks.map(a => `<tr><td><b class="has-tip"${tip(attackTip(a, d))}>${esc(a.name)}</b></td>
      <td class="c"><button class="rollbtn"${rollAttr(d20(a.hit), 'Ataque — ' + a.name, { who: c.name, dmg: a.dmg, dt: a.dt, kind: 'atk' })}>${icon('d20')} ${sgn(a.hit)}</button></td>
      <td class="c"><button class="rollbtn dmg"${rollAttr(a.dmg, 'Dano — ' + a.name, Object.assign({ dt: a.dt, kind: 'dmg' }, who))}>${esc(a.dmg)}</button> <small class="muted">${esc(a.dt)}</small></td>
      <td class="small muted">${esc(a.notes)}</td></tr>`).join('')}</table>`;
}

TABS.equip = { label: 'Equipamento', icon: 'bag', render(c, d) {
  const wOpt = cat => WEAPONS.filter(w => w.cat === cat && w.id !== 'desarmado').map(w => `<option value="${w.id}">${w.n} (${w.dmg} ${w.dt})</option>`).join('');
  return `
  <div class="card">
    <h2>${icon('ac')} Armadura</h2>
    <div class="row">
      <div style="flex-basis:100%">${armorPicker(c, d)}</div>
      <div style="max-width:160px"><label${tipText('Bônus extra de CA', 'Use para armaduras e escudos mágicos (+1, +2…), anéis de proteção, magias como Escudo da Fé ou qualquer ajuste do mestre.')}>Bônus extra de CA</label><input type="number" data-ch="num" data-f="acBonus" value="${+c.acBonus || 0}"></div>
      <div><label>&nbsp;</label><label class="inline"><input type="checkbox" data-ch="bool" data-f="shield" ${c.shield ? 'checked' : ''}> Usar escudo (+2)</label></div>
    </div>
    <p><span class="big gold">CA ${d.ac}</span> <span class="muted">— ${esc(d.acNote)}</span></p>
    ${d.acWarn.map(w => `<p class="warn">⚠ ${esc(w)}</p>`).join('')}
  </div>

  <div class="card">
    <h2>${icon('sword')} Armas e ataques</h2>
    <div class="row" style="align-items:flex-end">
      <div style="flex-basis:100%">${weaponPicker(c, d)}</div>
    </div>
    ${c.weapons.length ? `<table class="wtable"><tr><th>Arma</th><th>Bônus mágico</th><th>Atributo</th><th>Opções</th><th></th></tr>${c.weapons.map((e, i) => {
      if (e.custom) return `<tr><td><input data-ch="wfield" data-i="${i}" data-f="name" value="${esc(e.name)}" placeholder="Nome"></td>
        <td><input type="number" data-ch="wfield" data-i="${i}" data-f="hit" value="${+e.hit || 0}"${tipText('Bônus de ataque', 'Total somado ao d20.')}></td>
        <td><input data-ch="wfield" data-i="${i}" data-f="dmg" value="${esc(e.dmg)}" placeholder="1d8+3"></td>
        <td><input data-ch="wfield" data-i="${i}" data-f="dt" value="${esc(e.dt || '')}" placeholder="tipo de dano"></td>
        <td class="r"><button class="mini danger" data-act="delWeapon" data-i="${i}">✕</button></td></tr>`;
      const w = WEAPONS.find(x => x.id === e.id) || WEAPONS[0];
      const vers = w.props.some(p => p.startsWith('versatil'));
      return `<tr><td><b class="has-tip"${tip(weaponTip(w, d))}>${esc(w.n)}</b> <small class="muted">${w.dmg} ${w.dt}</small></td>
        <td><input type="number" data-ch="wfield" data-i="${i}" data-f="bonus" value="${+e.bonus || 0}" style="width:70px"></td>
        <td><select data-ch="wfield" data-i="${i}" data-f="abil"><option value="auto">Automático</option>${ABILS.map(([a, n]) => `<option value="${a}" ${e.abil === a ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
        <td>${vers ? `<label class="inline"><input type="checkbox" data-ch="wfield" data-i="${i}" data-f="two" ${e.two ? 'checked' : ''}> duas mãos</label>` : ''}</td>
        <td class="r"><button class="mini danger" data-act="delWeapon" data-i="${i}">✕</button></td></tr>`;
    }).join('')}</table>` : '<p class="muted small">Nenhuma arma adicionada ainda.</p>'}
    <h4>Seus ataques <small class="muted">clique para rolar · no 20 natural o dano sai dobrado</small></h4>
    ${attacksTable(c, d)}
  </div>

  <div class="card">
    <h2>${icon('backpack')} Mochila e moedas</h2>
    <div class="coins">${[['pl', 'Platina'], ['po', 'Ouro'], ['pe', 'Electro'], ['pp', 'Prata'], ['pc', 'Cobre']].map(([k, n]) => `<div><label${tipText('Moedas', '1 po = 10 pp = 100 pc · 1 pl = 10 po · 1 pe = 5 pp. O ouro (po) é a moeda de referência dos preços.')}>${n} (${k})</label><input type="number" min="0" data-ch="coin" data-k="${k}" value="${+c.coins[k] || 0}"></div>`).join('')}</div>
    <form class="expr" data-form="addItem"><input name="item" placeholder="Adicionar item (ex.: Corda de cânhamo, 15 m)" autocomplete="off"><input name="qty" type="number" min="1" value="1" style="max-width:80px"><button>Adicionar</button></form>
    ${c.inventory.length ? `<ul class="inv">${c.inventory.map((it, i) => `<li><span>${it.qty > 1 ? `<b>${it.qty}×</b> ` : ''}${esc(it.name)}</span><span><button class="mini" data-act="itemQty" data-i="${i}" data-d="-1">−</button><button class="mini" data-act="itemQty" data-i="${i}" data-d="1">+</button><button class="mini danger" data-act="delItem" data-i="${i}">✕</button></span></li>`).join('')}</ul>` : ''}
    ${d.bg && d.bg.equip ? `<p class="muted small">Equipamento do antecedente: ${esc(d.bg.equip)}</p>` : ''}
  </div>`;
} };

// ---------------------------------------------------------------- ações
function resetClassData(c) {
  c.clsSkills = []; c.bonusSkills = []; c.exp = []; c.spells = []; c.cantrips = []; c.arcanum = {}; c.choices = {}; c.asi = {}; c.hpGains = []; c.subclass = null;
  c.play.slots = {}; c.play.res = {}; c.play.pact = 0; c.play.hp = null;
}
Object.assign(ACT, {
  race(el, c) { if (c.race === el.dataset.id) return false; c.race = el.dataset.id; c.sub = (getRace(c).subraces || [])[0]?.id || null; c.flexPicks = []; c.raceSkills = []; c.raceFeat = null; c.raceCantrip = null; },
  subrace(el, c) { c.sub = el.dataset.id; c.flexPicks = []; c.raceCantrip = null; },
  bg(el, c) { c.bg = c.bg === el.dataset.id ? '' : el.dataset.id; c.bgSkills = []; },
  align(el, c) { c.alignment = c.alignment === el.dataset.v ? '' : el.dataset.v; },
  raceFeatPick(el, c) { c.raceFeat = c.raceFeat && c.raceFeat.id === el.dataset.id ? null : { id: el.dataset.id, abil: '' }; },
  armor(el, c) { c.armor = el.dataset.id; },
  toggleW() { S.ui.wOpen = !S.ui.wOpen; },
  addWeapon(el, c) { const w = WEAPONS.find(x => x.id === el.dataset.id); if (!w) return false; c.weapons.push({ uid: uid(), id: w.id, bonus: 0, abil: 'auto' }); toast(`${w.n} adicionada.`); },
  cls(el, c) {
    if (c.cls === el.dataset.id) return false;
    if (c.level > 1 && !confirm('Trocar de classe reinicia as escolhas de classe (perícias, magias, subclasse, aumentos). Continuar?')) return false;
    c.cls = el.dataset.id; resetClassData(c);
  },
  subclass(el, c) { c.subclass = el.dataset.id; },
  skillPick(el, c) {
    const key = el.dataset.key, id = el.dataset.id, d = calc(c);
    const limit = key === 'exp' ? d.expLimit : (d.skillGroups.find(g => g.key === key) || {}).n || 0;
    if (key === 'exp' && d.expFixed.includes(id)) return false;
    const valid = key === 'exp' ? c.exp.filter(s => !d.expFixed.includes(s) && d.skills.find(x => x.id === s && x.prof)) : (d.skillGroups.find(g => g.key === key) || { picked: [] }).picked.slice();
    const i = valid.indexOf(id);
    if (i >= 0) valid.splice(i, 1);
    else if (valid.length >= limit) { toast(`Limite de ${limit} atingido — desmarque uma opção antes.`); return false; }
    else valid.push(id);
    c[key] = valid;
  },
  choicePick(el, c) {
    const d = calc(c), g = d.groups.find(x => x.id === el.dataset.g);
    if (!g) return false;
    const list = g.picked.slice(), n = el.dataset.n, i = list.indexOf(n);
    if (i >= 0) list.splice(i, 1);
    else if (list.length >= g.count) { if (g.count === 1) list[0] = n; else { toast(`Limite de ${g.count} atingido — desmarque uma opção antes.`); return false; } }
    else list.push(n);
    c.choices[g.id] = list;
  },
  leveldown(el, c) {
    if (c.level <= 1 || !confirm(`Voltar ${c.name} para o nível ${c.level - 1}?`)) return false;
    delete c.asi[c.level]; c.level--; c.hpGains = c.hpGains.slice(0, c.level - 1);
  },
  pb(el, c) { const a = el.dataset.a, v = c.base[a] + +el.dataset.d; if (v >= 8 && v <= 15) c.base[a] = v; },
  roll4d6(el, c) { for (const [a] of ABILS) { const r = [rollDie(6), rollDie(6), rollDie(6), rollDie(6)].sort((x, y) => x - y); c.base[a] = r[1] + r[2] + r[3]; } },
  addCustomAtk(el, c) { c.weapons.push({ uid: uid(), custom: true, name: 'Ataque', hit: 0, dmg: '1d6', dt: '' }); },
  delWeapon(el, c) { c.weapons.splice(+el.dataset.i, 1); },
  itemQty(el, c) { const it = c.inventory[+el.dataset.i]; it.qty = Math.max(1, (+it.qty || 1) + +el.dataset.d); },
  delItem(el, c) { c.inventory.splice(+el.dataset.i, 1); }
});
Object.assign(CH, {
  field(el, c) { c[el.dataset.f] = el.value || (el.dataset.f === 'alignment' ? '' : null); if (el.dataset.f === 'flexMode') c.flexPicks = []; },
  num(el, c) { c[el.dataset.f] = +el.value || 0; },
  bool(el, c) { c[el.dataset.f] = el.checked; },
  flexPick(el, c) { c.flexPicks[+el.dataset.i] = el.value; c.flexPicks = Array.from(c.flexPicks, x => x || ''); },
  flexAsi(el, c) { c.flexAsi = el.checked; c.flexPicks = []; },
  raceFeat(el, c) { c.raceFeat = el.value ? { id: el.value, abil: '' } : null; },
  raceFeatAbil(el, c) { if (c.raceFeat) c.raceFeat.abil = el.value; },
  method(el, c) {
    c.method = el.value;
    if (el.value === 'pointbuy') ABILS.forEach(([a]) => { c.base[a] = Math.min(15, Math.max(8, +c.base[a] || 8)); });
    if (el.value === 'array') ABILS.forEach(([a], i) => { c.base[a] = STANDARD_ARRAY[i]; });
  },
  arr(el, c) { c.base[el.dataset.a] = +el.value || 0; },
  manual(el, c) { c.base[el.dataset.a] = Math.max(1, Math.min(20, +el.value || 1)); },
  addWeapon(el, c) { if (el.value) c.weapons.push({ uid: uid(), id: el.value, bonus: 0, abil: 'auto' }); },
  wfield(el, c) { const e = c.weapons[+el.dataset.i], f = el.dataset.f; if (!e) return false; e[f] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? +el.value || 0 : el.value; },
  coin(el, c) { c.coins[el.dataset.k] = Math.max(0, +el.value || 0); }
});
const FORM = {
  addItem(form, c) { const name = form.item.value.trim(); if (!name) return false; c.inventory.push({ name, qty: Math.max(1, +form.qty.value || 1) }); },
  rollExpr(form) { const v = $('#exprInput').value.trim(); const e = v ? doRoll({ expr: v, label: 'Rolagem livre', who: S.ui.view === 'char' ? cur().name : '' }) : null; if (e && typeof cloudLogRoll === 'function') cloudLogRoll(e, {}); return false; }
};
