// Modo site "Anão Velho": login, sincronização com o Supabase e permissões (mestre x jogador).
// Só entra em ação quando js/config.js tem url/key e o app NÃO está dentro do Electron.
'use strict';

const CFG = window.ANAO_CONFIG || {};
const CLOUD = !!(CFG.url && CFG.key && window.supabase && window.supabase.createClient) && !/Electron/i.test(navigator.userAgent);
const UI_KEY = 'anaovelho_ui';
const Cloud = { sb: null, user: null, profile: null, profiles: {}, players: [], meta: {}, synced: { c: {}, a: {}, s: {} }, docs: [], docsOk: true,
  secrets: {}, secOk: false, rolls: [], rollsOk: false,
  timer: null, pushing: false, again: false, started: false, status: '' };

const isAdmin = () => !CLOUD || !!(Cloud.profile && Cloud.profile.is_admin);
const ownChar = c => !CLOUD || !c || !Cloud.meta[c.id] || Cloud.meta[c.id].owner === Cloud.user.id;
const peekOnly = c => CLOUD && !isAdmin() && !!c && !ownChar(c);   // jogador olhando a ficha de outro: só nome e imagem
// mestre olhando a ficha de um jogador: "subir de nível" vira liberar o nível (o jogador faz as escolhas)
const masterGrants = c => CLOUD && !!c && !c.npc && isAdmin() && !!(Cloud.meta[c.id] || {}).owner && Cloud.meta[c.id].owner !== (Cloud.user || {}).id;
const lvlGranted = c => masterGrants(c) && (Cloud.meta[c.id].max_level || 1) > c.level;
function levelBtnLabel(c) {
  if (c.level >= 20) return 'Nível máximo';
  if (!masterGrants(c)) return 'Subir de nível';
  return lvlGranted(c) ? `Nível ${Cloud.meta[c.id].max_level} liberado` : `Liberar nível ${c.level + 1}`;
}
const maxLevel = c => (!CLOUD || isAdmin() ? 20 : Math.max((Cloud.meta[c.id] || {}).max_level || 1, 1));
const profName = id => { const p = Cloud.profiles[id]; return p ? (p.name || p.email || 'jogador') : 'jogador'; };

// JSON com chaves ordenadas: o banco (jsonb) reordena as chaves, então comparamos assim
function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
const advPayload = a => { const { id, name, code, members, ...data } = a; return data; };
// separa o que os jogadores podem ler (campaigns) do que é só do mestre (campaign_secrets)
function advSplit(a) {
  const pub = JSON.parse(JSON.stringify(advPayload(a)));
  if (!Cloud.secOk) return { pub, sec: null };
  const sec = { notes: pub.notes || '', partNotes: {}, journal: [], maps: [], marks: {}, reqDc: null };
  pub.notes = '';
  sec.parts = pub.parts || []; pub.parts = [];   // capítulos e locais: só o mestre vê (nomes, fichas e anotações)
  const jr = pub.journal || [];
  sec.journal = jr.filter(j => !j.shared); pub.journal = jr.filter(j => j.shared);
  const maps = pub.maps || [];
  sec.maps = maps.filter(m => !m.shown);
  pub.maps = maps.filter(m => m.shown).map(m => { const hid = (m.marks || []).filter(k => !k.shown); if (hid.length) sec.marks[m.id] = hid; return Object.assign({}, m, { marks: (m.marks || []).filter(k => k.shown) }); });
  if (pub.req) { sec.reqDc = pub.req.dc || 0; if (!pub.req.showDc) pub.req.dc = 0; }
  if (pub.tarokka && pub.tarokka.slots) {   // leitura de Tarokka: jogadores só recebem as cartas reveladas
    sec.tarokka = pub.tarokka;
    const slots = {};
    Object.entries(pub.tarokka.slots).forEach(([k, v]) => { slots[k] = v.shown ? v : { shown: false }; });
    pub.tarokka = { at: pub.tarokka.at, slots };
  }
  return { pub, sec };
}
function advMerge(a, sec) {
  if (!sec) return a;
  if (sec.notes) a.notes = sec.notes;
  if (Array.isArray(sec.parts)) a.parts = sec.parts;   // a partir da 2.13 os capítulos ficam só nos segredos
  else (a.parts || []).forEach(p => { if (sec.partNotes && sec.partNotes[p.id]) p.notes = sec.partNotes[p.id]; });   // dados antigos
  a.journal = (a.journal || []).concat(sec.journal || []).sort((x, y) => x.at - y.at);
  a.maps = (a.maps || []).concat(sec.maps || []).sort((x, y) => x.at - y.at);
  a.maps.forEach(m => { const hid = (sec.marks || {})[m.id]; if (hid) m.marks = (m.marks || []).concat(hid); });
  if (a.req && sec.reqDc) a.req.dc = sec.reqDc;
  if (sec.tarokka) a.tarokka = sec.tarokka;
  return a;
}
const genCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

