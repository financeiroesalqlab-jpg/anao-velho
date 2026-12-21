// Eventos globais, importação/exportação e inicialização.
'use strict';

function download(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name.replace(/[\\/:*?"<>|]/g, '_') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

Object.assign(ACT, {
  drawer(el) {
    const b = document.body, d = el.dataset.d, cls = 'open-' + d, other = d === 'side' ? 'open-dock' : 'open-side';
    b.classList.remove(other);
    b.classList.toggle(cls);
    return false;
  },
  selChar(el) { S.ui.view = 'char'; S.ui.char = el.dataset.id; draftStartTab(); },
  // "Criar personagem": pergunta o nome e abre o primeiro passo da criação
  newChar() {
    openModal(`<h2>${icon('anvil')} Criar personagem</h2>
      <p>A criação é feita em passos curtos: <b>Origem</b>, <b>Classe</b>, <b>Atributos</b>, <b>Perícias</b>, <b>Magias</b> (se a classe tiver) e <b>Equipamento</b>. No fim, toque em <b>Criar ficha</b>.</p>
      <p class="muted small">Tudo é salvo sozinho enquanto você cria: se parar no meio, continue depois pelo Início.</p>
      <form data-form="newChar"><label>Como se chama seu personagem?</label>
        <input name="name" maxlength="60" autocomplete="off" placeholder="Pode decidir depois">
        <div class="foot"><button type="button" class="ghost" data-act="closeModal">Cancelar</button><button class="primary">Começar →</button></div></form>`);
    if (!touchUI()) setTimeout(() => { const i = $('#modalBody input[name="name"]'); if (i) i.focus(); }, 30);
    return false;
  },
  dupChar(el, c) { const n = migrateChar(JSON.parse(JSON.stringify(c))); n.id = uid(); n.name = c.name + ' (cópia)'; S.chars.push(n); S.ui.char = n.id; },
  // coloca o NPC em cena numa campanha (pergunta qual, se houver mais de uma)
  showNpc(el, c) {
    if (!isAdmin()) return false;
    const put = a => { const it = sceneItem(c); if (!a.scene) a.scene = { at: 0, title: '', items: [] }; a.scene.items = a.scene.items.filter(x => x.id !== c.id).concat(it); a.scene.at = Date.now(); toast(`${c.name} em cena em "${a.name}".`); };
    const id = el.dataset.adv;
    if (id) { const a = S.advs.find(x => x.id === id); if (a) put(a); closeModal(); return; }
    const linked = S.advs.filter(a => (a.parts || []).some(p => p.refs.includes(c.id)));
    const cands = linked.length === 1 ? linked : S.advs.length === 1 ? S.advs : null;
    if (cands) { put(cands[0]); return; }
    openModal(`<h2>${icon('eye')} Mostrar ${esc(c.name)} em qual campanha?</h2><div class="btn-col">${S.advs.map(a => `<button data-act="showNpc" data-adv="${a.id}">${esc(a.name)}</button>`).join('')}</div>
      <div class="foot"><button class="ghost" data-act="closeModal">Cancelar</button></div>`);
    return false;
  },
  // seção NPCs da barra lateral: abrir/fechar tudo e as caixas por lugar (só muda a tela deste aparelho)
  npcSec() { S.ui.npcOpen = S.ui.npcOpen === false; },
  npcBox(el) { const g = el.dataset.g, cl = S.ui.npcClosed = S.ui.npcClosed || {}; if (cl[g]) delete cl[g]; else cl[g] = true; },
  npcAll(el) {
    S.ui.npcClosed = {};
    if (el.dataset.v === 'close') { npcPlaces().forEach(p => { S.ui.npcClosed[p] = true; }); S.ui.npcClosed[NO_PLACE] = true; }
  },
  newNpc(el) {
    if (CLOUD && !isAdmin()) return false;
    const c = blankChar(); c.npc = true; c.name = 'Novo NPC';
    if (el && el.dataset.place) { c.npcPlace = el.dataset.place; if (S.ui.npcClosed) delete S.ui.npcClosed[el.dataset.place]; }
    S.chars.push(c); S.ui.view = 'char'; S.ui.char = c.id; S.ui.tab = 'origem';
  },
  delChar(el, c) {
    if (!confirm(`Excluir a ficha de ${c.name || 'personagem'}? Isto não pode ser desfeito.`)) return false;
    S.chars = S.chars.filter(x => x !== c);
    S.advs.forEach(a => { a.members = a.members.filter(id => id !== c.id); (a.parts || []).forEach(p => { p.refs = p.refs.filter(id => id !== c.id); }); });
    S.ui.char = null;
    fixView();
  },
  goTab(el) {
    S.ui.view = 'char'; S.ui.tab = el.dataset.tab;
    if (el.closest('#bottombar') && peekOnly(cur())) { const own = S.chars.find(x => ownChar(x) && !x.npc) || S.chars.find(ownChar); if (own) S.ui.char = own.id; }   // barra de baixo volta para a própria ficha
  },
  pendToggle() { S.ui.pendOpen = !S.ui.pendOpen; render(); return false; },
  // vai para a aba da pendência, rola até o quadro e pisca o destaque
  goPend(el) {
    const sec = el.dataset.sec;
    if (!$('#modal').hidden) closeModal();
    S.ui.view = 'char'; S.ui.tab = el.dataset.tab; S.ui.pendOpen = false;
    render();
    const card = sec && $(`#content [data-sec="${sec}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
    }
    return false;
  },
  editBase(el, c) {
    if (!confirm('Destravar a base de ' + (c.name || 'personagem') + '? Mudar raça, classe ou atributos pode refazer escolhas já feitas.')) return false;
    S.ui.editBase = c.id;
  },
  editBaseDone() { S.ui.editBase = null; toast('Base da ficha travada de novo.'); },
  createChar(el, c) {
    const pend = pending(c, calc(c));
    if (pend.length && !el.dataset.force) {
      openModal(`<h2>${icon('scroll')} Criar ${esc(c.name || 'personagem')}?</h2>
        <p>Ainda falta${pend.length > 1 ? 'm' : ''} <b>${pend.length}</b> escolha${pend.length > 1 ? 's' : ''}. Clique num item para resolver agora:</p>
        <div class="pend-panel in-modal">${pend.map(pendItem).join('')}</div>
        <p class="muted small">Você pode criar assim mesmo e completar depois: as pendências continuam aparecendo no topo da ficha.</p>
        <div class="foot"><button class="ghost" data-act="closeModal">Continuar editando</button><button class="primary" data-act="createChar" data-force="1">Criar assim mesmo</button></div>`);
      return false;
    }
    if (!$('#modal').hidden) closeModal();
    delete c.draft;
    S.ui.tab = 'jogo'; S.ui.pendOpen = false;
    const noCamp = CLOUD && !isAdmin() && !(Cloud.meta[c.id] || {}).campaign_id;
    toast(`Ficha de ${c.name || 'personagem'} criada!` + (noCamp ? ' Agora entre na campanha com o código do mestre (Fichas → Entrar numa campanha).' : ' Boa aventura.'));
  },
  dockTab(el) { S.ui.dockTab = el.dataset.t; save(); renderDock(); return false; },
  rollMode(el) { S.ui.rollMode = el.dataset.mode; save(); renderDock(); return false; },
  exportChar(el, c) { download(c.name || 'personagem', c); return false; },
  exportAll() { download('forja-de-herois-backup', { app: 'forja5e', chars: S.chars, advs: S.advs }); return false; },
  importFile() { $('#importFile').click(); return false; },
  closeRoll() { $('#rollpop').hidden = true; return false; },
  // bandeja de dados
  trayAdd(el) { const t = trayState(), n = +el.dataset.n; t[n] = Math.min(30, t[n] + 1); save(); renderDock(); return false; },
  trayDel(el) { const t = trayState(), n = +el.dataset.n; t[n] = Math.max(0, t[n] - 1); save(); renderDock(); return false; },
  trayMod(el) { const t = trayState(); t.mod = Math.max(-50, Math.min(50, t.mod + +el.dataset.v)); save(); renderDock(); return false; },
  trayClear() { S.ui.tray = { mod: 0 }; save(); renderDock(); return false; },
  trayRoll() {
    const t = trayState(), expr = trayExpr(t);
    const e = expr ? doRoll({ expr, label: 'Bandeja de dados', who: S.ui.view === 'char' ? cur().name : '' }) : null;
    if (e && typeof cloudLogRoll === 'function') cloudLogRoll(e, {});
    return false;
  },
  // retrato do personagem
  portraitMenu(el, c) {
    imgTarget = 'char';
    if (!c.portrait) { $('#portraitFile').click(); return false; }
    openModal(`<h2>${icon('person')} ${esc(c.name)}</h2>
      <div class="portrait-big"><img src="${esc(c.portrait)}" alt=""></div>
      <div class="foot"><button class="ghost danger" data-act="portraitDel">Remover imagem</button><button data-act="portraitPick">Trocar imagem</button><button class="primary" data-act="closeModal">Fechar</button></div>`);
    return false;
  },
  portraitPick() { imgTarget = 'char'; $('#portraitFile').click(); return false; },
  portraitDel(el, c) { if (!confirm('Remover a imagem deste personagem?')) return false; c.portrait = ''; closeModal(); },
  rules() {
    openModal(`<h2>${icon('book')} Regras rápidas</h2>
      <p class="muted">Um resumo do que mais aparece na mesa. Em caso de dúvida, vale o livro e a palavra do mestre.</p>
      ${RULES.map(([n, t]) => `<div class="trait"><b>${esc(n)}</b><p>${esc(t)}</p></div>`).join('')}
      <div class="section"><h4>Condições</h4>${CONDITIONS.map(([n, t]) => `<p class="small"><b>${esc(n)}:</b> ${esc(t)}</p>`).join('')}</div>
      <div class="section"><h4>Tipos de dano</h4><p class="small">${Object.entries(DAMAGE_DESC).filter(([k]) => k !== 'cura').map(([k, t]) => `<b>${esc(k)}:</b> ${esc(t)}`).join(' · ')}</p></div>
      <div class="foot"><button class="primary" data-act="closeModal">Fechar</button></div>`, true);
    return false;
  },
  about() {
    openModal(`<h2>${icon('bat')} Forja de Heróis 5e</h2>
      <p>Criador e gerenciador de fichas para a 5ª edição do maior RPG do mundo, feito para uso pessoal na sua mesa. Aplicativo de fã, não oficial.</p>
      <p class="muted small">Versão ${APP_VERSION}</p>
      <div class="section"><h4>Conteúdo</h4><p>${SPELLS.length} magias · ${RACES.length} raças · ${CLASSES.length} classes · ${Object.values(SUBCLASSES).reduce((n, l) => n + l.length, 0)} subclasses · ${BACKGROUNDS.length} antecedentes · ${FEATS.length} talentos.</p>
        <p class="muted small">As descrições são resumos das regras, escritos para consulta rápida. Em caso de dúvida, vale o texto do livro.</p></div>
      <div class="section"><h4>Créditos</h4>
        <p class="small">Regras básicas do System Reference Document 5.1 (CC-BY-4.0), Wizards of the Coast.<br>
        Ícones de <b>game-icons.net</b> (CC BY 3.0) — Lorc, Delapouite e colaboradores.<br>
        Fontes Cinzel (Natanael Gama) e Crimson Pro (Jacques Le Bailly) — SIL Open Font License.</p></div>
      <div class="section"><h4>Atalhos</h4><p class="small"><b>Clique</b> em qualquer número com dado para rolar · <b>Shift + clique</b> rola com vantagem · <b>Ctrl + clique</b> com desvantagem · passe o mouse sobre magias, perícias e características para ver a descrição.</p></div>
      <div class="foot"><button class="primary" data-act="closeModal">Fechar</button></div>`);
    return false;
  }
});

FORM.newChar = form => {
  const c = newDraft();
  c.name = form.name.value.trim();
  if (CLOUD && typeof Cloud !== 'undefined' && Cloud.started) c.player = Cloud.profile.name || '';
  S.chars.push(c);
  S.ui.view = 'char'; S.ui.char = c.id; S.ui.tab = 'origem'; S.ui.info = '';
  closeModal();
  toast('Passo 1: escolha a raça e o antecedente. Toque no ⓘ para ler antes de escolher.');
};

function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]] = o[keys[i]] || {};
  o[keys[keys.length - 1]] = value;
}

document.addEventListener('click', ev => {
  const rollEl = ev.target.closest('[data-roll]');
  if (rollEl && !rollEl.disabled) {
    const ds = rollEl.dataset;
    const e = doRoll({ expr: ds.roll, label: ds.label, who: ds.who || '', kind: ds.kind, dmg: ds.dmg, dt: ds.dt, crit: ds.crit === '1', dc: +ds.dc || 0,
      adv: ev.shiftKey ? 'adv' : ev.ctrlKey || ev.altKey ? 'dis' : undefined });
    rollEl.classList.remove('rolled'); void rollEl.offsetWidth; rollEl.classList.add('rolled');
    if (e && typeof cloudLogRoll === 'function') cloudLogRoll(e, ds);
    if (e && ds.kind === 'conc' && S.ui.view === 'char') {   // teste de concentração: se falhar, a magia termina
      const p = cur().play;
      p.concDC = 0;
      if (!e.success) { p.conc = ''; p.cond = p.cond.filter(x => x !== 'Concentrando'); toast('Concentração perdida — a magia termina.'); }
      else toast('Concentração mantida.');
      save(); render();
    }
    return;
  }
  if (ev.target.id === 'modal') { closeModal(); return; }
  if (ev.target.id === 'scrim') { document.body.classList.remove('open-side', 'open-dock'); return; }
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act];
  if (!fn) return;
  // no celular, escolher algo na lista lateral fecha a gaveta
  if (el.closest('#side') && el.dataset.act !== 'drawer') document.body.classList.remove('open-side');
  if (baseBlocks(el, el.dataset.act)) return;
  if (cloudBlocks(el.dataset.act, el)) return;
  if (leaveGuard(el, el.dataset.act)) return;
  if (fn(el, cur(), ev) === false) return;
  save(); render();
  if (lvlUp) renderLevelUp();
});

document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.id === 'importFile') return;
  const fn = el.dataset && CH[el.dataset.ch];
  if (!fn) return;
  if (baseBlocks(el, null, el.dataset.ch) || cloudBlocks(el.dataset.ch, el)) { render(); return; }
  if (fn(el, cur(), ev) === false) return;
  save(); render();
});

document.addEventListener('input', ev => {
  const el = ev.target, ds = el.dataset || {};
  if (ds.text) {
    setPath(cur(), ds.text, el.value);
    save();
    if (ds.text === 'name') { renderSide(); const h = $('.hero h1'); if (h) h.textContent = el.value || 'Sem nome'; }
    if (ds.text === 'npcPlace') renderSide();
  } else if (ds.ptext) {
    const p = ((curAdv() || {}).parts || []).find(x => x.id === ds.pid);
    if (p) { p[ds.ptext] = el.value; save(); }
  } else if (ds.ttext) {
    const a = curAdv(), sl = a && a.tarokka && a.tarokka.slots[ds.ttext];
    if (sl) { sl.text = el.value; save(); }
  } else if (ds.atext) {
    const a = curAdv();
    if (a) { a[ds.atext] = el.value; save(); if (ds.atext === 'name') renderSide(); }
  } else if (ds.filter === 'feat') {
    const q = el.value.trim().toLowerCase();
    $$('.chip', el.parentElement.querySelector('.feat-pick')).forEach(x => { x.hidden = !!q && !x.dataset.name.includes(q); });
  } else if (ds.filter === 'spell') {
    const q = el.value.trim().toLowerCase();
    $$('#content .spell, #content .spell-peek').forEach(x => { x.hidden = !!q && !x.dataset.name.includes(q); });
  }
});

document.addEventListener('submit', ev => {
  const form = ev.target.closest('form[data-form]');
  if (!form) return;
  ev.preventDefault();
  const fn = FORM[form.dataset.form];
  if (!['rollExpr', 'joinCamp'].includes(form.dataset.form) && cloudBlocks(form.dataset.form, form)) return;
  if (!fn || fn(form, cur()) === false) { if (form.dataset.form === 'rollExpr' && $('#exprInput')) $('#exprInput').select(); return; }
  save(); render();
});

document.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape') return;
  if (!$('#modal').hidden) closeModal(); else document.body.classList.remove('open-side', 'open-dock');
});

// reduz a imagem para 360×360 (recorte central) e guarda dentro do personagem (WebP ~20–30 KB, ou JPEG)
function shrinkImage(file, size = 360) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const s = Math.min(img.naturalWidth, img.naturalHeight), cv = document.createElement('canvas');
      cv.width = cv.height = size;
      const g = cv.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2.6, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      // WebP fica ~35% menor que JPEG com a mesma cara; navegador sem WebP (Safari antigo) devolve PNG: aí vai JPEG
      const w = cv.toDataURL('image/webp', 0.8);
      resolve(w.startsWith('data:image/webp') && w.length < 60000 ? w : cv.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagem inválida')); };
    img.src = url;
  });
}
let imgTarget = 'char';   // 'char' = retrato do personagem, 'adv' = imagem da campanha
$('#portraitFile').addEventListener('change', async ev => {
  const f = ev.target.files[0];
  ev.target.value = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) { alert('Escolha um arquivo de imagem (JPG, PNG ou WebP).'); return; }
  try {
    const img = await shrinkImage(f);
    if (imgTarget === 'adv' && S.ui.view === 'adv') curAdv().image = img; else cur().portrait = img;
    if (!$('#modal').hidden) closeModal();
    save(); render();
    toast(imgTarget === 'adv' ? 'Imagem da campanha atualizada.' : 'Imagem do personagem atualizada.');
  } catch { alert('Não foi possível ler esta imagem.'); }
});
// botão direito num dado tira um da bandeja
document.addEventListener('contextmenu', ev => {
  const die = ev.target.closest && ev.target.closest('.die[data-act="trayAdd"]');
  if (!die) return;
  ev.preventDefault();
  ACT.trayDel(die);
});

$('#importFile').addEventListener('change', async ev => {
  const f = ev.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data && Array.isArray(data.chars)) {
      const map = {};
      data.chars.forEach(x => { const n = migrateChar(x); const old = n.id; n.id = uid(); map[old] = n.id; S.chars.push(n); });
      (data.advs || []).forEach(a => { a.id = uid(); a.members = (a.members || []).map(id => map[id]).filter(Boolean); S.advs.push(a); });
      toast(`Backup importado: ${data.chars.length} personagem(ns).`);
    } else {
      const list = Array.isArray(data) ? data : [data];
      list.forEach(x => { const n = migrateChar(x); n.id = uid(); S.chars.push(n); S.ui.char = n.id; });
      S.ui.view = 'char';
      toast('Personagem importado.');
    }
    save(); render();
  } catch { alert('Arquivo inválido.'); }
  ev.target.value = '';
});

// ---------------------------------------------------------------- instalar como aplicativo
const WEB = /^https?:$/.test(location.protocol);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEv = null;
function canInstall() { return WEB && !isStandalone(); }
if (WEB && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); installEv = ev; });
addEventListener('appinstalled', () => { installEv = null; toast('Aplicativo instalado. Ele aparece na tela inicial.'); renderSide(); });
ACT.installApp = () => {
  if (installEv) {
    const ev = installEv; installEv = null;
    ev.prompt();
    ev.userChoice.catch(() => {});
    return false;
  }
  const ios = isIOS();
  openModal(`<h2>${icon('char')} Instalar o Anão Velho</h2>
    <p>Instalado, o site abre como um aplicativo: ícone na tela inicial, tela cheia, sem a barra do navegador.</p>
    ${ios ? `<ol class="inst-steps"><li>Abra este site no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.</li></ol>`
      : `<ol class="inst-steps"><li>Abra o menu do navegador (<b>⋮</b> no canto de cima, no Chrome).</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Confirme em <b>Instalar</b>.</li></ol>
      <p class="muted small">No computador, o Chrome e o Edge mostram um ícone de instalar no fim da barra de endereço.</p>`}
    <p class="muted small">As fichas continuam salvas na sua conta: o aplicativo e o site mostram os mesmos dados.</p>
    <div class="foot"><button class="primary" data-act="closeModal">Entendi</button></div>`);
  return false;
};

// ---------------------------------------------------------------- início
indexData();
if (CLOUD) cloudBoot();
else { loadState(); render(); }
