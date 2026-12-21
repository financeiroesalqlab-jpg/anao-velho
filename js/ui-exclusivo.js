// Recursos exclusivos da aba Em Jogo, feitos para os PJs da mesa (Annelise, Lancelot e Lucien):
// ferramentas ligadas à classe, à raça e à história de cada um, cada uma com o botão "Como funciona?".
// Estado guardado na ficha em c.xf (objeto livre); textos com data-text="xf.campo".
'use strict';

const xfOf = c => (c.xf = c.xf || {});
const knows = (c, d, n) => c.spells.includes(n) || c.cantrips.includes(n) || (c.extraSpells || []).includes(n) || !!(d.spell && d.spell.alwaysNames.has(n));
const xfRoll = o => { const e = doRoll(o); if (e && typeof cloudLogRoll === 'function') cloudLogRoll(e, {}); return e; };
const xfRes = (d, n) => d.resources.find(r => r.n === n) || null;
const biteAtk = d => d.attacks.find(a => a.name === 'Mordida Vampírica');
const meleeAtks = d => d.attacks.filter(a => !(a.weapon && a.weapon.rng && !(a.weapon.props || []).some(p => p.startsWith('arremesso'))) && a.name !== 'Mordida Vampírica');
const rolled = e => `<div class="xf-roll"><b>${e.total}</b><span>${esc(e.label)}${e.nat != null ? ` · d20: ${e.nat}` : ''}${e.nat === 20 ? ' · <b class="okc">20 natural!</b>' : e.nat === 1 ? ' · <b class="err">1 natural</b>' : ''}</span></div>`;
const FOME = [
  ['Saciada', 'O sangue está calmo. Ela pensa com clareza.'],
  ['Inquieta', 'Sente cheiro de sangue de longe e fica irritadiça.'],
  ['Com fome', 'Ouve o pulso de quem está perto e se pega olhando pescoços.'],
  ['Faminta', 'As presas doem. Qualquer ferida aberta chama a atenção dela.'],
  ['À beira do descontrole', 'A fome fala mais alto que a razão. Precisa se alimentar logo.']
];
const ENC_RULES = {
  'Enfeitiçar Pessoa': 'Dura 1 hora. O alvo trata você como um conhecido amigável. Termina se você ou seus aliados o ferirem. Quando acaba, <b>ele sabe que foi enfeitiçado</b>: prepare-se para a reação.',
  'Sugestão': 'Concentração, até 8 horas. O alvo segue o curso de ação que você sugeriu (precisa soar razoável). Termina se você ou seus aliados causarem dano a ele.',
  'Comando': 'Só no próximo turno do alvo: uma palavra (Fuja, Caia, Largue, Aproxime-se, Pare…). Ele obedece se falhar na resistência.'
};

