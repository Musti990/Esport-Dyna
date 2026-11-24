// Transfers: Neuzugang/Abgang als Grafik (Logo + Name) → ✅-Transfers bzw. ❌-Abgänge und zusätzlich 📢-ProClubs-News
const path = require('path');
const fs = require('fs');
const { getStore } = require('@netlify/blobs');

const API = 'https://discord.com/api/v10';
const auth = () => ({ Authorization: `Bot ${process.env.DISCORD_TOKEN}` });
const norm = (n) => String(n || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9äöü]/g, '');
const store = () => getStore({ name: 'transfers', siteID: process.env.NETLIFY_SITE_ID, token: process.env.NETLIFY_BLOBS_TOKEN });
const WORKER_URL = () => `${process.env.URL}/.netlify/functions/transfer-worker`;

function assetDir() {
  const c = [path.resolve(process.cwd(), 'netlify/cup-assets'), path.resolve(__dirname, '../../cup-assets'), path.resolve(__dirname, '../cup-assets'), '/var/task/netlify/cup-assets'];
  return c.find((d) => fs.existsSync(path.join(d, 'fonts/BebasNeue-Regular.ttf'))) || c[0];
}
function brandLogoPath() {
  const c = [path.resolve(process.cwd(), 'netlify/brand/brand-logo.png'), path.resolve(__dirname, '../../brand/brand-logo.png'), path.resolve(__dirname, '../brand/brand-logo.png'), '/var/task/netlify/brand/brand-logo.png'];
  return c.find((f) => fs.existsSync(f)) || c[0];
}