const AUTH_ERR = [
  [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
  [/email not confirmed/i, 'Confirme seu e-mail antes de entrar (veja a caixa de entrada e o spam).'],
  [/already registered|already been registered/i, 'Já existe uma conta com este e-mail.'],
  [/at least 6|password should/i, 'A senha precisa ter pelo menos 6 caracteres.'],
  [/rate limit|too many/i, 'Muitas tentativas em pouco tempo. Espere alguns minutos e tente de novo.'],
  [/invalid email|unable to validate email/i, 'E-mail inválido.'],
  [/same password|different from the old/i, 'A nova senha precisa ser diferente da anterior.'],
  [/failed to fetch|network/i, 'Sem conexão com o servidor. Verifique a internet.']
];
const errPt = e => { const m = String((e && e.message) || e || 'Erro desconhecido'); const f = AUTH_ERR.find(([re]) => re.test(m)); return f ? f[1] : m; };

// ---------------------------------------------------------------- tela de login
function authHtml(mode, msg = '', ok = false) {
  const tabs = mode === 'entrar' || mode === 'criar' ? `<div class="auth-tabs">
      <button type="button" data-auth="entrar" class="${mode === 'entrar' ? 'on' : ''}">Entrar</button>
      <button type="button" data-auth="criar" class="${mode === 'criar' ? 'on' : ''}">Criar conta</button></div>` : '';
  const forms = {
    entrar: `<form data-authf="entrar">
        <label>E-mail</label><input name="email" type="email" autocomplete="email" required>
        <label>Senha</label><input name="pass" type="password" autocomplete="current-password" required>
        <button class="primary wide">Entrar</button>
        <button type="button" class="linkish" data-auth="esqueci">Esqueci minha senha</button></form>`,
    criar: `<form data-authf="criar">
        <label>Seu nome</label><input name="name" autocomplete="nickname" required maxlength="40" placeholder="Como o grupo te chama">
        <label>E-mail</label><input name="email" type="email" autocomplete="email" required>
        <label>Senha</label><input name="pass" type="password" autocomplete="new-password" minlength="6" required placeholder="Pelo menos 6 caracteres">
        <label>Repita a senha</label><input name="pass2" type="password" autocomplete="new-password" minlength="6" required>
        <button class="primary wide">Criar conta</button>
        <p class="muted small">A conta é criada na hora e você já entra. Use um e-mail real: ele serve para recuperar a senha.</p></form>`,
    esqueci: `<form data-authf="esqueci">
        <h3>Recuperar senha</h3>
        <label>E-mail da conta</label><input name="email" type="email" autocomplete="email" required>
        <button class="primary wide">Enviar link de recuperação</button>
        <button type="button" class="linkish" data-auth="entrar">Voltar</button></form>`,
    nova: `<form data-authf="nova">
        <h3>Escolha uma nova senha</h3>
        <label>Nova senha</label><input name="pass" type="password" autocomplete="new-password" minlength="6" required>
        <label>Repita a nova senha</label><input name="pass2" type="password" autocomplete="new-password" minlength="6" required>
        <button class="primary wide">Salvar nova senha</button></form>`,
    aviso: `<div class="auth-note">${icon('scroll')}<p>${msg}</p><button type="button" class="primary wide" data-auth="entrar">Ir para o login</button></div>`
  };
  return `<div class="auth-box">
    <div class="auth-brand">${icon('r_anao', 'auth-ic')}<h1>Anão Velho</h1><p>Fichas e campanhas de D&amp;D 5ª edição</p></div>
    ${tabs}${forms[mode] || forms.entrar}
    ${mode !== 'aviso' && msg ? `<p class="auth-msg ${ok ? 'ok' : ''}">${msg}</p>` : ''}
  </div>`;
}
function showAuth(mode, msg, ok) {
  let el = $('#auth');
  if (!el) { el = document.createElement('div'); el.id = 'auth'; document.body.appendChild(el); }
  el.innerHTML = authHtml(mode, msg, ok);
  el.hidden = false;
  const first = $('input', el); if (first) first.focus();
}
function hideAuth() { const el = $('#auth'); if (el) el.hidden = true; }
const redirectUrl = () => location.origin + location.pathname;

document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('#auth [data-auth]');
  if (b) { ev.preventDefault(); showAuth(b.dataset.auth); }
});
document.addEventListener('submit', async ev => {
  const f = ev.target.closest && ev.target.closest('#auth form[data-authf]');
  if (!f) return;
  ev.preventDefault();
  const mode = f.dataset.authf, v = n => (f[n] ? f[n].value.trim() : ''), btn = $('button.primary', f);
  const fail = m => showAuth(mode, errPt(m));
  btn.disabled = true; btn.textContent = 'Aguarde…';
  try {
    const auth = Cloud.sb.auth;
    if (mode === 'entrar') {
      const { data, error } = await auth.signInWithPassword({ email: v('email'), password: f.pass.value });
      if (error) return fail(error);
      await cloudStart(data.user);
    } else if (mode === 'criar') {
      if (f.pass.value !== f.pass2.value) return fail('As senhas não são iguais.');
      const { data, error } = await auth.signUp({ email: v('email'), password: f.pass.value, options: { data: { name: v('name') }, emailRedirectTo: redirectUrl() } });
      if (error) return fail(error);
      if (data.session) await cloudStart(data.user);
      else showAuth('aviso', `Conta criada! Enviamos um e-mail de confirmação para <b>${esc(v('email'))}</b>. Abra o link do e-mail (veja também o spam) e depois entre com sua senha.`);
    } else if (mode === 'esqueci') {
      const { error } = await auth.resetPasswordForEmail(v('email'), { redirectTo: redirectUrl() });
      if (error) return fail(error);
      showAuth('aviso', `Se existir uma conta com <b>${esc(v('email'))}</b>, enviamos um link para criar uma nova senha.`);
    } else if (mode === 'nova') {
      if (f.pass.value !== f.pass2.value) return fail('As senhas não são iguais.');
      const { data, error } = await auth.updateUser({ password: f.pass.value });
      if (error) return fail(error);
      history.replaceState(null, '', redirectUrl());
      hideAuth(); toast('Senha alterada.');
      if (!Cloud.started) await cloudStart(data.user);
    }
  } catch (e) { fail(e); }
});

// ---------------------------------------------------------------- início
async function cloudBoot() {
  document.body.classList.add('cloud');
  document.title = 'Anão Velho';
  Cloud.sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });
  const recovering = /type=recovery/.test(location.hash);
  Cloud.sb.auth.onAuthStateChange(ev => {
    if (ev === 'PASSWORD_RECOVERY') setTimeout(() => showAuth('nova'), 0);
    else if (ev === 'SIGNED_OUT' && Cloud.started) location.reload();
  });
  const errHash = /error_description=([^&]+)/.exec(location.hash);
  const { data } = await Cloud.sb.auth.getSession();
  if (errHash) { history.replaceState(null, '', redirectUrl()); return showAuth('entrar', 'O link expirou ou já foi usado: ' + esc(decodeURIComponent(errHash[1].replace(/\+/g, ' ')))); }
  if (!data.session) return showAuth('entrar');
  if (/access_token/.test(location.hash) && !recovering) history.replaceState(null, '', redirectUrl());
  await cloudStart(data.session.user);
  if (recovering) showAuth('nova');
}

