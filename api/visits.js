// Vercel serverless function: tiny visitor counter backed by Upstash Redis (free tier, REST API, no dependencies).
//   POST /api/visits  -> counts one visit (the browser sends it once per session) and returns the totals
//   GET  /api/visits  -> returns the totals without counting
// Setup (2 minutes): Vercel > Storage > Upstash Redis (Marketplace) > connect to this project. That adds the
// KV_REST_API_URL / KV_REST_API_TOKEN variables (UPSTASH_REDIS_REST_* also works). Without them the pill simply hides the numbers.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const SITE = 'ambersaint.vercel.app';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget/i;

const pipeline = (cmds) => fetch(URL_ + '/pipeline', {
  method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
  body: JSON.stringify(cmds), signal: AbortSignal.timeout(5000),
}).then((r) => (r.ok ? r.json() : Promise.reject(new Error('upstash ' + r.status))));

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); res.status(405).json({ ok: false }); return; }
  if (!URL_ || !TOKEN) { res.status(200).json({ ok: false, reason: 'not_configured' }); return; }
  const day = new Date().toISOString().slice(0, 10);
  const keyDay = 'visits:day:' + day;
  try {
    let count = false;
    if (req.method === 'POST') {
      const origin = String(req.headers.origin || '');
      const sameSite = !origin || origin.endsWith(SITE) || origin.includes('localhost') || (process.env.VERCEL_URL && origin.includes(process.env.VERCEL_URL));
      count = sameSite && !BOT.test(String(req.headers['user-agent'] || '')) && req.headers['sec-fetch-site'] !== 'cross-site';
    }
    const cmds = count
      ? [['INCR', 'visits:total'], ['INCR', keyDay], ['EXPIRE', keyDay, 60 * 60 * 24 * 40]]
      : [['GET', 'visits:total'], ['GET', keyDay]];
    const out = await pipeline(cmds);
    res.status(200).json({ ok: true, total: Number(out[0].result) || 0, today: Number(out[1].result) || 0 });
  } catch (e) {
    res.status(200).json({ ok: false, reason: 'upstream' });
  }
};