let fontsReady = false;
// Esports-Dynastie-Look: Lila/Silber, Wappen links, „by MustiBasha“ unten rechts
async function transferImage({ kind, name, position, number, club }) {
  const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
  if (!fontsReady) { const A = path.join(assetDir(), 'fonts'); GlobalFonts.registerFromPath(path.join(A, 'BebasNeue-Regular.ttf'), 'Bebas Neue'); GlobalFonts.registerFromPath(path.join(A, 'Montserrat.ttf'), 'Montserrat'); fontsReady = true; }
  const W = 1200, H = 675, c = createCanvas(W, H), x = c.getContext('2d');
  const isIn = kind === 'in';
  const PURPLE = '#a855f7', VIOLET = '#7c3aed', SILVER = '#d7dbe3', acc = isIn ? PURPLE : '#e5484d';
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#07040d'); bg.addColorStop(0.55, '#1a0d2e'); bg.addColorStop(1, '#07040d');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(320, 340, 20, 320, 340, 430); glow.addColorStop(0, isIn ? 'rgba(168,85,247,.55)' : 'rgba(229,72,77,.42)'); glow.addColorStop(1, 'rgba(7,4,13,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  // schräge Streifen Lila/Silber
  x.save(); x.translate(W - 230, -60); x.rotate(0.55);
  [[acc, 0.3], [SILVER, 0.2], [VIOLET, 0.28]].forEach(([col, a], k) => { x.globalAlpha = a; x.fillStyle = col; x.fillRect(k * 46, 0, 46, 1100); });
  x.restore(); x.globalAlpha = 1;
  // Sterne
  for (let i = 0; i < 80; i++) { x.globalAlpha = 0.2 + (i % 5) / 10; x.fillStyle = i % 3 ? '#fff' : '#d8b4fe'; x.beginPath(); x.arc((i * 173) % W, (i * 97) % H, 1 + (i % 3) * 0.8, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  const logo = await loadImage(brandLogoPath());
  const lh = 440, lw = lh * logo.width / logo.height;
  x.shadowColor = acc; x.shadowBlur = 70; x.drawImage(logo, 320 - lw / 2, 340 - lh / 2, lw, lh); x.shadowBlur = 0;
  const X = 640; x.textBaseline = 'top';
  x.font = '700 26px Montserrat'; x.fillStyle = SILVER; x.fillText(isIn ? 'OFFIZIELL · ESPORTS DYNASTIE' : 'ESPORTS DYNASTIE · ABSCHIED', X, 92);
  const tg = x.createLinearGradient(0, 130, 0, 260); tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.55, '#e9d5ff'); tg.addColorStop(1, isIn ? '#a855f7' : '#f19a9c');
  x.font = "150px 'Bebas Neue'"; x.fillStyle = tg; x.shadowColor = acc; x.shadowBlur = 26;
  x.fillText(isIn ? 'NEUZUGANG' : 'ABGANG', X - 4, 125); x.shadowBlur = 0;
  x.fillStyle = acc; x.fillRect(X, 285, 120, 7); x.fillStyle = SILVER; x.fillRect(X + 120, 285, 120, 7); x.fillStyle = VIOLET; x.fillRect(X + 240, 285, 120, 7);
  const N = String(name).toUpperCase();
  let fsz = 104; x.font = `${fsz}px 'Bebas Neue'`; while (x.measureText(N).width > W - X - 40 && fsz > 44) { fsz -= 4; x.font = `${fsz}px 'Bebas Neue'`; }
  x.fillStyle = '#ffffff'; x.fillText(N, X, 315);
  let y = 315 + fsz + 16;
  const chip = (label, val) => { x.font = '700 22px Montserrat'; const lab = label + '  '; const v = String(val); const w = x.measureText(lab + v).width + 36; x.fillStyle = 'rgba(30,14,52,.88)'; x.strokeStyle = acc; x.lineWidth = 2; x.beginPath(); x.roundRect(X, y, w, 48, 12); x.fill(); x.stroke(); x.fillStyle = '#d8b4fe'; x.fillText(label, X + 18, y + 13); x.fillStyle = '#fff'; x.fillText(v, X + 18 + x.measureText(lab).width, y + 13); y += 62; };
  if (position || number) chip(position ? 'POSITION' : 'NUMMER', [position, number ? `#${number}` : ''].filter(Boolean).join('  ·  '));
  if (club) chip(isIn ? 'VON' : 'ZIEL', club);
  x.fillStyle = acc; x.fillRect(0, H - 8, W / 3, 8); x.fillStyle = SILVER; x.fillRect(W / 3, H - 8, W / 3, 8); x.fillStyle = VIOLET; x.fillRect((2 * W) / 3, H - 8, W / 3, 8);
  x.font = '600 20px Montserrat'; x.fillStyle = '#c4b5fd'; x.fillText(isIn ? 'WILLKOMMEN IN DER DYNASTIE!' : 'DANKE FÜR ALLES – ALLES GUTE!', X, H - 60);
  x.textAlign = 'right'; x.font = 'italic 600 16px Montserrat'; x.fillStyle = 'rgba(215,219,227,.75)'; x.fillText('by MustiBasha', W - 24, H - 36);
  return c.toBuffer('image/png');
}

function findChannels(channels) {
  const pick = (envId, keys) => channels.find((c) => c.id === envId) || keys.map((k) => channels.find((c) => [0, 5].includes(c.type) && norm(c.name).includes(k))).find(Boolean) || null;
  return {
    in: pick(process.env.TRANSFER_IN_CHANNEL_ID, ['transfers', 'transfer', 'zugänge', 'zugaenge']),
    out: pick(process.env.TRANSFER_OUT_CHANNEL_ID, ['abgänge', 'abgaenge', 'abgang']),
    news: pick(process.env.NEWS_CHANNEL_ID, ['proclubsnews', 'news', 'ankuendigung', 'ankündigung']),
  };
}

function message(t, fileName) {
  const isIn = t.kind === 'in';
  const who = t.userId ? `<@${t.userId}>` : `**${t.name}**`;
  let title, lines;
  if (isIn) {
    title = '🚨👑 HERE WE GO!';
    const info = [t.club ? `Kommt von **${t.club}**` : '', t.position ? `Position: **${t.position}**` : ''].filter(Boolean).join(' · ');
    lines = [
      `**${t.name}** ➜ **Esports Dynastie** – deal done! ✅`,
      ...(info ? [info] : []),
      `Unterschrift ist trocken, Medizincheck bestanden, ${t.number ? `Trikot mit der **#${t.number}**` : 'Trikot'} liegt bereit. 💜`,
      '',
      `Willkommen in der Dynastie, ${who}! 👑`,
    ];
  } else {
    title = `👋 ES WAR UNS EINE EHRE, ${String(t.name).toUpperCase()}!`;
    lines = [
      t.club ? `Nach starker Zeit in der Dynastie geht es für dich weiter zu **${t.club}**.` : 'Nach starker Zeit in der Dynastie trennen sich unsere Wege.',
      'Alles Gute auf deinem Weg – **einmal Dynastie, immer Dynastie.** 👑💜',
    ];
  }
  if (t.info) lines.push('', `📝 ${t.info}`);
  return {
    content: isIn && t.userId ? `<@${t.userId}>` : '',
    allowed_mentions: { users: isIn && t.userId ? [t.userId] : [] },
    embeds: [{ color: isIn ? 0xa855f7 : 0xe5484d, title: title.slice(0, 256), description: lines.join('\n'), image: { url: `attachment://${fileName}` }, footer: { text: `Esports Dynastie · ${isIn ? 'Neuzugang' : 'Abgang'}` }, timestamp: new Date().toISOString() }],
    attachments: [{ id: 0, filename: fileName }],
  };
}

async function postTransfer(t) {
  const png = await transferImage(t);
  const chRes = await fetch(`${API}/guilds/${t.guildId}/channels`, { headers: auth() });
  const ch = findChannels(chRes.ok ? await chRes.json() : []);
  const targets = [t.kind === 'in' ? ch.in : ch.out, ch.news].filter(Boolean);
  const fileName = `${t.kind === 'in' ? 'neuzugang' : 'abgang'}.png`;
  const done = [];
  for (const target of targets) {
    const form = new FormData();
    const body = message(t, fileName);
    if (target === ch.news) { body.content = ''; body.allowed_mentions = { parse: [] }; } // in den News niemanden pingen
    form.append('payload_json', JSON.stringify(body));
    form.append('files[0]', new Blob([png], { type: 'image/png' }), fileName);
    const res = await fetch(`${API}/channels/${target.id}/messages`, { method: 'POST', headers: auth(), body: form });
    if (res.ok) done.push(target.name); else console.error('transfer post', target.name, res.status, await res.text());
  }
  return { done, missing: { main: !(t.kind === 'in' ? ch.in : ch.out), news: !ch.news } };
}

/** Von interactions.js: Auftrag merken und Worker anstoßen (Rendern dauert länger als 3 s) */
async function requestTransfer(t) {
  const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await store().setJSON(id, { ...t, createdAt: Date.now() });
  try {
    await fetch(WORKER_URL(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-worker-secret': process.env.CRON_SECRET || '' }, body: JSON.stringify({ id }), signal: AbortSignal.timeout(1200) });
  } catch { /* Timeout gewollt */ }
  return id;
}

async function runJob(id) {
  const job = await store().get(id, { type: 'json' });
  if (!job) return null;
  await store().delete(id);
  return postTransfer(job);
}

/** Absicherung (session-check): liegengebliebene Aufträge nachholen */
async function processPendingTransfers() {
  const { blobs } = await store().list({ prefix: 'job-' });
  const out = [];
  for (const b of blobs) out.push(await runJob(b.key).catch((e) => ({ error: e.message })));
  return out;
}

module.exports = { transferImage, postTransfer, requestTransfer, runJob, processPendingTransfers, findChannels };