async function cloudStart(user) {
  if (Cloud.started) return;
  Cloud.started = true;
  Cloud.user = user;
  hideAuth();
  $('#main').innerHTML = '<div class="cloud-loading">' + icon('r_anao') + '<p>Abrindo a taverna…</p></div>';
  try {
    await cloudLoad();
  } catch (e) {
    Cloud.started = false;
    return showAuth('entrar', 'Não foi possível carregar os dados: ' + esc(errPt(e)));
  }
  window.save = cloudSave;
  render();
  cloudSubscribe();
  window.addEventListener('beforeunload', ev => { if (Cloud.timer || Cloud.pushing) { cloudPush(); ev.preventDefault(); ev.returnValue = ''; } });
  // celular: trocar de aplicativo, bloquear a tela ou fechar a aba não dispara beforeunload; grava na hora o que estiver pendente
  const flush = () => { if (Cloud.timer) cloudPush(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);
}

async function cloudLoad() {
  const sb = Cloud.sb;
  // tudo numa leva só (antes eram 4 idas e voltas seguidas ao servidor, de 0,3 a 0,6 s cada)
  const [pr, ch, ca, pl, se, ro, dc] = await Promise.all([
    sb.from('profiles').select('id,name,email,is_admin'),
    sb.from('characters').select('*').order('updated_at', { ascending: true }),
    sb.from('campaigns').select('*').order('created_at', { ascending: true }),
    sb.from('campaign_players').select('*'),
    sb.from('campaign_secrets').select('*'),   // só o mestre recebe algo (RLS); só é usado se for mestre
    sb.from('rolls').select('*').order('created_at', { ascending: false }).limit(300),
    sb.from('documents').select('*').order('created_at', { ascending: true })
  ]);
  for (const r of [pr, ch, ca, pl]) if (r.error) throw r.error;
  Cloud.secrets = {}; Cloud.secOk = false;
  if ((pr.data.find(p => p.id === Cloud.user.id) || {}).is_admin) {
    Cloud.secOk = !se.error;
    if (!se.error) se.data.forEach(r => { Cloud.secrets[r.campaign_id] = r.data; });
  }
  Cloud.docsOk = !dc.error;
  Cloud.docs = dc.error ? [] : dc.data;
  Cloud.rollsOk = !ro.error;
  Cloud.rolls = ro.error ? [] : ro.data;
  Cloud.profiles = Object.fromEntries(pr.data.map(p => [p.id, p]));
  Cloud.profile = Cloud.profiles[Cloud.user.id] || { id: Cloud.user.id, email: Cloud.user.email, name: Cloud.user.email, is_admin: false };
  Cloud.players = pl.data;
  Cloud.meta = {}; Cloud.synced = { c: {}, a: {}, s: {} };
  const chars = ch.data.map(r => rowToChar(r));
  const advs = ca.data.map(r => rowToAdv(r, chars));
  let ui = {};
  try { ui = JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch { ui = {}; }
  S = { chars, advs, ui: Object.assign({ view: 'char', char: null, adv: null, tab: 'origem', dockTab: 'ficha', rollMode: 'normal' }, ui) };
  // sem rascunho automático: quem ainda não tem personagem começa no Início, com o botão "Criar personagem"
  if (!S.chars.some(c => c.id === S.ui.char)) S.ui.char = ((S.chars.find(c => ownChar(c) && !c.npc) || (isAdmin() ? S.chars[0] : null)) || {}).id || null;
  if (!TABS[S.ui.tab]) S.ui.tab = 'origem';
  if (S.ui.view === 'adv' && !S.advs.some(a => a.id === S.ui.adv)) S.ui.view = 'char';
  if (!isAdmin() && !S.chars.some(c => ownChar(c) && !c.npc && !c.draft)) S.ui.view = 'home';   // ainda sem ficha pronta
  if (S.ui.view === 'char' && !S.ui.char) S.ui.view = 'home';
  draftStartTab();
}
function rowToChar(r) {
  Cloud.meta[r.id] = { owner: r.owner, campaign_id: r.campaign_id, max_level: r.max_level, at: r.updated_at };
  const c = migrateChar(Object.assign({}, r.data, { id: r.id }));
  Cloud.synced.c[r.id] = stable(c);
  return c;
}
function rowToAdv(r, chars) {
  const a = Object.assign(blankAdv(), JSON.parse(JSON.stringify(r.data || {})), { id: r.id, name: r.name, code: r.code });
  advMerge(a, Cloud.secrets[r.id]);
  a.members = (chars || S.chars).filter(c => (Cloud.meta[c.id] || {}).campaign_id === r.id).map(c => c.id);
  Cloud.synced.a[r.id] = stable({ name: r.name, code: r.code, data: r.data || {} });
  if (Cloud.secOk) Cloud.synced.s[r.id] = stable(Cloud.secrets[r.id] || null);
  return a;
}
const refreshMembers = () => S.advs.forEach(a => { a.members = S.chars.filter(c => (Cloud.meta[c.id] || {}).campaign_id === a.id).map(c => c.id); });

// ---------------------------------------------------------------- gravação
function cloudSave() {
  try { localStorage.setItem(UI_KEY, JSON.stringify(S.ui)); } catch { /* sem espaço: ignora */ }
  clearTimeout(Cloud.timer);
  Cloud.timer = setTimeout(cloudPush, 700);
  setStatus('Salvando…', 'busy');
}
function setStatus(text, cls) {
  Cloud.status = text; Cloud.statusCls = cls || '';
  const el = $('#cloudStatus');
  if (el) { el.textContent = text; el.className = 'cloud-status ' + (cls || ''); }
  const db = $('#draftSaved');
  if (db) { db.textContent = text; db.className = 'cloud-status ' + (cls || ''); }
}

// depois de gravar, o servidor devolve só isto (antes devolvia a ficha inteira, retrato junto: o dobro do tráfego a cada gravação)
const META_COLS = 'owner,campaign_id,max_level,updated_at';
async function cloudPush() {
  clearTimeout(Cloud.timer); Cloud.timer = null;
  if (Cloud.pushing) { Cloud.again = true; return; }
  Cloud.pushing = true;
  const sb = Cloud.sb, me = Cloud.user.id, adm = isAdmin();
  let errors = [];
  try {
    // 1) campanhas (só o mestre)
    if (adm) {
      const rows = [], secs = [];
      for (const a of S.advs) {
        if (!a.code) a.code = genCode();
        const { pub, sec } = advSplit(a);
        const snap = stable({ name: a.name, code: a.code, data: pub });
        if (Cloud.synced.a[a.id] !== snap) rows.push({ row: { id: a.id, name: a.name, code: a.code, data: pub }, snap });
        if (sec && Cloud.synced.s[a.id] !== stable(sec)) secs.push({ row: { campaign_id: a.id, data: sec, updated_at: new Date().toISOString() }, sec });
      }
      // segredos primeiro: se falharem, a parte pública não é gravada sem eles (capítulos não se perdem)
      if (secs.length) {
        const { error } = await sb.from('campaign_secrets').upsert(secs.map(x => x.row));
        if (error) { errors.push(error); rows.length = 0; } else secs.forEach(x => { Cloud.secrets[x.row.campaign_id] = x.sec; Cloud.synced.s[x.row.campaign_id] = stable(x.sec); });
      }
      if (rows.length) {
        const { error } = await sb.from('campaigns').upsert(rows.map(x => x.row));
        if (error) errors.push(error); else rows.forEach(x => { Cloud.synced.a[x.row.id] = x.snap; });
      }
    }
    // 2) personagens
    const campOf = {};
    if (adm) S.advs.forEach(a => a.members.forEach(id => { if (!campOf[id]) campOf[id] = a.id; }));
    for (const c of S.chars.slice()) {
      const m = Cloud.meta[c.id];
      if (m && !adm && m.owner !== me) continue;           // ficha de outro jogador: só leitura
      const snap = stable(c);
      const camp = adm ? (campOf[c.id] || null) : (m ? m.campaign_id : null);
      if (m && Cloud.synced.c[c.id] === snap && m.campaign_id === camp) continue;
      if (!m) {
        const { data, error } = await sb.from('characters').insert({ id: c.id, owner: me, campaign_id: adm ? camp : null, data: c }).select(META_COLS).single();
        if (error) {
          errors.push(error);
          if (/nível|level/i.test(error.message)) {   // jogador tentou criar/importar personagem acima do nível 1
            S.chars = S.chars.filter(x => x !== c);
            fixView();
            alert(`"${c.name}" não foi salvo: personagens novos de jogador começam no nível 1. Peça ao mestre para importar a ficha e passar para você.`);
            render();
          }
          continue;
        }
        Cloud.meta[c.id] = { owner: data.owner, campaign_id: data.campaign_id, max_level: data.max_level, at: data.updated_at };
      } else {
        const upd = adm ? { data: c, campaign_id: camp } : { data: c };
        // só grava se a ficha no servidor ainda for a versão que esta aba conhece (updated_at igual):
        // assim uma aba antiga ou um aparelho que ficou dormindo não apaga o que foi feito depois em outro lugar
        let q = sb.from('characters').update(upd).eq('id', c.id);
        if (m.at) q = q.eq('updated_at', m.at);
        const { data, error } = await q.select(META_COLS).maybeSingle();
        if (error) { errors.push(error); continue; }
        if (!data) { await charConflict(c); continue; }
        Object.assign(Cloud.meta[c.id], { campaign_id: data.campaign_id, max_level: data.max_level, at: data.updated_at });
      }
      Cloud.synced.c[c.id] = snap;
    }
    // 3) exclusões
    const ids = new Set(S.chars.map(c => c.id));
    for (const id of Object.keys(Cloud.synced.c)) {
      if (ids.has(id)) continue;
      const m = Cloud.meta[id];
      if (m && !adm && m.owner !== me) { delete Cloud.synced.c[id]; continue; }
      const { error } = await sb.from('characters').delete().eq('id', id);
      if (error) errors.push(error); else { delete Cloud.synced.c[id]; delete Cloud.meta[id]; }
    }
    if (adm) {
      const aids = new Set(S.advs.map(a => a.id));
      for (const id of Object.keys(Cloud.synced.a)) {
        if (aids.has(id)) continue;
        const { error } = await sb.from('campaigns').delete().eq('id', id);
        if (error) errors.push(error); else delete Cloud.synced.a[id];
      }
    }
  } catch (e) { errors.push(e); }
  Cloud.pushing = false;
  if (errors.length) { setStatus('Erro ao salvar', 'err'); toast('Não foi possível salvar: ' + errPt(errors[0])); }
  else setStatus('Salvo ✓', 'ok');
  if (Cloud.again) { Cloud.again = false; cloudPush(); }
}

// ---------------------------------------------------------------- tempo real
function cloudSubscribe() {
  Cloud.sb.channel('anao-velho')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'characters' }, onRemoteChar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'campaigns' }, onRemoteCamp)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'documents' }, onRemoteDoc)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rolls' }, onRemoteRoll)
    .subscribe();
}
function softRender() {
  clearTimeout(Cloud.rt);
  Cloud.rt = setTimeout(() => {
    const a = document.activeElement;
    if ((a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('#main, #modal')) || !$('#modal').hidden || Cloud.timer) return softRender();
    render();
  }, 500);
}
// a ficha mudou no servidor depois que esta aba a carregou: fica a versão do servidor, a daqui não é gravada
async function charConflict(c) {
  const { data: r, error } = await Cloud.sb.from('characters').select('*').eq('id', c.id).maybeSingle();
  if (error) return;
  const i = S.chars.findIndex(x => x.id === c.id);
  if (!r) { if (i >= 0) S.chars.splice(i, 1); delete Cloud.meta[c.id]; delete Cloud.synced.c[c.id]; fixView(); render(); return; }
  const fresh = rowToChar(r);
  if (i >= 0) S.chars[i] = fresh; else S.chars.push(fresh);
  refreshMembers(); render();
  toast(`A ficha "${fresh.name || c.name}" tinha uma versão mais nova (mudada em outra aba ou aparelho). Carreguei a mais nova; a mudança feita aqui agora há pouco não foi gravada.`);
}
function onRemoteChar(p) {
  if (p.eventType === 'DELETE') {
    const id = p.old && p.old.id;
    if (!id || !Cloud.meta[id]) return;
    delete Cloud.meta[id]; delete Cloud.synced.c[id];
    S.chars = S.chars.filter(c => c.id !== id);
    fixView();
    refreshMembers(); softRender(); return;
  }
  const r = p.new;
  // ficha grande (retrato) passa do limite do tempo real: o aviso chega sem "data". Nunca montar ficha
  // em branco com isso (era o que apagava fichas): busca a ficha completa no servidor e segue com ela.
  if (!r || !r.data || typeof r.data !== 'object' || (p.errors && p.errors.length)) {
    if (r && r.id) Cloud.sb.from('characters').select('*').eq('id', r.id).maybeSingle().then(({ data }) => { if (data) onRemoteChar({ eventType: 'UPDATE', new: data }); });
    return;
  }
  const old = Cloud.meta[r.id];
  const levelGranted = old && !isAdmin() && r.owner === Cloud.user.id && r.max_level > old.max_level;
  const c = migrateChar(Object.assign({}, r.data, { id: r.id }));
  const snap = stable(c);
  Cloud.meta[r.id] = { owner: r.owner, campaign_id: r.campaign_id, max_level: r.max_level, at: r.updated_at };
  if (Cloud.synced.c[r.id] !== snap) {
    const i = S.chars.findIndex(x => x.id === r.id);
    if (i >= 0) S.chars[i] = c; else S.chars.push(c);
    Cloud.synced.c[r.id] = snap;
  }
  refreshMembers();
  if (levelGranted) toast(`O mestre liberou o nível ${r.max_level} para ${c.name}! Use "Subir de nível".`);
  softRender();
}
function onRemoteCamp(p) {
  if (p.eventType === 'DELETE') {
    const id = p.old && p.old.id;
    S.advs = S.advs.filter(a => a.id !== id); delete Cloud.synced.a[id];
    softRender(); return;
  }
  const r = p.new;
  // campanha grande (imagens, mapas) passa do limite do tempo real e chega sem "data": busca a linha completa
  if (!r || !r.data || typeof r.data !== 'object' || (p.errors && p.errors.length)) {
    if (r && r.id) Cloud.sb.from('campaigns').select('*').eq('id', r.id).maybeSingle().then(({ data }) => { if (data) onRemoteCamp({ eventType: 'UPDATE', new: data }); });
    return;
  }
  const snap = stable({ name: r.name, code: r.code, data: r.data });
  if (Cloud.synced.a[r.id] === snap) return;
  const a = rowToAdv(r);
  const i = S.advs.findIndex(x => x.id === r.id);
  const prev = i >= 0 ? S.advs[i] : null;
  const prevAt = prev && prev.scene ? prev.scene.at || 0 : 0, prevReq = prev && prev.req ? prev.req.id : '';
  const turnKey = x => { const cb = x && x.combat; return cb && cb.active && cb.order[cb.turn] ? cb.round + '|' + cb.turn + '|' + cb.order[cb.turn].id : ''; };
  const prevTurn = turnKey(prev);
  if (i >= 0) S.advs[i] = a; else S.advs.push(a);
  if (!isAdmin()) {
    let shown = false;
    // pedido de teste para um personagem meu
    if (a.req && a.req.id !== prevReq && reqMine(a).length) {
      if ($('#modal').hidden) { reqModal(a); shown = true; } else toast('O mestre pede um teste: ' + a.req.label);
      if (navigator.vibrate) navigator.vibrate(120);
    }
    // o mestre colocou personagens em cena → aparece na tela
    if (!shown && a.scene && a.scene.items && a.scene.items.length && (a.scene.at || 0) > prevAt) {
      if ($('#modal').hidden) showSceneModal(a); else toast('O mestre está mostrando personagens na campanha ' + a.name + '.');
    }
    // é a vez de um personagem meu
    const tk = turnKey(a), o = tk && a.combat.order[a.combat.turn];
    if (tk && tk !== prevTurn && o.kind === 'c' && S.chars.some(c => c.id === o.id && ownChar(c))) {
      toast(`É a sua vez, ${o.t ? o.t.name : 'aventureiro'}!`);
      if (navigator.vibrate) navigator.vibrate([90, 60, 90]);
    }
  }
  softRender();
}

