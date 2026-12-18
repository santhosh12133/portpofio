// Non-invasive production health/security check. GET requests only.
const base = 'https://santhoshkumarn.vercel.app';
let failed = false;
for (const route of ['/', '/projects/civicfix.html', '/projects/medical-claim-ai.html', '/robots.txt', '/sitemap.xml', '/.well-known/security.txt']) {
  try {
    const response = await fetch(base + route, { signal: AbortSignal.timeout(15000) });
    if (!response.ok || new URL(response.url).protocol !== 'https:') throw new Error('HTTP ' + response.status);
    console.log('OK', route);
    if (route === '/') {
      for (const [name, expected] of Object.entries({
        'content-security-policy': "frame-ancestors 'none'",
        'strict-transport-security': 'max-age=',
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'permissions-policy': 'camera=()',
      })) {
        if (!(response.headers.get(name) || '').toLowerCase().includes(expected.toLowerCase())) {
          console.error('Missing/incorrect header:', name);
          failed = true;
        }
      }
      const html = await response.text();
      if (!html.includes('id="count"') || !html.includes('rel="canonical"')) {
        console.error('Original loader or canonical tag missing');
        failed = true;
      }
    }
  } catch (error) {
    console.error('Check failed:', route, error.message);
    failed = true;
  }
}
if (failed) process.exitCode = 1;
