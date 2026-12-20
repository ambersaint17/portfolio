// Vercel serverless function: cached GitHub data for the profile, repo and contribution graph.
// GitHub allows 60 anonymous requests/hour per IP, so this asks once and lets Vercel's CDN cache the answer for 30 minutes.
// Optional: add GITHUB_TOKEN (no scopes needed) in Vercel to raise the limit to 5,000/hour.
// Usage: GET /api/github
const USER = 'ambersaint17';
const TOWER = 'ambersaint17/-OPEN-Tower';

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.setHeader('Allow', 'GET, HEAD'); res.status(405).json({ error: 'method' }); return; }
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'ambersaint-portfolio' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const signal = AbortSignal.timeout(8000);
  const get = (url, h) => fetch(url, { headers: h || headers, signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

  const [user, repos, tower, languages, contrib] = await Promise.all([
    get(`https://api.github.com/users/${USER}`),
    get(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`),
    get(`https://api.github.com/repos/${TOWER}`),
    get(`https://api.github.com/repos/${TOWER}/languages`),
    get(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { Accept: 'application/json' }),
  ]);
  if (!user && !tower && !contrib) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ error: 'upstream unavailable' }); return; }

  const top = (Array.isArray(repos) ? repos : [])
    .filter((r) => !r.fork && !r.archived)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 4)
    .map((r) => ({ name: r.name, description: r.description, stars: r.stargazers_count, forks: r.forks_count, language: r.language, url: r.html_url }));

  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=604800');
  res.status(200).json({
    user: user ? { followers: user.followers, repos: user.public_repos, avatar: user.avatar_url, created: user.created_at } : null,
    tower: tower ? { stars: tower.stargazers_count, forks: tower.forks_count, pushed: tower.pushed_at } : null,
    languages: languages || {},
    repos: top,
    contributions: contrib && contrib.contributions
      ? { total: (contrib.total && (contrib.total.lastYear || Object.values(contrib.total).pop())) || 0, days: contrib.contributions.map((d) => [d.date, d.count, d.level]) }
      : null,
  });
};