// ---------------------------------------------------------------- permissões na interface
const READ_OK = new Set(['selChar', 'xfHow', 'selAdv', 'goTab', 'dockTab', 'rollMode', 'trayAdd', 'trayDel', 'trayMod', 'trayClear', 'trayRoll', 'closeRoll', 'rules', 'about',
  'closeModal', 'print', 'exportChar', 'exportAll', 'newChar', 'dupChar', 'joinCamp', 'logout', 'cloudReload', 'copyCode', 'importFile', 'levelup', 'advTest', 'advGroupRoll', 'toggleW', 'spellPeek', 'goPend', 'pendToggle', 'partToggle', 'docOpen', 'sceneGo',
  'advTab', 'goHome', 'leaveGo', 'pickInfo', 'sceneInfo', 'rollSecret', 'mapSel', 'mapZoom', 'mapFull', 'mapInfo', 'drawer', 'spellOpen', 'goTab']);
function cloudBlocks(act, el) {
  if (!CLOUD || isAdmin() || READ_OK.has(act)) return false;
  if (S.ui.view === 'adv' || /^adv|Adv$/.test(act)) {
    if (act === 'advHp' && el && el.dataset.kind === 'c') { const c = S.chars.find(x => x.id === el.dataset.id); if (c && ownChar(c)) return false; }
    toast('Só o mestre pode alterar a campanha.');
    return true;
  }
  if (!ownChar(cur())) { toast('Esta ficha é de outro jogador: somente leitura.'); return true; }
  return false;
}
function cloudAfterRender() {
  if (!CLOUD || !Cloud.started) return;
  if (isAdmin()) return;
  const ro = S.ui.view === 'adv' || !ownChar(cur());
  if (ro) $$('#main input, #main select, #main textarea').forEach(el => {
    if (el.dataset.filter || el.dataset.free || el.dataset.ch === 'advTest' || el.closest('.hpctl')) return;
    el.disabled = true;
  });
  if (S.ui.view === 'char') {
    const c = cur();
    if (ownChar(c) && c.level >= maxLevel(c)) $$('[data-act="levelup"]').forEach(b => { b.disabled = true; b.title = 'O mestre ainda não liberou o próximo nível.'; });
  }
}

