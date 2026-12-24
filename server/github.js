// Live GitHub stats, shared by the Express server and the Vercel function in /api.
const GH_USER = 'santhosh12133';
const GH_REPOS = ['CivicGuardAI', 'medical-claim-ai'];
const GH_TTL = 30 * 60 * 1000;
let ghCache = { at: 0, data: null, pending: null };

const gh = (url) => fetch(`https://api.github.com${url}`, {
  headers: {
    'User-Agent': 'portfolio-server',
    Accept: 'application/vnd.github+json',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  },
  signal: AbortSignal.timeout(8000),
});

async function repoStats(name) {
  const [infoRes, commitsRes] = await Promise.all([gh(`/repos/${GH_USER}/${name}`), gh(`/repos/${GH_USER}/${name}/commits?per_page=1`)]);
  if (!infoRes.ok) throw new Error(`repo ${name}: ${infoRes.status}`);
  const info = await infoRes.json();
  // Total commits = page number of the "last" link when listing 1 commit per page.
  const last = commitsRes.headers.get('link')?.match(/[?&]page=(\d+)>; rel="last"/);
  return {
    name, language: info.language, stars: info.stargazers_count, forks: info.forks_count,
    pushedAt: info.pushed_at, commits: last ? Number(last[1]) : null, url: info.html_url,
  };
}

export async function loadGithub() {
  if (ghCache.data && Date.now() - ghCache.at < GH_TTL) return ghCache.data;
  if (!ghCache.pending) {
    ghCache.pending = Promise.all(GH_REPOS.map(repoStats))
      .then((repos) => { ghCache = { at: Date.now(), data: { repos, fetchedAt: new Date().toISOString() }, pending: null }; return ghCache.data; })
      .catch((err) => { ghCache.pending = null; if (ghCache.data) return ghCache.data; throw err; }); // serve stale on failure
  }
  return ghCache.pending;
}
