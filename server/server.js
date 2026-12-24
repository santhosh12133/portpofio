// Portfolio server: serves /public with hardened headers and a validated, rate-limited contact API.
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { handleContact } from './contact.js';
import { loadGithub } from './github.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PORT = Number(process.env.PORT) || 8080;
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
// Behind Nginx / an OCI load balancer, trust the first proxy so rate limiting sees real client IPs.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

/* ---------- Security headers ---------- */
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ['https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
      baseUri: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      ...(process.env.FORCE_HTTPS ? { upgradeInsecureRequests: [] } : {}),
    },
  },
  crossOriginEmbedderPolicy: false, // Google Fonts / CDN assets are cross-origin
  hsts: process.env.FORCE_HTTPS ? { maxAge: 63072000, includeSubDomains: true, preload: true } : false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
  next();
});
app.use(compression());

/* ---------- Health check (for OCI load balancer / uptime monitors) ---------- */
app.get('/healthz', (req, res) => res.json({ ok: true }));

/* ---------- Contact API ---------- */
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'rate_limited' },
});

app.post('/api/contact', contactLimiter, express.json({ limit: '10kb' }), async (req, res) => {
  const [status, json] = await handleContact(req.body);
  res.status(status).json(json);
});

/* ---------- Live GitHub stats (server-side proxy, cached) ---------- */
app.get('/api/github', rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }), async (req, res) => {
  try {
    const data = await loadGithub();
    res.set('Cache-Control', 'public, max-age=600');
    res.json(data);
  } catch (err) {
    console.error('[github]', err.message);
    res.status(502).json({ error: 'github_unavailable' });
  }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

/* ---------- Static site ---------- */
app.get('/index.html', (req, res) => res.redirect(308, '/'));
app.use(express.static(PUBLIC_DIR, {
  etag: true,
  maxAge: isProd ? '7d' : 0,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  },
}));
app.use((req, res) => res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html')));

/* ---------- Errors: never leak stack traces ---------- */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'payload_too_large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid_json' });
  console.error(err);
  res.status(500).json({ error: 'server_error' });
});

app.listen(PORT, () => console.log(`Portfolio running on http://localhost:${PORT}`));