// trechos de interface usados pelas outras telas
function cloudHeroExtra(c) {
  if (!CLOUD || !Cloud.started) return '';
  const m = Cloud.meta[c.id] || {};
  if (isAdmin()) return lvlGranted(c) ? `<span class="tag ok"${tipText('Nível liberado', `${profName(m.owner)} já pode subir ${c.name} para o nível ${m.max_level}.`)}>Aguardando ${esc(profName(m.owner))}</span>` : '';
  if (!ownChar(c)) return `<span class="tag"${tipText('Somente leitura', 'Ficha de outro jogador da sua campanha.')}>de ${esc(profName(m.owner))}</span>`;
  return c.level < maxLevel(c) ? `<span class="tag ok lvl-free">Nível ${c.level + 1} liberado!</span>`
    : `<span class="tag"${tipText('Subida de nível', 'Quando o mestre liberar o próximo nível, o botão "Subir de nível" fica disponível.')}>Aguardando o mestre</span>`;
}
function ownerTag(c) {
  if (!CLOUD || !Cloud.started) return '';
  const m = Cloud.meta[c.id];
  if (!m || m.owner === Cloud.user.id) return '';
  return ` · ${esc(profName(m.owner))}`;
}
function cloudOwnerField(c) {
  if (!CLOUD || !Cloud.started || !isAdmin()) return '';
  const m = Cloud.meta[c.id];
  if (!m) return '';
  return `<div><label${tipText('Dono da ficha', 'Jogador que pode editar este personagem. Use para passar uma ficha importada para o jogador certo.')}>Dono da ficha</label>
    <select data-ch="setOwner">${Object.values(Cloud.profiles).map(p => `<option value="${p.id}" ${p.id === m.owner ? 'selected' : ''}>${esc(p.name || p.email)}${p.is_admin ? ' (mestre)' : ''}</option>`).join('')}</select></div>`;
}
function cloudAdvInfo(a) {
  if (!CLOUD || !Cloud.started) return '';
  const players = Cloud.players.filter(p => p.campaign_id === a.id).map(p => profName(p.user_id));
  return `<div class="camp-code"><span${tipText('Código de convite', 'Passe este código aos jogadores. Eles entram em "Entrar numa campanha" e escolhem qual personagem levam.')}>Código: <b>${esc(a.code || '(salvando…)')}</b></span>
    ${a.code ? `<button class="mini" data-act="copyCode" data-code="${esc(a.code)}">Copiar</button>` : ''}
    <span class="muted small">${players.length ? 'Jogadores: ' + players.map(esc).join(', ') : 'Nenhum jogador entrou ainda.'}</span>
    <button class="mini ghost" data-act="cloudReload"${tipText('Atualizar', 'Recarrega fichas, jogadores e campanhas do servidor.')}>↻</button></div>`;
}
function cloudFoot() {
  if (!CLOUD || !Cloud.started) return '';
  return `<div class="cloud-user"><span${tipText(Cloud.profile.name || '', (Cloud.profile.email || '') + (isAdmin() ? ' · mestre (vê e edita tudo)' : ' · jogador'))}>${icon(isAdmin() ? 'crown' : 'person')} ${esc(Cloud.profile.name || Cloud.profile.email)}</span>
    <span id="cloudStatus" class="cloud-status ${Cloud.statusCls || ''}">${esc(Cloud.status)}</span>
    <button class="mini ghost" data-act="logout">Sair</button></div>`;
}

// ---------------------------------------------------------------- ações do modo site
Object.assign(ACT, {
  logout() { (async () => { await cloudPush(); await Cloud.sb.auth.signOut(); location.reload(); })(); return false; },
  cloudReload() { (async () => { await cloudPush(); await cloudLoad(); render(); toast('Dados atualizados.'); })(); return false; },
  copyCode(el) { navigator.clipboard && navigator.clipboard.writeText(el.dataset.code); toast('Código copiado: ' + el.dataset.code); return false; },
  grantLevel(el, c) {
    (async () => {
      await cloudPush();
      const { error } = await Cloud.sb.rpc('set_max_level', { p_char: c.id, p_level: c.level + 1 });
      if (error) return toast('Erro: ' + errPt(error));
      Cloud.meta[c.id].max_level = c.level + 1;
      if (!$('#modal').hidden) closeModal();
      toast(`Nível ${c.level + 1} liberado para ${c.name}. ${profName(Cloud.meta[c.id].owner)} faz as escolhas ao subir.`);
      render();
    })();
    return false;
  },
  joinCamp() {
    const mine = S.chars.filter(ownChar);
    openModal(`<h2>${icon('map')} Entrar numa campanha</h2>
      <p class="muted">Peça ao mestre o código de convite da campanha.</p>
      <form data-form="joinCamp">
        <label>Código</label><input name="code" required maxlength="12" autocomplete="off" style="text-transform:uppercase" placeholder="Ex.: K7M2QX">
        <label>Personagem que você leva</label>
        <select name="char"><option value="">(escolher depois)</option>${mine.map(c => `<option value="${c.id}" ${c.id === S.ui.char ? 'selected' : ''}>${esc(c.name)} (${esc(getClass(c).name)} ${c.level})</option>`).join('')}</select>
        <div class="foot"><button type="button" class="ghost" data-act="closeModal">Cancelar</button><button class="primary">Entrar</button></div>
      </form>`);
    return false;
  }
});
FORM.joinCamp = form => {
  const code = form.code.value.trim(), ch = form.char.value || null;
  (async () => {
    await cloudPush();
    const { data, error } = await Cloud.sb.rpc('join_campaign', { p_code: code, p_char: ch });
    if (error) return toast(errPt(error));
    closeModal();
    await cloudLoad();
    S.ui.view = 'adv'; S.ui.adv = data;
    render();
    toast('Você entrou na campanha!');
  })();
  return false;
};
CH.setOwner = (el, c) => {
  (async () => {
    await cloudPush();
    const { error } = await Cloud.sb.from('characters').update({ owner: el.value }).eq('id', c.id);
    if (error) return toast('Erro: ' + errPt(error));
    Cloud.meta[c.id].owner = el.value;
    toast(`${c.name} agora é de ${profName(el.value)}.`);
    render();
  })();
  return false;
};

