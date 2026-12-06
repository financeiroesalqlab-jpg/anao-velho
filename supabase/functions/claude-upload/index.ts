// Porta de envio de arquivos do Claude (sem navegador).
// Recebe multipart (file, campaign_id, name opcional), confere o cabeçalho x-upload-secret
// contra o segredo UPLOAD_SECRET (definido pelo mestre no painel do Supabase), grava o arquivo
// no bucket privado "docs" e cria a linha em public.documents OCULTA (visibility 'none').
// O mestre decide depois, no site, quem vê. Implantar com verify_jwt = false.
import { createClient } from 'npm:@supabase/supabase-js@2';

const TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', pdf: 'application/pdf',
};
const MAX = 50 * 1024 * 1024;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

function sameSecret(a: string, b: string) {   // comparação em tempo constante
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'use POST' });
  const secret = Deno.env.get('UPLOAD_SECRET') ?? '';
  if (secret.length < 24) return json(500, { error: 'UPLOAD_SECRET não configurado no Supabase' });
  if (!sameSecret(req.headers.get('x-upload-secret') ?? '', secret)) return json(401, { error: 'segredo inválido' });

  let form: FormData;
  try { form = await req.formData(); } catch { return json(400, { error: 'envie multipart/form-data' }); }
  const file = form.get('file');
  const campaign = String(form.get('campaign_id') ?? '').trim();
  if (!(file instanceof File)) return json(400, { error: 'campo "file" ausente' });
  if (!campaign) return json(400, { error: 'campo "campaign_id" ausente' });
  if (file.size > MAX) return json(413, { error: 'arquivo acima de 50 MB' });

  const name = (String(form.get('name') ?? '').trim() || file.name || 'arquivo').slice(0, 120);
  const ext = (file.name.split('.').pop() ?? '').toLowerCase();
  const mime = TYPES[ext];
  if (!mime) return json(415, { error: 'tipo não aceito (png, jpg, webp, gif ou pdf)' });

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const { data: camp, error: ce } = await db.from('campaigns').select('id').eq('id', campaign).maybeSingle();
  if (ce) return json(500, { error: ce.message });
  if (!camp) return json(404, { error: 'campanha não encontrada: ' + campaign });

  const safe = file.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(-80);
  const path = `${campaign}/${crypto.randomUUID()}-${safe}`;
  const up = await db.storage.from('docs').upload(path, file, { contentType: mime, upsert: false });
  if (up.error) return json(500, { error: up.error.message });

  const { data: doc, error: de } = await db.from('documents')
    .insert({ campaign_id: campaign, name, path, mime, size: file.size, visibility: 'none' })
    .select('id, name, path, mime, size, visibility').single();
  if (de) {
    await db.storage.from('docs').remove([path]);
    return json(500, { error: de.message });
  }
  return json(200, { ok: true, doc });
});
