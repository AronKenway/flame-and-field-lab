/*
  Cloudflare Workers static-assets deploy helper (no dependencies, Node >= 20).

  Why: this site is an assets-only Worker. Deploys go through the Cloudflare API in three steps,
  because the account session lives in The Team's Cloudflare connector while the files live on
  this PC. No wrangler login or API token is stored anywhere.

  Workers:
    ff-lab-website          -> https://lab.aronkenway.win          (production)
    ff-lab-website-preview  -> https://lab-preview.aronkenway.win  (preview, X-Robots-Tag: noindex)

  Flow (dist = %LOCALAPPDATA%\ff-lab-site-build\dist after scripts/sync-and-build.ps1):
    1. node cf-assets-deploy.mjs manifest <dist> <runDir>
         prints "path|hash|size" lines and writes <runDir>/manifest.json + byhash.json
    2. Connector (cloudflare execute): POST /accounts/{id}/workers/scripts/{worker}/assets-upload-session
         with { manifest } -> returns { jwt, buckets }. If buckets is empty, jwt is already the completion token.
    3. Save {"mode":"all","jwt":"<upload jwt>"} (or {"jwt","buckets"}) to <runDir>/session.json, then
         set CF_ACCOUNT=<account id> and run: node cf-assets-deploy.mjs upload <dist> <runDir> <runDir>/session.json
         -> prints COMPLETION_JWT=... (valid 1 hour)
    4. Connector: PUT /accounts/{id}/workers/scripts/{worker} with multipart "metadata":
         { compatibility_date, assets: { jwt: <completion>, config: { not_found_handling: "404-page"
           [, _headers: "/*\n  X-Robots-Tag: noindex, nofollow\n" for preview only] } }, observability: { enabled: true } }
    5. node cf-assets-deploy.mjs verify - <runDir> https://<host>   (checks every path + x-robots-tag)

  Promoting a reviewed preview to production reuses the same dist: the upload session for the
  production Worker usually returns empty buckets, so step 3 is skipped.
*/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [, , cmd, distDir, outDir, extra] = process.argv;
const CT = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
};
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

if (cmd === 'manifest') {
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = {};
  const byHash = {};
  for (const f of walk(distDir).sort()) {
    const rel = '/' + path.relative(distDir, f).split(path.sep).join('/');
    if (/^\/_(headers|redirects)$/.test(rel)) continue; // these go into metadata.assets.config instead
    const buf = fs.readFileSync(f);
    const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 32);
    manifest[rel] = { hash, size: buf.length };
    byHash[hash] = { rel, file: f, ct: CT[path.extname(f).toLowerCase()] || 'application/octet-stream' };
  }
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest));
  fs.writeFileSync(path.join(outDir, 'byhash.json'), JSON.stringify(byHash));
  console.log(Object.entries(manifest).map(([k, v]) => `${k}|${v.hash}|${v.size}`).join('\n'));
} else if (cmd === 'upload') {
  const session = JSON.parse(fs.readFileSync(extra, 'utf8'));
  const byHash = JSON.parse(fs.readFileSync(path.join(outDir, 'byhash.json'), 'utf8'));
  const acct = process.env.CF_ACCOUNT;
  if (!acct) throw new Error('set CF_ACCOUNT to the Cloudflare account id');
  if (session.mode === 'all') {
    const hs = Object.keys(byHash);
    session.buckets = [];
    for (let i = 0; i < hs.length; i += 30) session.buckets.push(hs.slice(i, i + 30));
  }
  let completion = session.buckets.length ? null : session.jwt;
  let n = 0;
  for (const bucket of session.buckets) {
    const form = new FormData();
    for (const h of bucket) {
      const e = byHash[h];
      if (!e) throw new Error('unknown hash ' + h);
      form.append(h, new File([fs.readFileSync(e.file).toString('base64')], h, { type: e.ct }));
      n++;
    }
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acct}/workers/assets/upload?base64=true`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.jwt}` },
      body: form,
    });
    const body = await res.json();
    if (!res.ok || !body.success) throw new Error('upload failed HTTP ' + res.status + ' ' + JSON.stringify(body.errors));
    if (body.result && body.result.jwt) completion = body.result.jwt;
  }
  fs.writeFileSync(path.join(outDir, 'completion.txt'), completion || '');
  console.log(`uploaded ${n} files in ${session.buckets.length} bucket(s)`);
  console.log('COMPLETION_JWT=' + completion);
} else if (cmd === 'verify') {
  const base = extra;
  const manifest = JSON.parse(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8'));
  const bad = [];
  for (const [rel, v] of Object.entries(manifest)) {
    const res = await fetch(base + rel.replace(/\/index\.html$/, '/'), { redirect: 'follow' });
    const buf = Buffer.from(await res.arrayBuffer());
    if (res.status !== 200 || (!rel.endsWith('.html') && buf.length !== v.size)) {
      bad.push(`${res.status} ${rel} got=${buf.length} want=${v.size}`);
    }
  }
  const home = await fetch(base + '/');
  console.log(`checked ${Object.keys(manifest).length} paths, problems: ${bad.length}`);
  if (bad.length) console.log(bad.slice(0, 15).join('\n'));
  console.log('x-robots-tag on / : ' + home.headers.get('x-robots-tag'));
} else {
  console.log('usage: node cf-assets-deploy.mjs manifest|upload|verify <dist> <runDir> [session.json|baseUrl]');
}