// no site, cada personagem fica em uma campanha só; o jogador só sobe até o nível liberado
if (CLOUD) {
  const advAdd = CH.advAdd;
  CH.advAdd = (el, c, ev) => { if (el.value) S.advs.forEach(a => { if (a !== curAdv()) a.members = a.members.filter(id => id !== el.value); }); return advAdd(el, c, ev); };
  const newAdv = ACT.newAdv;
  ACT.newAdv = (el, c, ev) => { const r = newAdv(el, c, ev); const a = curAdv(); if (a) { a.code = genCode(); a.name = 'Nova campanha'; } return r; };
  const levelup = ACT.levelup;
  ACT.levelup = (el, c, ev) => {
    if (masterGrants(c)) { if (c.level < 20) { lvlUp = { preview: true, hpMode: 'avg', rolled: null, subclass: c.subclass, asi: { type: 'asi2', a: '', b: '', feat: '', featAbil: '' } }; renderLevelUp(); } return false; }
    if (!isAdmin() && ownChar(c) && c.level >= maxLevel(c)) { toast(`O mestre ainda não liberou o nível ${c.level + 1}.`); return false; }
    return levelup(el, c, ev);
  };
  const luConfirm = ACT.luConfirm;
  ACT.luConfirm = (el, c, ev) => {
    if (!isAdmin() && !lvlUp.edit && c.level >= maxLevel(c)) { closeModal(); toast('Nível não liberado pelo mestre.'); return false; }
    return luConfirm(el, c, ev);
  };
}


// ---------------------------------------------------------------- documentos (imagens e PDF) da campanha
async function loadDocs() {
  if (!CLOUD || !Cloud.sb) return;
  const { data, error } = await Cloud.sb.from('documents').select('*').order('created_at', { ascending: true });
  Cloud.docsOk = !error;
  Cloud.docs = error ? [] : data;
}
function onRemoteDoc(p) {
  if (p.eventType === 'DELETE') { const id = p.old && p.old.id; Cloud.docs = Cloud.docs.filter(d => d.id !== id); softRender(); return; }
  const r = p.new, i = Cloud.docs.findIndex(d => d.id === r.id);
  if (i >= 0) Cloud.docs[i] = r; else { Cloud.docs.push(r); if (!isAdmin()) toast('Novo documento liberado: ' + r.name); }
  softRender();
}
const fmtSize = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const safeName = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80) || 'arquivo';
const docVis = d => d.visibility === 'all' ? 'Todos da campanha' : d.visibility === 'some' ? (d.allowed.length === 1 ? profName(d.allowed[0]) : d.allowed.length + ' jogadores') : 'Oculto';
const campPlayers = a => Cloud.players.filter(p => p.campaign_id === a.id).map(p => p.user_id).filter(id => !(Cloud.profiles[id] || {}).is_admin);

function docsCard(a) {
  if (!CLOUD || !Cloud.started) return '';
  const adm = isAdmin(), docs = Cloud.docs.filter(d => d.campaign_id === a.id);
  if (!adm && !docs.length) return '';
  const partName = id => { const p = (a.parts || []).find(x => x.id === id); return p ? p.name : ''; };
  const row = d => {
    const pdf = d.mime === 'application/pdf';
    return `<div class="doc-row"><button class="doc-main" data-act="docOpen" data-id="${d.id}"${tipText(d.name, pdf ? 'Abre o PDF.' : 'Abre a imagem.')}>${icon(pdf ? 'scroll' : 'card')}<span class="li-txt"><b>${esc(d.name)}</b><small>${pdf ? 'PDF' : 'Imagem'} · ${fmtSize(d.size)}${d.part_id && partName(d.part_id) ? ' · ' + esc(partName(d.part_id)) : ''}</small></span></button>
      ${adm ? `<button class="vis-btn ${d.visibility}" data-act="docShare" data-id="${d.id}"${tipText('Quem vê', 'Clique para liberar para todos da campanha, para jogadores específicos, ou ocultar.')}>${icon(d.visibility === 'none' ? 'lock' : 'eye')} ${esc(docVis(d))}</button>
        <button class="mini danger" data-act="docDel" data-id="${d.id}" aria-label="Excluir documento">✕</button>` : ''}</div>`;
  };
  return `<div class="card docs-card"><h2>${icon('scroll')} Documentos</h2>
    ${adm ? `<p class="muted small">Envie imagens (mapas, retratos, cartas) e PDFs. Eles chegam <b>ocultos</b>: clique em "Oculto" para liberar para todos da campanha ou para jogadores específicos. Até 50 MB por arquivo.</p>
      ${Cloud.docsOk ? `<p class="btn-row"><button class="primary" data-act="docPick">${icon('up')} Enviar documentos</button><input type="file" id="docFile" data-ch="docUpload" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" hidden></p>`
        : '<p class="warn">Os documentos ainda não foram ativados no banco (rode a parte v2.6 do supabase/schema.sql).</p>'}` : ''}
    ${docs.length ? `<div class="doc-list">${docs.map(row).join('')}</div>` : '<p class="muted small">Nenhum documento ainda.</p>'}
  </div>`;
}

