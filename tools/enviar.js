// Envia arquivos (mapas, handouts, PDFs) para a campanha sem abrir o navegador.
// Uso:  node tools/enviar.js <campaign_id> <arquivo> [nome exibido]
//       node tools/enviar.js <campaign_id> entrega/        (envia tudo da pasta; o que subiu vai para entrega/enviados/)
// O segredo fica em .env.local (fora do git):  UPLOAD_SECRET=...
// Cada arquivo entra OCULTO (visibility 'none'); o mestre libera no site. Imprime o id do documento,
// que serve para ligar o arquivo a um mapa (m.doc) ou a uma parte da aventura.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', pdf: 'application/pdf' };

function env() {
  const f = path.join(root, '.env.local');
  if (!fs.existsSync(f)) return {};
  return Object.fromEntries(fs.readFileSync(f, 'utf8').split(/\r?\n/)
    .map(l => l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map(m => [m[1], m[2].replace(/^["']|["']$/g, '')]));
}
function supaUrl() {
  const m = fs.readFileSync(path.join(root, 'js', 'config.js'), 'utf8').match(/url:\s*'([^']+)'/);
  if (!m) throw new Error('url do Supabase não encontrada em js/config.js');
  return m[1].replace(/\/$/, '');
}

async function send(url, secret, campaign, file, name) {
  const ext = path.extname(file).slice(1).toLowerCase();
  if (!TYPES[ext]) return console.log('pulado (tipo não aceito):', path.basename(file));
  const size = fs.statSync(file).size;
  if (size > 50 * 1024 * 1024) return console.log('pulado (acima de 50 MB):', path.basename(file));
  const fd = new FormData();
  fd.append('campaign_id', campaign);
  fd.append('name', name || path.basename(file, path.extname(file)));
  fd.append('file', new Blob([fs.readFileSync(file)], { type: TYPES[ext] }), path.basename(file));
  const r = await fetch(url + '/functions/v1/claude-upload', { method: 'POST', headers: { 'x-upload-secret': secret }, body: fd });
  const out = await r.json().catch(() => ({ error: 'resposta inválida (' + r.status + ')' }));
  if (!r.ok || !out.ok) { console.error('ERRO', path.basename(file) + ':', out.error || r.status); process.exitCode = 1; return; }
  console.log('ok', JSON.stringify(out.doc));
  return true;
}

(async () => {
  const [campaign, target, name] = process.argv.slice(2);
  if (!campaign || !target) { console.log('Uso: node tools/enviar.js <campaign_id> <arquivo|pasta> [nome]'); process.exit(1); }
  const secret = process.env.UPLOAD_SECRET || env().UPLOAD_SECRET;
  if (!secret) { console.error('Falta UPLOAD_SECRET em .env.local'); process.exit(1); }
  const url = process.env.ANAO_URL || supaUrl();   // ANAO_URL só para teste local
  const t = path.resolve(target);
  const list = fs.statSync(t).isDirectory()
    ? fs.readdirSync(t).filter(f => !/^[._]/.test(f)).map(f => path.join(t, f)).filter(f => fs.statSync(f).isFile())
    : [t];
  const dir = fs.statSync(t).isDirectory();
  for (const f of list) {
    const ok = await send(url, secret, campaign, f, list.length === 1 ? name : '');
    if (ok && dir) {   // da pasta de entrega, o que subiu vai para enviados/ (não sobe de novo)
      const done = path.join(t, 'enviados'); fs.mkdirSync(done, { recursive: true });
      fs.renameSync(f, path.join(done, path.basename(f)));
    }
  }
})().catch(e => { console.error(e.message); process.exit(1); });
