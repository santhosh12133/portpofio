// Portfolio server: serves /public with hardened headers and a validated, rate-limited contact API.
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { contactRequestError } from './contact-security.js';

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
  hsts: process.env.FORCE_HTTPS ? { maxAge: 31536000, includeSubDomains: false, preload: false } : false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  next();
});
app.use(compression());

/* ---------- Health check (for OCI load balancer / uptime monitors) ---------- */
app.get('/healthz', (req, res) => res.json({ ok: true }));

/* ---------- Contact API ---------- */
const contactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(120),
  message: z.string().trim().min(10).max(2000),
  topic: z.enum(['role', 'project', 'collaboration', 'other']).optional(),
  company: z.string().max(0).optional().or(z.literal('')), // honeypot must stay empty
}).strict();

const allowedContactOrigins = new Set([
  'https://santhoshkumarn.vercel.app',
  ...(isProd ? [] : [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`]),
  ...(process.env.CONTACT_ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
]);

function validateContactRequest(req, res, next) {
  res.setHeader('Cache-Control', 'no-store');
  const error = contactRequestError({
    origin: req.get('origin'),
    secFetchSite: req.get('sec-fetch-site'),
    contentType: req.get('content-type'),
    allowedOrigins: allowedContactOrigins,
  });
  if (error) return res.status(error.status).json({ error: error.error });
  next();
}

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'rate_limited' },
});

const mailer = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      requireTLS: Number(process.env.SMTP_PORT || 587) !== 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

app.post('/api/contact', contactLimiter, validateContactRequest, express.json({ limit: '10kb' }), async (req, res) => {
  const parsed = contactSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    // A filled honeypot is a bot: pretend success so it learns nothing.
    if (req.body && typeof req.body.company === 'string' && req.body.company.length > 0) return res.status(202).json({ ok: true });
    return res.status(400).json({ error: 'invalid_input' });
  }
  const { name, email, message, topic = 'other' } = parsed.data;
  if (!mailer || !process.env.MAIL_TO) return res.status(503).json({ error: 'mail_unavailable' });

  try {
    await mailer.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: process.env.MAIL_TO,
      replyTo: { name, address: email },
      subject: `[${topic}] Portfolio enquiry from ${name.replace(/[\r\n]+/g, ' ')}`,
      text: `${message}\n\n— ${name} <${email}>`,
      html: `<p>${escapeHtml(message).replace(/\n/g, '<br>')}</p><p>— ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>`,
    });
    return res.json({ ok: true });
  } catch (err) {
    console.error('[contact] send failed');
    return res.status(502).json({ error: 'send_failed' });
  }
});
/* ---------- Live GitHub stats (server-side proxy, cached) ---------- */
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

async function loadGithub() {
  if (ghCache.data && Date.now() - ghCache.at < GH_TTL) return ghCache.data;
  if (!ghCache.pending) {
    ghCache.pending = Promise.all(GH_REPOS.map(repoStats))
      .then((repos) => { ghCache = { at: Date.now(), data: { repos, fetchedAt: new Date().toISOString() }, pending: null }; return ghCache.data; })
      .catch((err) => { ghCache.pending = null; if (ghCache.data) return ghCache.data; throw err; }); // serve stale on failure
  }
  return ghCache.pending;
}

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
  console.error('[server] request failed');
  res.status(500).json({ error: 'server_error' });
});

app.listen(PORT, () => console.log(`Portfolio running on http://localhost:${PORT}`));