function shrinkBig(file, max = 2400) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      cv.toBlob(b => (b ? resolve(b) : reject(new Error('falha ao reduzir'))), 'image/jpeg', 0.92);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagem inválida')); };
    img.src = url;
  });
}
const OK_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf'];
async function uploadDocs(files, a) {
  await cloudPush();   // a campanha precisa existir no banco antes
  let n = 0;
  for (const f of files) {
    if (!OK_TYPES.includes(f.type)) { toast(`"${f.name}": só imagens (JPG, PNG, WebP, GIF) e PDF.`); continue; }
    let blob = f, type = f.type, fname = f.name;
    if (/^image\/(jpeg|png|webp)$/.test(f.type) && f.size > 6 * 1048576) {
      try { blob = await shrinkBig(f, 4000); type = 'image/jpeg'; fname = f.name.replace(/\.\w+$/, '') + '.jpg'; } catch { /* envia o original */ }
    }
    if (blob.size > 50 * 1048576) { toast(`"${f.name}" passa de 50 MB.`); continue; }
    setStatus('Enviando ' + f.name + '…');
    const id = crypto.randomUUID(), path = `${a.id}/${id}-${safeName(fname)}`;
    const up = await Cloud.sb.storage.from('docs').upload(path, blob, { contentType: type, upsert: false });
    if (up.error) { toast('Erro ao enviar ' + f.name + ': ' + errPt(up.error)); continue; }
    const { data, error } = await Cloud.sb.from('documents').insert({ id, campaign_id: a.id, name: f.name.replace(/\.\w+$/, ''), path, mime: type, size: blob.size }).select().single();
    if (error) { toast('Erro ao registrar ' + f.name + ': ' + errPt(error)); await Cloud.sb.storage.from('docs').remove([path]); continue; }
    if (!Cloud.docs.some(d => d.id === data.id)) Cloud.docs.push(data);
    n++;
  }
  setStatus('Salvo', 'ok');
  if (n) toast(`${n} documento(s) enviado(s). Estão ocultos: clique em "Oculto" para liberar.`);
  render();
}
const docOpen = {};
// ---------------------------------------------------------------- leitor de PDF dentro do app (pdf.js, para o Android)
const vendorUrl = p => new URL('js/vendor/pdfjs/' + p, document.baseURI).href;
let PDFJS = null, PDFV = null;
async function pdfLib() {
  if (!PDFJS) { PDFJS = await import(vendorUrl('pdf.min.js')); PDFJS.GlobalWorkerOptions.workerSrc = vendorUrl('pdf.worker.min.js'); }
  return PDFJS;
}
async function pdfView(d) {
  if (PDFV) { try { PDFV.doc.destroy(); } catch { /* ok */ } PDFV = null; }
  openModal(`<h2>${icon('scroll')} ${esc(d.name)}</h2><div class="pdfv" id="pdfv" data-doc="${d.id}"><p class="muted pdfv-msg">Carregando o PDF…</p></div>
    <div class="foot pdfv-foot"><span class="pdfv-zoom"><button class="mini" data-act="pdfZoom" data-d="-1" aria-label="Diminuir">−</button><b id="pdfZ">100%</b><button class="mini" data-act="pdfZoom" data-d="1" aria-label="Aumentar">+</button></span><small class="muted" id="pdfPages"></small>
      <button class="ghost" data-act="pdfOut" data-id="${d.id}">Abrir fora</button><button class="primary" data-act="closeModal">Fechar</button></div>`, true);
  try {
    const [lib, url] = await Promise.all([pdfLib(), docUrl(d)]);
    if (!url) { closeModal(); Cloud.docs = Cloud.docs.filter(x => x !== d); render(); return toast('Este documento não está mais disponível.'); }
    const buf = await (await fetch(url)).arrayBuffer();
    const doc = await lib.getDocument({ data: buf, isEvalSupported: false, standardFontDataUrl: vendorUrl('standard_fonts/') }).promise;
    const box = $('#pdfv');
    if (!box || box.dataset.doc !== d.id) { doc.destroy(); return; }
    const p1 = await doc.getPage(1), v1 = p1.getViewport({ scale: 1 });
    PDFV = { doc, id: d.id, zoom: 1, ratio: v1.height / v1.width };
    pdfLayout();
  } catch (e) {
    const box = $('#pdfv');
    if (box) box.innerHTML = '<p class="warn">Não foi possível mostrar este PDF aqui. Use "Abrir fora".</p>';
  }
}
function pdfLayout() {
  const box = $('#pdfv');
  if (!box || !PDFV || box.dataset.doc !== PDFV.id) return;
  if (PDFV.obs) PDFV.obs.disconnect();
  const W = Math.round((box.clientWidth - 2) * PDFV.zoom), n = PDFV.doc.numPages;
  PDFV.w = W;
  box.innerHTML = Array.from({ length: n }, (_, i) => `<div class="pdfv-page" data-n="${i + 1}" style="width:${W}px;height:${Math.round(W * PDFV.ratio)}px"></div>`).join('');
  PDFV.obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pdfPage(e.target); }), { root: box, rootMargin: '800px 0px' });
  $$('.pdfv-page', box).forEach(el => PDFV.obs.observe(el));
  const z = $('#pdfZ'), pg = $('#pdfPages');
  if (z) z.textContent = Math.round(PDFV.zoom * 100) + '%';
  if (pg) pg.textContent = n + (n > 1 ? ' páginas' : ' página');
}
async function pdfPage(el) {
  if (!PDFV || el.dataset.done === String(PDFV.w)) return;
  const v = PDFV, w = v.w;
  el.dataset.done = String(w);
  const page = await v.doc.getPage(+el.dataset.n), base = page.getViewport({ scale: 1 });
  let k = w / base.width * Math.max(2, Math.min(3, (window.devicePixelRatio || 1) * 1.5));   // nítido mesmo em tela de densidade baixa
  const maxPx = 14e6;   // limite de canvas dos celulares
  if (base.width * base.height * k * k > maxPx) k = Math.sqrt(maxPx / (base.width * base.height));
  const vp = page.getViewport({ scale: k }), cv = document.createElement('canvas');
  cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
  try { await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; } catch { /* página com erro: fica em branco */ }
  if (!PDFV || PDFV.w !== w) return;   // zoom mudou enquanto desenhava
  el.style.height = Math.round(w * vp.height / vp.width) + 'px';
  el.replaceChildren(cv);
}
// muda o tamanho das páginas sem apagar o que já está desenhado; redesenha nítido as que estão à vista
function pdfResize(zoom, cx, cy) {
  const box = $('#pdfv');
  if (!box || !PDFV) return;
  const fx = (box.scrollLeft + cx) / Math.max(1, box.scrollWidth), fy = (box.scrollTop + cy) / Math.max(1, box.scrollHeight);
  PDFV.zoom = zoom;
  PDFV.w = Math.round((box.clientWidth - 2) * zoom);
  $$('.pdfv-page', box).forEach(el => { const r = el.offsetHeight / Math.max(1, el.offsetWidth); el.style.width = PDFV.w + 'px'; el.style.height = Math.round(PDFV.w * r) + 'px'; });
  box.scrollLeft = fx * box.scrollWidth - cx; box.scrollTop = fy * box.scrollHeight - cy;
  const z = $('#pdfZ');
  if (z) z.textContent = Math.round(zoom * 100) + '%';
}
function pdfSharpen() {
  const box = $('#pdfv');
  if (!box || !PDFV || !PDFV.obs) return;
  $$('.pdfv-page', box).forEach(el => { PDFV.obs.unobserve(el); PDFV.obs.observe(el); });   // observar de novo dispara para as páginas à vista
}
// pinça com dois dedos no PDF: aproxima e depois redesenha nítido
const PDFP = { g: null };
document.addEventListener('touchstart', ev => {
  const box = ev.target.closest && ev.target.closest('#pdfv');
  if (!box || !PDFV || ev.touches.length !== 2) return;
  const t = ev.touches, r = box.getBoundingClientRect();
  PDFP.g = { z0: PDFV.zoom, z: PDFV.zoom, d0: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1, cx: (t[0].clientX + t[1].clientX) / 2 - r.left, cy: (t[0].clientY + t[1].clientY) / 2 - r.top };
}, { capture: true, passive: true });
document.addEventListener('touchmove', ev => {
  const g = PDFP.g;
  if (!g || ev.touches.length < 2) return;
  ev.preventDefault();
  const t = ev.touches, d = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
  g.z = Math.max(1, Math.min(5, g.z0 * d / g.d0));
  pdfResize(g.z, g.cx, g.cy);
}, { capture: true, passive: false });
const pdfPinchEnd = ev => { if (PDFP.g && ev.touches.length < 2) { PDFP.g = null; pdfSharpen(); } };
document.addEventListener('touchend', pdfPinchEnd, true);
document.addEventListener('touchcancel', pdfPinchEnd, true);
Object.assign(ACT, {
  pdfZoom(el) {
    if (!PDFV) return false;
    const box = $('#pdfv');
    if (!box) return false;
    pdfResize(Math.max(1, Math.min(5, PDFV.zoom + (+el.dataset.d) * 0.5)), box.clientWidth / 2, box.clientHeight / 2);
    pdfSharpen();
    return false;
  },
  pdfOut(el) {
    const d = Cloud.docs.find(x => x.id === el.dataset.id), w = window.open('', '_blank');
    if (d) docUrl(d).then(u => { if (u && w) w.location = u; else if (w) w.close(); });
    return false;
  }
});
async function docUrl(d) {
  const { data, error } = await Cloud.sb.storage.from('docs').createSignedUrl(d.path, 3600);
  if (error || !data) return null;
  return data.signedUrl;
}

