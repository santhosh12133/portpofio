import test from 'node:test';
import assert from 'node:assert/strict';
import { contactRequestError } from '../server/contact-security.js';
import { readFileSync } from 'node:fs';

const allowedOrigins = new Set(['https://santhoshkumarn.vercel.app']);
const base = { origin: 'https://santhoshkumarn.vercel.app', secFetchSite: 'same-origin', contentType: 'application/json; charset=UTF-8', allowedOrigins };
test('same-origin JSON request is accepted', () => assert.equal(contactRequestError(base), null));
test('cross-site browser request is rejected', () => assert.equal(contactRequestError({ ...base, secFetchSite: 'cross-site' }).status, 403));
test('untrusted or null Origin is rejected', () => {
  for (const origin of ['https://example.invalid', 'null']) assert.equal(contactRequestError({ ...base, origin }).status, 403);
});
test('non-JSON and missing content types are rejected', () => {
  for (const contentType of ['text/plain', 'application/x-www-form-urlencoded', undefined]) assert.equal(contactRequestError({ ...base, contentType }).status, 415);
});
test('non-browser JSON clients still face the endpoint rate limit', () => assert.equal(contactRequestError({ ...base, origin: undefined, secFetchSite: undefined }), null));
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
test('Vercel applies defensive headers to the portfolio', () => {
  const config = JSON.parse(read('vercel.json'));
  const headers = Object.fromEntries(config.headers.find(r => r.source === '/(.*)').headers.map(h => [h.key, h.value]));
  assert.match(headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.match(headers['Strict-Transport-Security'], /max-age=31536000/);
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.match(headers['Permissions-Policy'], /camera=\(\)/);
  assert.equal(headers['Cross-Origin-Opener-Policy'], 'same-origin');
});
test('original loader, SEO and demo links remain intact without public password fields', () => {
  const html = read('public/index.html');
  assert.match(html, /id="count"/);
  assert.match(html, /rel="canonical" href="https:\/\/santhoshkumarn\.vercel\.app\/"/);
  assert.match(html, /assets\/social-preview\.png/);
  assert.match(html, /"@type":\s*"ProfilePage"/);
  assert.equal((read('public/sitemap.xml').match(/<loc>/g) || []).length, 3);
  const dialogs = [...html.matchAll(/<dialog class="demo-dlg"[\s\S]*?<\/dialog>/g)];
  assert.equal(dialogs.length, 2);
  for (const [dialog] of dialogs) {
    assert.doesNotMatch(dialog, /<dt>Password<\/dt>|data-copy=/i);
    assert.match(dialog, /class="demo-open"/);
  }
  assert.doesNotMatch(read('public/script.js'), /\.innerHTML\s*=/);
});
