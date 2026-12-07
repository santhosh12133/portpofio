const origin = 'https://santhoshkumarn.vercel.app';
const key = 'a93f4c72e81b460db57c029f6e14a8d3';
const keyLocation = origin + '/' + key + '.txt';
const urls = ['/', '/about.html', '/projects/civicfix.html', '/projects/medical-claim-ai.html'].map(path => origin + path);
const proof = await fetch(keyLocation, {signal: AbortSignal.timeout(15000)});
if (!proof.ok || (await proof.text()).trim() !== key) throw new Error('Live IndexNow key not verified; deploy first.');
for (const url of urls) {
  const page = await fetch(url, {signal: AbortSignal.timeout(15000)});
  if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) throw new Error('Page unavailable: ' + url);
  await page.body?.cancel();
}
const response = await fetch('https://api.indexnow.org/indexnow', {method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:new URL(origin).hostname,key,keyLocation,urlList:urls}),signal:AbortSignal.timeout(15000)});
if (![200,202].includes(response.status)) throw new Error('IndexNow rejected submission: ' + response.status);
console.log('IndexNow accepted submission (' + response.status + '); indexing is not guaranteed.');
