// Vercel function: GET /api/github (live commit counts on the project cards)
import { loadGithub } from '../server/github.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method_not_allowed' }); }
  try {
    const data = await loadGithub();
    // Vercel's edge keeps this for 30 minutes, so GitHub is rarely asked.
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=1800, stale-while-revalidate=86400');
    return res.status(200).json(data);
  } catch (err) {
    console.error('[github]', err.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'github_unavailable' });
  }
}