Object.assign(ACT, {
  docPick() { const i = $('#docFile'); if (i) i.click(); return false; },
  docOpen(el) {
    const d = Cloud.docs.find(x => x.id === el.dataset.id);
    if (!d) return false;
    const pdf = d.mime === 'application/pdf';
    const inApp = pdf && navigator.pdfViewerEnabled;   // navegador mostra PDF dentro da página (computador, iPhone)
    const w = null;   // sem leitor de PDF no navegador (Android): usa o pdf.js, dentro do app
    if (pdf && !inApp) pdfView(d);
    if (inApp) openModal(`<h2>${icon('scroll')} ${esc(d.name)}</h2><p class="muted">Carregando o PDF…</p>`, true);
    (async () => {
      const url = await docUrl(d);
      if (pdf && !inApp) return;
      if (!url) {
        if (w) w.close();
        if (inApp) closeModal();
        Cloud.docs = Cloud.docs.filter(x => x !== d); render();
        return toast('Este documento não está mais disponível.');
      }
      if (inApp) {
        try {
          const b = await (await fetch(url)).blob();
          if (docOpen.blob) URL.revokeObjectURL(docOpen.blob);
          docOpen.blob = URL.createObjectURL(new Blob([b], { type: 'application/pdf' }));
          if ($('#modal').hidden) return;
          openModal(`<h2>${icon('scroll')} ${esc(d.name)}</h2><iframe class="pdf-frame" src="${docOpen.blob}" title="${esc(d.name)}"></iframe>
            <div class="foot"><a class="btn ghost" href="${esc(url)}" target="_blank" rel="noopener">Abrir em nova aba</a><button class="primary" data-act="closeModal">Fechar</button></div>`, true);
        } catch { closeModal(); window.open(url, '_blank'); }
        return;
      }
      if (pdf) { if (w) w.location = url; else location.href = url; return; }
      openModal(`<h2>${icon('card')} ${esc(d.name)}</h2><div class="doc-view"><img src="${esc(url)}" alt=""></div>
        <div class="foot"><a class="btn ghost" href="${esc(url)}" target="_blank" rel="noopener">Abrir em nova aba</a><button class="primary" data-act="closeModal">Fechar</button></div>`);
    })();
    return false;
  },
  docShare(el) {
    const d = Cloud.docs.find(x => x.id === el.dataset.id), a = d && S.advs.find(x => x.id === d.campaign_id);
    if (!d || !a) return false;
    const pl = campPlayers(a);
    openModal(`<h2>${icon('eye')} Quem vê "${esc(d.name)}"?</h2>
      <form data-form="docSave" data-id="${d.id}" class="doc-share">
        <label>Nome do documento</label><input name="name" value="${esc(d.name)}" maxlength="120">
        <label>Capítulo ou local (opcional)</label><select name="part"><option value="">—</option>${(a.parts || []).map(p => `<option value="${p.id}" ${p.id === d.part_id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
        <label>Quem pode ver</label>
        <div class="vis-opts">
          ${[['none', 'lock', 'Só eu', 'Fica escondido dos jogadores.'], ['all', 'party', 'Todos da campanha', 'Todos os jogadores veem.'], ['some', 'person', 'Alguns jogadores', 'Escolha quem vê, logo abaixo.']].map(([v, ic, t, s]) =>
            `<label class="vis-card ${v}"><input type="radio" name="vis" value="${v}" ${d.visibility === v ? 'checked' : ''}><span class="vis-ic">${icon(ic)}</span><span class="vis-t"><b>${t}</b><small>${s}</small></span></label>`).join('')}
        </div>
        <div class="vis-players">${pl.length ? pl.map(id => `<label class="vis-chip"><input type="checkbox" name="who" value="${id}" ${d.allowed.includes(id) ? 'checked' : ''}><span>${icon('person')} ${esc(profName(id))}</span></label>`).join('') : '<span class="muted small">Nenhum jogador entrou nesta campanha ainda.</span>'}</div>
        <div class="foot"><button type="button" class="ghost" data-act="closeModal">Cancelar</button><button class="primary">Salvar</button></div>
      </form>`);
    return false;
  },
  docDel(el) {
    const d = Cloud.docs.find(x => x.id === el.dataset.id);
    if (!d || !confirm(`Excluir o documento "${d.name}"? Os jogadores deixam de ver e o arquivo é apagado.`)) return false;
    (async () => {
      const { error } = await Cloud.sb.from('documents').delete().eq('id', d.id);
      if (error) return toast('Erro: ' + errPt(error));
      await Cloud.sb.storage.from('docs').remove([d.path]);
      Cloud.docs = Cloud.docs.filter(x => x !== d);
      toast('Documento excluído.'); render();
    })();
    return false;
  }
});
CH.docUpload = el => {
  const files = Array.from(el.files || []); el.value = '';
  const a = curAdv();
  if (files.length && a && isAdmin()) uploadDocs(files, a);
  return false;
};
FORM.docSave = form => {
  const d = Cloud.docs.find(x => x.id === form.dataset.id);
  if (!d) return false;
  const vis = (form.querySelector('[name="vis"]:checked') || {}).value || 'none';
  const who = Array.from(form.querySelectorAll('[name="who"]:checked')).map(x => x.value);
  if (vis === 'some' && !who.length) { toast('Marque pelo menos um jogador (ou escolha outra opção).'); return false; }
  const upd = { name: form.name.value.trim() || d.name, part_id: form.part.value || null, visibility: vis, allowed: vis === 'some' ? who : [] };
  (async () => {
    const { data, error } = await Cloud.sb.from('documents').update(upd).eq('id', d.id).select().single();
    if (error) return toast('Erro: ' + errPt(error));
    Object.assign(d, data);
    closeModal(); render();
    toast(vis === 'none' ? 'Documento oculto.' : vis === 'all' ? 'Liberado para todos da campanha.' : `Liberado para ${who.length} jogador(es).`);
  })();
  return false;
};
if (CLOUD) {
  // ao abrir uma campanha, recarrega a lista de documentos (pega liberações e ocultações recentes)
  const selAdv = ACT.selAdv;
  ACT.selAdv = (el, c, ev) => { const r = selAdv(el, c, ev); loadDocs().then(() => { if (S.ui.view === 'adv') softRender(); }); return r; };
}


// ---------------------------------------------------------------- rolagens da campanha (v2.7)
function rollCamp(ds) {
  if (ds.camp) return ds.camp;
  if (S.ui.view === 'adv') return (curAdv() || {}).id || null;
  const m = cur() && Cloud.meta[cur().id];
  return m ? m.campaign_id : null;
}
async function cloudLogRoll(e, ds = {}) {
  if (!CLOUD || !Cloud.started || !Cloud.rollsOk || !e) return;
  const camp = rollCamp(ds);
  if (!camp || !S.advs.some(a => a.id === camp)) return;
  const row = { id: crypto.randomUUID(), campaign_id: camp, user_id: Cloud.user.id, char_id: ds.cid || (S.ui.view === 'char' ? cur().id : null),
    who: e.who || '', label: e.label || e.expr, expr: e.expr, total: e.total, nat: e.nat == null ? null : e.nat, detail: String(e.detail || '').slice(0, 300),
    secret: isAdmin() ? !S.ui.openRolls : !!S.ui.secretRoll, req: ds.req || null, created_at: new Date().toISOString() };
  Cloud.rolls.unshift(row);
  if (ds.req) { closeModal(); render(); }
  const { error } = await Cloud.sb.from('rolls').insert(row);
  if (error) { Cloud.rolls = Cloud.rolls.filter(r => r !== row); toast('A rolagem não foi registrada na campanha: ' + errPt(error)); if (ds.req) render(); }
}
function onRemoteRoll(p) {
  if (p.eventType === 'DELETE') { const id = p.old && p.old.id; Cloud.rolls = Cloud.rolls.filter(r => r.id !== id); if (S.ui.view === 'adv') softRender(); return; }
  if (p.eventType !== 'INSERT') return;
  const r = p.new;
  if (Cloud.rolls.some(x => x.id === r.id)) return;
  Cloud.rolls.unshift(r);
  if (Cloud.rolls.length > 400) Cloud.rolls.length = 400;
  if (isAdmin() && r.req && r.user_id !== Cloud.user.id) toast(`${r.who} rolou ${r.label.replace(/ \(pedido do mestre\)$/, '')}: ${r.total}`);
  if (S.ui.view === 'adv') softRender();
}
