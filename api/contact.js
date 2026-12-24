// Vercel function: POST /api/contact
import { handleContact } from '../server/contact.js';

// Best effort: Vercel may run several instances, and each keeps its own count.
const WINDOW = 15 * 60 * 1000, LIMIT = 5, hits = new Map();
const limited = (ip) => {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return true;
  hits.set(ip, [...recent, now]);
  return false;
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method_not_allowed' }); }
  // Browsers always send Origin on POST: refuse forms hosted on other sites.
  const { origin } = req.headers;
  if (origin) {
    let from = null;
    try { from = new URL(origin).host; } catch { /* "null" or malformed */ }
    if (from !== (req.headers['x-forwarded-host'] || req.headers.host)) return res.status(403).json({ error: 'forbidden' });
  }
  if (Number(req.headers['content-length']) > 10240) return res.status(413).json({ error: 'payload_too_large' });
  if (limited(req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown')) return res.status(429).json({ error: 'rate_limited' });

  let body;
  try { body = req.body; } catch { return res.status(400).json({ error: 'invalid_json' }); } // Vercel parses JSON lazily
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'invalid_input' });
  const [status, json] = await handleContact(body);
  return res.status(status).json(json);
}