const XF_MODS = [
  // ------------------------------------------------ ANNELISE (dhampir · patrulheira Andarilha das Sombras)
  { id: 'mordida', icon: 'bat', title: 'Mordida Vampírica', when: (c, d) => d.race.id === 'dhampir' && !!biteAtk(d),
    tag: 'Ataque, cura e bônus de sangue num só lugar.',
    how: (c, d) => { const b = biteAtk(d), r = xfRes(d, 'Mordida Fortalecedora'); return `<p><b>Mordida Vampírica</b> é uma arma natural sua: o ataque usa <b>Constituição</b> (${sgn(b.hit)}) e causa ${esc(b.dmg)} perfurante. Com <b>metade dos PV ou menos</b> o ataque tem <b>vantagem</b>, e o botão já rola assim.</p>
      <p><b>Mordida Fortalecedora</b> (${r ? r.max : d.pb}× por descanso longo): quando a mordida acerta uma criatura que <b>não</b> seja constructo nem morto-vivo, escolha uma opção:</p>
      <ul><li><b>Curar</b> PV iguais ao dano que causou.</li><li><b>Guardar</b> esse valor como bônus no seu próximo teste de habilidade ou jogada de ataque.</li></ul>
      <p>O bônus guardado fica aqui em destaque até você clicar em <b>Usei</b>. Morder alguém vivo também baixa 1 nível da Fome.</p>`; },
    html: (c, d, x) => { const b = biteAtk(d), low = c.play.hp <= d.hp / 2, r = xfRes(d, 'Mordida Fortalecedora');
      return `<div class="xf-row"><button class="primary" data-act="xfBite">${icon('bat')} Morder ${sgn(b.hit)}${low ? ' · com vantagem' : ''}</button>
        <span class="muted small">${esc(b.dmg)} perfurante · Fortalecedora: <b>${resLeft(c, r)}</b> de ${r ? r.max : 0}</span></div>
        ${x.sangue ? `<div class="xf-alert">${icon('heartbeat')} Bônus de sangue guardado: <b>+${x.sangue}</b> no próximo teste ou ataque. <button class="mini" data-act="xfBloodUse">Usei</button></div>` : ''}`; } },

  { id: 'fome', icon: 'heartbeat', title: 'A Fome', when: (c, d) => d.race.id === 'dhampir',
    tag: 'A sede de sangue que ela tenta controlar.',
    how: () => `<p>Ferramenta de <b>interpretação</b>: não muda nenhum número sozinha. Serve para lembrar há quanto tempo ela não se alimenta e como isso pesa.</p>
      <ul><li><b>Sobe</b> um nível a cada dia sem sangue, ou quando ela vê muito sangue, sofre um ferimento grave ou leva um grande susto.</li>
      <li><b>Desce</b> quando ela se alimenta. Sangue de animal sacia; usar a Mordida Fortalecedora numa criatura viva já desce 1 nível aqui.</li>
      <li>Nos níveis altos, descreva o cheiro de sangue, o pulso dos outros, a vontade de morder. Se o mestre quiser, ele pode pedir um teste de Sabedoria para resistir.</li></ul>`,
    html: (c, d, x) => { const f = Math.max(0, Math.min(4, x.fome || 0));
      return `<div class="fome-bar">${FOME.map((t, i) => `<button class="fome-seg ${i <= f ? 'on' : ''} f${i}" data-act="xfFome" data-v="${i}" aria-label="${t[0]}"></button>`).join('')}</div>
        <p class="fome-txt"><b>${FOME[f][0]}.</b> ${FOME[f][1]}</p>
        <div class="xf-row"><button class="mini" data-act="xfFome" data-v="${Math.min(4, f + 1)}">+1 fome</button><button class="mini heal" data-act="xfFome" data-v="0">Ela se alimentou</button></div>
        <label class="small muted">Última refeição</label><input data-text="xf.refeicao" value="${esc(x.refeicao || '')}" placeholder="ex.: um coelho na floresta, na 2ª noite">`; } },

  { id: 'marca', icon: 'target', title: 'Marca do Caçador', when: (c, d) => knows(c, d, 'Marca do Caçador'),
    tag: 'Quem está marcado e o dano extra a cada acerto.',
    how: () => `<p><b>Ação bônus</b>, alcance 27 m, <b>concentração</b> por até 1 hora. Gasta 1 espaço de magia.</p>
      <ul><li>Cada ataque com arma que acertar o alvo marcado causa <b>+1d6</b>. Vale para cada ataque, não só o primeiro.</li>
      <li>Você tem vantagem em Percepção e Sobrevivência para encontrar o alvo.</li>
      <li>Se o alvo cair a 0 PV, use outra <b>ação bônus</b> para marcar outra criatura, <b>sem gastar outro espaço</b>.</li>
      <li>É concentração: Saraivada de Espinhos encerra a marca, e sofrer dano pede teste de CON.</li></ul>`,
    html: (c, d, x) => { const on = c.play.conc === 'Marca do Caçador';
      return on ? `<div class="xf-alert ok">${icon('target')} Marca ativa (você está concentrado nela).</div>
        <label class="small muted">Alvo marcado</label><input data-text="xf.marcaAlvo" value="${esc(x.marcaAlvo || '')}" placeholder="quem está marcado?">
        <div class="xf-row"><button class="rollbtn dmg"${rollAttr('1d6', 'Marca do Caçador' + (x.marcaAlvo ? ' — ' + x.marcaAlvo : ''), { who: c.name, kind: 'dmg' })}>Acertei o alvo: +1d6</button>
        <button class="mini" data-act="xfMarkMove">O alvo caiu: mover a marca</button><button class="mini ghost" data-act="xfMarkEnd">Encerrar</button></div>`
        : `<p class="muted small">Nenhuma marca ativa.</p><button class="primary" data-act="cast" data-n="Marca do Caçador">${icon('target')} Marcar um alvo (gasta 1 espaço)</button>`; } },

  { id: 'emboscada', icon: 'archer', title: 'Primeiro turno: Emboscadora', when: (c, d) => !!(d.sc && d.sc.id === 'andarilho_sombras'),
    tag: 'Roteiro da abertura de cada combate.',
    how: (c, d) => `<p><b>Emboscador Temível</b> (Andarilho das Sombras): sua iniciativa já soma a Sabedoria (${sgn(d.init)} no total). No <b>primeiro turno de cada combate</b>:</p>
      <ul><li><b>+3 m</b> de deslocamento só nesse turno.</li><li>Se usar a ação de Ataque, faz <b>1 ataque extra com arma</b>. Se esse ataque acertar, causa <b>+1d8</b> do mesmo tipo da arma.</li></ul>
      <p><b>Visão Umbral:</b> na escuridão, criaturas que enxergam por visão no escuro <b>não veem você</b>. Lobos, vampiros e crias de Barovia costumam depender dela.</p>
      <p>Clique em <b>Começou um combate!</b> e siga a lista. No fim do turno, clique em <b>Terminei meu 1º turno</b>.</p>`,
    html: (c, d, x) => x.amb ? `<ol class="xf-steps">
        <li>Role a iniciativa: <button class="chip roll"${rollAttr(d20(d.init), 'Iniciativa', { who: c.name })}>${icon('init')} ${sgn(d.init)}</button></li>
        <li>Neste turno você anda <b>${fmtM(d.speed + 3)}</b> (+3 m).</li>
        <li>Ação de Ataque: ataque normal <b>+ 1 ataque extra</b> com arma.</li>
        <li>Se o ataque extra acertar: <button class="rollbtn dmg"${rollAttr('1d8', 'Emboscador Temível', { who: c.name, kind: 'dmg' })}>+1d8</button></li>
        <li>Está escuro? Quem usa visão no escuro não vê você: aproveite para se esconder.</li></ol>
        <button class="ghost" data-act="xfAmb" data-v="0">Terminei meu 1º turno</button>`
      : `<button class="primary" data-act="xfAmb" data-v="1">${icon('archer')} Começou um combate!</button>` },

  // ------------------------------------------------ LANCELOT (humano variante · paladino Quebrador de Juramento)
  { id: 'golpe', icon: 'sword', title: 'Golpe Sagrado', when: (c, d) => d.k.id === 'paladino' && d.L >= 2, wide: true,
    tag: 'Ataque, crítico e Destruição Divina, passo a passo.',
    how: (c, d) => `<ol><li>Escolha a arma e clique em <b>Atacar</b>: o site rola o d20 com o seu bônus.</li>
      <li>O mestre diz se acertou. Com <b>20 natural</b> é crítico, e o site já sugere.</li>
      <li>Ao acertar, o site rola o dano da arma (dobrando os dados no crítico) e pergunta se você quer <b>Destruição Divina</b>.</li>
      <li><b>Destruição Divina</b> gasta 1 espaço: +2d8 radiante no 1º nível, +1d8 por nível acima (máx. 5d8). Contra <b>mortos-vivos e corruptores</b>, +1d8 (em Barovia, quase sempre). No crítico, esses dados também dobram.</li>
      ${d.feats.some(f => f.feat && f.feat.id === 'atacante_selvagem') ? '<li><b>Atacante Selvagem</b> (1× por turno): role de novo os dados de dano da arma e fique com o maior.</li>' : ''}</ol>
      <p>Você decide usar a Destruição <b>depois</b> de saber que acertou, então nunca desperdiça o espaço.</p>`,
    html: (c, d) => { const free = slotList(c, d).filter(s => !s.pact).reduce((n, s) => n + s.left, 0);
      return `<div class="xf-row">${meleeAtks(d).map(a => `<button class="primary" data-act="xfStrike" data-uid="${esc(a.uid)}">${icon('sword')} Atacar: ${esc(a.name)} ${sgn(a.hit)}</button>`).join('')}</div>
        <p class="muted small">Espaços livres para a Destruição Divina: <b>${free}</b>.</p>`; } },

  { id: 'sentido', icon: 'eye', title: 'Sentido Divino', when: (c, d) => d.k.id === 'paladino' && !!xfRes(d, 'Sentido Divino'),
    tag: 'Perceber o mal (e o sagrado) por perto.',
    how: (c, d) => `<p><b>Ação.</b> Até o fim do seu próximo turno, você sabe onde estão <b>celestiais, corruptores e mortos-vivos</b> a até <b>18 m</b> que não estejam atrás de cobertura total.</p>
      <ul><li>Você sente o <b>tipo</b> da criatura, não <b>quem</b> ela é.</li>
      <li>Também percebe lugares e objetos <b>consagrados ou profanados</b> nesse alcance.</li>
      <li>Usos: 1 + mod. de Carisma (${xfRes(d, 'Sentido Divino').max}) por descanso longo.</li></ul>
      <p>Dica: use antes de entrar numa casa suspeita ou quando um PNJ parecer bom demais.</p>`,
    html: (c, d) => { const r = xfRes(d, 'Sentido Divino'), left = resLeft(c, r);
      return `<div class="xf-row"><button class="primary" data-act="xfSense" ${left ? '' : 'disabled'}>${icon('eye')} Usar Sentido Divino</button><span class="muted small"><b>${left}</b> de ${r.max} · volta no descanso longo</span></div>`; } },

  { id: 'servos', icon: 'skull', title: 'Mortos-vivos sob seu comando', when: (c, d) => !!(d.sc && d.sc.id === 'quebrador_juramento'),
    tag: 'Canalizar Divindade: Controlar Mortos-Vivos.',
    how: (c, d) => `<p><b>Ação</b>, gasta <b>Canalizar Divindade</b> (1 uso, volta no descanso curto). Um morto-vivo a até <b>9 m</b> faz resistência de <b>Sabedoria contra CD ${d.spell ? d.spell.dc : 8 + d.pb + d.md.car}</b>.</p>
      <ul><li>Se falhar, <b>obedece aos seus comandos por 24 horas</b>.</li>
      <li>Não funciona em mortos-vivos de ND igual ou maior que o seu nível de paladino (${d.L}).</li>
      <li><b>Só um por vez</b>: controlar outro liberta o anterior.</li></ul>
      <p>Em Barovia sobram zumbis, esqueletos e carniçais. Um servo pode carregar peso, abrir caminho, vigiar a porta ou servir de escudo.</p>`,
    html: (c, d, x) => { const cd = xfRes(d, 'Canalizar Divindade'), left = resLeft(c, cd);
      return (x.servo ? `<div class="xf-alert">${icon('skull')} <b>${esc(x.servo.nome)}</b> obedece a você (até 24 h). <button class="mini ghost" data-act="xfServoFree">Libertar</button></div>
        <label class="small muted">Última ordem</label><input data-text="xf.servo.ordem" value="${esc(x.servo.ordem || '')}" placeholder="ex.: carregue o caixão e fique atrás de mim">` : '')
        + `<form class="expr" data-form="xfServo"><input name="nome" placeholder="Qual morto-vivo? (ex.: zumbi da cripta)" autocomplete="off"><button ${left ? '' : 'disabled'}>Tentar controlar</button></form>
        <p class="muted small">Canalizar Divindade: <b>${left}</b> de ${cd ? cd.max : 0} · volta no descanso curto.</p>`; } },

  // ------------------------------------------------ LUCIEN (tiferino · bruxo do Corruptor, Pacto do Tomo)
  { id: 'contratos', icon: 'scroll', title: 'Livro de Contratos', when: (c, d) => d.k.id === 'bruxo', wide: true,
    tag: 'Todo mundo tem um preço. Anote cada acordo.',
    how: () => `<p>Não é uma regra de D&D: é o caderno do bruxo. Anote cada acordo com <b>quem</b>, o que <b>você prometeu</b>, o que <b>recebe</b> em troca e o <b>prazo</b>.</p>
      <ul><li>O mestre e os PNJs lembram das promessas. Contrato em aberto pode ser cobrado a qualquer momento.</li>
      <li>Marque como <b>Cumprido</b>, <b>Quebrado</b> ou <b>Cobrado</b> conforme a história andar.</li>
      <li>Quebrar a palavra pode ter consequências com o patrono, se o mestre quiser. O próprio pacto também pode entrar aqui.</li></ul>`,
    html: (c, d, x) => { const L = x.contratos || [];
      return `<form class="xf-form" data-form="xfContrato">
          <input name="quem" placeholder="Com quem?" autocomplete="off"><input name="da" placeholder="O que Lucien promete" autocomplete="off">
          <input name="recebe" placeholder="O que recebe em troca" autocomplete="off"><input name="prazo" placeholder="Prazo (opcional)" autocomplete="off">
          <button class="primary">${icon('scroll')} Selar contrato</button></form>
        ${L.length ? `<div class="contratos">${L.map(k => `<div class="contrato st-${k.st}"><div><b>${esc(k.quem)}</b>${k.prazo ? ` <small class="muted">· prazo: ${esc(k.prazo)}</small>` : ''}
          <p><span class="muted">Lucien dá:</span> ${esc(k.da || '—')}<br><span class="muted">Recebe:</span> ${esc(k.recebe || '—')}</p></div>
          <div class="ct-ctl"><select data-ch="xfContratoSt" data-id="${k.id}">${[['aberto', 'Em aberto'], ['cumprido', 'Cumprido'], ['cobrado', 'Cobrado'], ['quebrado', 'Quebrado']].map(([v, t]) => `<option value="${v}" ${k.st === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <button class="mini ghost" data-act="xfContratoDel" data-id="${k.id}" aria-label="Apagar contrato">✕</button></div></div>`).join('')}</div>` : '<p class="muted small">Nenhum contrato ainda.</p>'}`; } },

  { id: 'rajada', icon: 'magic', title: 'Rajada Mística', when: (c, d) => c.cantrips.includes('Rajada Mística'),
    tag: 'Todos os raios do turno com um clique.',
    how: (c, d) => { const ag = (c.choices.invocacoes || []).includes('Rajada Agonizante'), ds = (c.choices.invocacoes || []).includes('Visão Diabólica');
      return `<p>Truque <b>à vontade</b>: ação, 36 m, ataque mágico à distância (${sgn(d.spell ? d.spell.atk : 0)}).</p>
      <ul><li>Agora você dispara <b>${ebBeams(d.L)} raio${ebBeams(d.L) > 1 ? 's' : ''}</b> (2 no 5º nível, 3 no 11º, 4 no 17º). Cada raio rola o ataque separado e pode ir para alvos diferentes.</li>
      <li>Cada raio que acerta causa <b>${esc(spellDmgFor(c, d, SPELL_N.get('Rajada Mística'), 0))}</b> de energia${ag ? ' (Rajada Agonizante já soma o Carisma)' : ''}.</li>
      ${ds ? '<li><b>Visão Diabólica:</b> você enxerga na escuridão, até a mágica, a 36 m. Se o grupo criar Escuridão, você vê os inimigos e eles não veem você: seus ataques têm vantagem.</li>' : ''}</ul>`; },
    html: (c, d) => `<div class="xf-row"><button class="primary" data-act="xfBlast">${icon('magic')} Disparar ${ebBeams(d.L) > 1 ? ebBeams(d.L) + ' raios' : 'Rajada Mística'}</button><span class="muted small">${esc(spellDmgFor(c, d, SPELL_N.get('Rajada Mística'), 0))} energia por raio · 36 m</span></div>` },

  { id: 'encantos', icon: 'talk', title: 'Encantamentos ativos', when: (c, d) => Object.keys(ENC_RULES).some(n => knows(c, d, n)),
    tag: 'Quem está enfeitiçado e até quando.',
    how: () => `<p>Depois de conjurar (botão <b>Conjurar</b> nas Magias prontas), registre aqui quem ficou sob efeito. Cada registro mostra a regra que importa:</p>
      <ul>${Object.entries(ENC_RULES).map(([n, t]) => `<li><b>${n}:</b> ${t}</li>`).join('')}</ul>`,
    html: (c, d, x) => { const L = x.enc || [], known = Object.keys(ENC_RULES).filter(n => knows(c, d, n));
      return `<form class="expr" data-form="xfEnc"><select name="magia">${known.map(n => `<option>${n}</option>`).join('')}</select><input name="alvo" placeholder="Quem?" autocomplete="off"><button>Registrar</button></form>
        ${L.map(e => `<div class="xf-alert enc"><div><b>${esc(e.alvo)}</b> · ${esc(e.magia)}<p class="small">${ENC_RULES[e.magia] || ''}</p></div><button class="mini ghost" data-act="xfEncDel" data-id="${e.id}">Acabou</button></div>`).join('')}`; } },

  { id: 'agathys', icon: 'shield', title: 'Armadura de Agathys', when: (c, d) => knows(c, d, 'Armadura de Agathys'),
    tag: 'Gelo que fere quem bate em você.',
    how: (c, d) => { const s = SPELL_N.get('Armadura de Agathys'), lv = castLevel(c, d, s, ''), v = spellDmgFor(c, d, s, lv);
      return `<p>Ação, dura 1 hora. Você ganha <b>${esc(v)} PV temporários</b> (no ${ordinal(lv)} nível). Enquanto ainda tiver esses PV, <b>toda criatura que o acertar com ataque corpo a corpo sofre ${esc(v)} de frio</b>.</p>
      <ul><li>Lance <b>antes</b> do combate: dura 1 hora.</li><li>PV temporários não somam com outros: fica o maior. A Bênção do Obscuro pode repor, mas aí a retaliação continua só enquanto sobrar PV temporário.</li></ul>`; },
    html: (c, d, x) => { const s = SPELL_N.get('Armadura de Agathys'), v = x.agathys || spellDmgFor(c, d, s, castLevel(c, d, s, '')), on = x.agathys && c.play.temp > 0;
      return on ? `<div class="xf-alert ok">${icon('shield')} Ativa: <b>${c.play.temp}</b> PV temporários.</div>
          <div class="xf-row"><button class="rollbtn dmg"${rollAttr(String(v), 'Armadura de Agathys — retaliação', { who: c.name, kind: 'dmg', dt: 'frio' })}>Alguém me acertou corpo a corpo: ${esc(String(v))} de frio</button></div>`
        : `<p class="muted small">Inativa${x.agathys && !c.play.temp ? ' (os PV temporários acabaram)' : ''}.</p><button class="primary" data-act="cast" data-n="Armadura de Agathys">${icon('shield')} Vestir a armadura (${esc(String(v))} PV temp.)</button>`; } }
];

function exclusivePanel(c, d) {
  const mods = XF_MODS.filter(m => m.when(c, d)), x = xfOf(c);
  if (!mods.length) return '';
  return `<div class="card xf-panel" style="--cls:${d.k.color || 'var(--gold)'}"><h2>${icon('crown')} Recursos exclusivos de ${esc(c.name)} <small class="muted">feitos para a sua classe, raça e história</small></h2>
    <div class="xf-grid">${mods.map(m => { const open = S.ui.xfHow === m.id;
      return `<div class="xf-mod${m.wide ? ' wide' : ''}"><div class="xf-head"><b>${icon(m.icon)} ${m.title}</b>
        <button class="mini ghost xf-q" data-act="xfHow" data-id="${m.id}">${open ? 'Fechar' : '? Como funciona'}</button></div>
        <p class="xf-tag">${m.tag}</p>${open ? `<div class="xf-how">${m.how(c, d)}</div>` : ''}
        <div class="xf-body">${m.html(c, d, x)}</div></div>`; }).join('')}</div></div>`;
}

Object.assign(ACT, {
  xfHow(el) { S.ui.xfHow = S.ui.xfHow === el.dataset.id ? '' : el.dataset.id; render(); return false; },
  // ---------- Mordida Vampírica
  xfBite(el, c) {
    const d = calc(c), b = biteAtk(d), low = c.play.hp <= d.hp / 2;
    const e = xfRoll({ expr: d20(b.hit), label: 'Mordida Vampírica', who: c.name, kind: 'atk', adv: low ? 'adv' : undefined });
    if (!e) return false;
    openModal(`<h2>${icon('bat')} Mordida Vampírica</h2>${rolled(e)}${low ? '<p class="muted small">Com vantagem: você está com metade dos PV ou menos.</p>' : ''}
      <h4>Acertou?</h4><div class="btn-row"><button class="primary" data-act="xfBiteHit" data-crit="${e.nat === 20 ? 1 : 0}">Acertou</button><button data-act="xfBiteHit" data-crit="1">Foi crítico</button><button class="ghost" data-act="closeModal">Errou</button></div>`);
    return false;
  },
  xfBiteHit(el, c) {
    const d = calc(c), b = biteAtk(d), r = xfRes(d, 'Mordida Fortalecedora'), left = resLeft(c, r), crit = el.dataset.crit === '1';
    const e = xfRoll({ expr: b.dmg, label: 'Dano — Mordida Vampírica' + (crit ? ' (crítico)' : ''), who: c.name, kind: 'dmg', dt: 'perfurante', crit });
    if (!e) return false;
    const v = Math.max(0, e.total);
    openModal(`<h2>${icon('bat')} Mordida acertou</h2>${rolled(e)}
      <h4>Mordida Fortalecedora <small class="muted">${left} de ${r ? r.max : 0}</small></h4>
      ${left ? `<p class="small">O alvo é vivo (não é constructo nem morto-vivo)? Então escolha:</p>
      <div class="cast-opts"><button class="cast-opt" data-act="xfBiteUse" data-m="heal" data-v="${v}"><span>Curar ${v} PV<small>você recupera o dano que causou</small></span></button>
        <button class="cast-opt" data-act="xfBiteUse" data-m="bonus" data-v="${v}"><span>Guardar +${v}<small>no seu próximo teste de habilidade ou ataque</small></span></button></div>`
        : '<p class="muted">Sem usos da Mordida Fortalecedora: voltam no descanso longo.</p>'}
      <div class="foot"><button class="ghost" data-act="closeModal">${left ? 'Não usar agora' : 'Fechar'}</button></div>`);
    return false;
  },
  xfBiteUse(el, c) {
    const d = calc(c), r = xfRes(d, 'Mordida Fortalecedora'), v = +el.dataset.v || 0, x = xfOf(c);
    if (!resLeft(c, r)) { toast('Sem usos da Mordida Fortalecedora.'); return false; }
    c.play.res[r.n] = (c.play.res[r.n] || 0) + 1;
    if (el.dataset.m === 'heal') { applyHp(c, d, 'heal', v); toast(`${c.name} curou ${v} PV com a mordida.`); }
    else { x.sangue = v; toast(`Bônus de sangue: +${v} no próximo teste ou ataque.`); }
    x.fome = Math.max(0, (x.fome || 0) - 1);
    closeModal();
  },
  xfBloodUse(el, c) { xfOf(c).sangue = 0; },
  xfFome(el, c) { const x = xfOf(c); x.fome = +el.dataset.v || 0; },
  // ---------- Marca do Caçador e Emboscador
  xfMarkMove(el, c) { xfOf(c).marcaAlvo = ''; toast('Use uma ação bônus para marcar outra criatura que você veja a até 27 m. Não gasta espaço.'); },
  xfMarkEnd(el, c) { const p = c.play; if (p.conc === 'Marca do Caçador') p.conc = ''; p.cond = p.cond.filter(x => x !== 'Concentrando'); xfOf(c).marcaAlvo = ''; },
  xfAmb(el, c) { xfOf(c).amb = el.dataset.v === '1'; },
  // ---------- Golpe Sagrado (paladino)
  xfStrike(el, c) {
    const d = calc(c), a = d.attacks.find(x => x.uid === el.dataset.uid);
    if (!a) return false;
    const e = xfRoll({ expr: d20(a.hit), label: 'Ataque — ' + a.name, who: c.name, kind: 'atk' });
    if (!e) return false;
    openModal(`<h2>${icon('sword')} ${esc(a.name)}</h2>${rolled(e)}
      <h4>O mestre disse que acertou?</h4><div class="btn-row"><button class="primary" data-act="xfStrikeHit" data-uid="${esc(a.uid)}" data-crit="${e.nat === 20 ? 1 : 0}">Acertou${e.nat === 20 ? ' (crítico)' : ''}</button>
      ${e.nat === 20 ? '' : `<button data-act="xfStrikeHit" data-uid="${esc(a.uid)}" data-crit="1">Foi crítico</button>`}<button class="ghost" data-act="closeModal">Errou</button></div>`);
    return false;
  },
  xfStrikeHit(el, c) {
    const d = calc(c), a = d.attacks.find(x => x.uid === el.dataset.uid), crit = el.dataset.crit === '1';
    if (!a) return false;
    const e = xfRoll({ expr: a.dmg, label: 'Dano — ' + a.name + (crit ? ' (crítico)' : ''), who: c.name, kind: 'dmg', dt: a.dt, crit });
    if (!e) return false;
    const free = slotList(c, d).filter(s => !s.pact && s.left > 0), dice = (/^\d+d\d+/.exec(a.dmg) || [''])[0];
    const savage = d.feats.some(f => f.feat && f.feat.id === 'atacante_selvagem') && dice;
    openModal(`<h2>${icon('sword')} Acertou!</h2>${rolled(e)}
      ${savage ? `<p class="small"><b>Atacante Selvagem</b> (1× por turno): role os dados da arma de novo e fique com o maior. <button class="rollbtn dmg"${rollAttr(dice, 'Atacante Selvagem — ' + a.name, { who: c.name, kind: 'dmg', dt: a.dt, crit: crit ? '1' : '' })}>Rolar ${esc(dice)} de novo</button></p>` : ''}
      <h4>Somar Destruição Divina?${crit ? ' <small class="okc">crítico: os dados dobram</small>' : ''}</h4>
      ${free.length ? `<div class="cast-opts">${free.flatMap(s => { const n = Math.min(5, 1 + s.lvl);
        return [`<button class="cast-opt" data-act="xfSmite" data-l="${s.lvl}" data-x="0" data-w="${e.total}" data-crit="${crit ? 1 : 0}"><span>Espaço de ${ordinal(s.lvl)} nível<small>${s.left} de ${s.max} livres</small></span><b>${crit ? 2 * n : n}d8 radiante</b></button>`,
          `<button class="cast-opt undead" data-act="xfSmite" data-l="${s.lvl}" data-x="1" data-w="${e.total}" data-crit="${crit ? 1 : 0}"><span>${ordinal(s.lvl)} nível · alvo morto-vivo ou corruptor<small>vampiros, zumbis, esqueletos e diabos contam; lobisomens não</small></span><b>${crit ? 2 * (n + 1) : n + 1}d8 radiante</b></button>`]; }).join('')}</div>`
        : '<p class="muted">Sem espaços livres: voltam no descanso longo.</p>'}
      <div class="foot"><button class="ghost" data-act="closeModal">Só o dano da arma</button></div>`);
    return false;
  },
  xfSmite(el, c) {
    const d = calc(c), lv = +el.dataset.l, max = (d.spell && d.spell.slots[lv - 1]) || 0, p = c.play, crit = el.dataset.crit === '1', w = +el.dataset.w || 0;
    if ((p.slots[lv] || 0) >= max) { toast(`Sem espaços de ${ordinal(lv)} nível.`); return false; }
    p.slots[lv] = (p.slots[lv] || 0) + 1;
    const n = Math.min(5, 1 + lv) + (el.dataset.x === '1' ? 1 : 0);
    const e = xfRoll({ expr: n + 'd8', label: 'Destruição Divina' + (el.dataset.x === '1' ? ' contra morto-vivo/corruptor' : '') + ` (${ordinal(lv)})` + (crit ? ' — crítico' : ''), who: c.name, kind: 'dmg', dt: 'radiante', crit });
    openModal(`<h2>${icon('sun')} Destruição Divina</h2>${e ? rolled(e) : ''}
      <p class="xf-total">Dano total: <b>${w + (e ? e.total : 0)}</b> <small class="muted">(${w} da arma + ${e ? e.total : 0} radiante)</small></p>
      <p class="muted small">Gastou 1 espaço de ${ordinal(lv)} nível.</p><div class="foot"><button class="primary" data-act="closeModal">Pronto</button></div>`);
  },
  xfSense(el, c) {
    const d = calc(c), r = xfRes(d, 'Sentido Divino');
    if (!resLeft(c, r)) { toast('Sem usos do Sentido Divino: voltam no descanso longo.'); return false; }
    c.play.res[r.n] = (c.play.res[r.n] || 0) + 1;
    openModal(`<h2>${icon('eye')} Sentido Divino</h2><p>Até o fim do seu próximo turno, pergunte ao mestre:</p>
      <ul><li>Há <b>mortos-vivos</b>, <b>corruptores</b> ou <b>celestiais</b> a até 18 m (fora de cobertura total)? Onde?</li><li>Há algum lugar ou objeto <b>consagrado</b> ou <b>profanado</b> por perto?</li></ul>
      <p class="muted small">Você sente o tipo, não a identidade. Restam ${resLeft(c, r)} uso(s) hoje.</p><div class="foot"><button class="primary" data-act="closeModal">Pronto</button></div>`);
  },
  xfServoFree(el, c) { const x = xfOf(c); toast(`${x.servo ? x.servo.nome : 'O morto-vivo'} está livre. Cuidado: ele pode atacar.`); x.servo = null; },
  xfServoOk(el, c) { const x = xfOf(c); x.servo = { nome: el.dataset.n, ordem: '' }; closeModal(); toast(`${el.dataset.n} agora obedece a ${c.name} por 24 horas.`); },
  // ---------- Lucien
  xfContratoDel(el, c) { const x = xfOf(c); if (!confirm('Apagar este contrato?')) return false; x.contratos = (x.contratos || []).filter(k => k.id !== el.dataset.id); },
  xfEncDel(el, c) { const x = xfOf(c), e = (x.enc || []).find(k => k.id === el.dataset.id); x.enc = (x.enc || []).filter(k => k.id !== el.dataset.id);
    if (e && e.magia === 'Sugestão' && c.play.conc === 'Sugestão') { c.play.conc = ''; c.play.cond = c.play.cond.filter(k => k !== 'Concentrando'); }
    if (e && e.magia === 'Enfeitiçar Pessoa') toast(`${e.alvo} agora sabe que foi enfeitiçado.`); },
  xfBlast(el, c) {
    const d = calc(c), s = SPELL_N.get('Rajada Mística'), n = ebBeams(d.L), atk = d.spell ? d.spell.atk : 0, dmg = spellDmgFor(c, d, s, 0), out = [];
    for (let i = 0; i < n; i++) { const e = xfRoll({ expr: d20(atk), label: `Rajada Mística — raio ${i + 1}`, who: c.name, kind: 'atk', silent: i < n - 1 }); if (e) out.push(e); }
    renderDockLog();
    openModal(`<h2>${icon('magic')} Rajada Mística</h2>
      ${out.map((e, i) => `<div class="xf-beam">${rolled(e)}<button class="rollbtn dmg"${rollAttr(dmg, `Dano — Rajada Mística, raio ${i + 1}`, { who: c.name, kind: 'dmg', dt: 'energia', crit: e.nat === 20 ? '1' : '' })}>Acertou: ${e.nat === 20 ? 'crítico ' : ''}${esc(dmg)}</button></div>`).join('')}
      <p class="muted small">Pergunte ao mestre se cada raio acertou e role o dano só dos que acertaram.</p><div class="foot"><button class="primary" data-act="closeModal">Pronto</button></div>`);
    return false;
  }
});
Object.assign(FORM, {
  xfServo(form, c) {
    const nome = form.nome.value.trim(), d = calc(c), cd = xfRes(d, 'Canalizar Divindade');
    if (!nome) { toast('Escreva qual morto-vivo.'); return false; }
    if (!resLeft(c, cd)) { toast('Canalizar Divindade já foi usado: volta no descanso curto.'); return false; }
    c.play.res[cd.n] = (c.play.res[cd.n] || 0) + 1;
    const dc = d.spell ? d.spell.dc : 8 + d.pb + d.md.car;
    openModal(`<h2>${icon('skull')} Controlar Mortos-Vivos</h2><p>Gastou Canalizar Divindade. <b>${esc(nome)}</b> faz resistência de <b>Sabedoria contra CD ${dc}</b>.</p>
      <p class="muted small">Se o ND dele for igual ou maior que ${d.L}, não funciona.</p>
      <div class="btn-row"><button class="primary" data-act="xfServoOk" data-n="${esc(nome)}">Falhou: agora me obedece</button><button class="ghost" data-act="closeModal">Passou na resistência</button></div>`);
  },
  xfContrato(form, c) {
    const v = n => form[n].value.trim(), x = xfOf(c);
    if (!v('quem')) { toast('Com quem é o contrato?'); return false; }
    (x.contratos = x.contratos || []).unshift({ id: uid(), quem: v('quem'), da: v('da'), recebe: v('recebe'), prazo: v('prazo'), st: 'aberto' });
    toast('Contrato selado.');
  },
  xfEnc(form, c) {
    const alvo = form.alvo.value.trim(), magia = form.magia.value, x = xfOf(c);
    if (!alvo) { toast('Quem está sob o efeito?'); return false; }
    (x.enc = x.enc || []).unshift({ id: uid(), alvo, magia });
  }
});
Object.assign(CH, { xfContratoSt(el, c) { const k = (xfOf(c).contratos || []).find(x => x.id === el.dataset.id); if (k) k.st = el.value; } });
