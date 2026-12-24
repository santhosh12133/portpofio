# Santhosh Kumar N — Portfolio

A static site (`public/`) served by a small, hardened Express server (`server/`).

```
public/            the website (index.html, style.css, script.js, assets/, downloads/)
server/server.js   static hosting + security headers + /api/contact + /api/github
deploy/            Nginx config and one-time Oracle Cloud setup script
ecosystem.config.cjs   PM2 process file
```

## Run locally

```bash
npm install
npm start                    # http://localhost:8080
```

## Deploy on Oracle Cloud

1. **Copy the project to the VM** (git clone, or `scp -r santhosh-portfolio opc@<VM_IP>:~/portfolio`).
   `node_modules/` and `.env` are not needed; the setup script creates them.
2. **Run the setup script** from the project folder:
   ```bash
   cd ~/portfolio && bash deploy/setup-oracle.sh
   ```
   It installs Node 20, Nginx and PM2, starts the app on port 8080 and enables restart on reboot.
3. **Point Nginx at it:** edit `deploy/nginx.conf` (set `YOUR_DOMAIN` and the `/downloads/` path), then
   ```bash
   sudo cp deploy/nginx.conf /etc/nginx/conf.d/portfolio.conf && sudo nginx -t && sudo systemctl enable --now nginx
   ```
   No domain yet? `portfolio.<VM-IP-with-dashes>.sslip.io` works, like your other apps.
4. **Open the ports:** in the OCI console, add Ingress rules for TCP 80 and 443 to the VCN security list.
5. **HTTPS:** `sudo certbot --nginx -d YOUR_DOMAIN`, then set `FORCE_HTTPS=1` in `.env` and `pm2 restart portfolio`.

Useful commands: `pm2 status`, `pm2 logs portfolio`, `pm2 restart portfolio`.

## Configuration (`.env`)

| Variable | Purpose |
|---|---|
| `PORT` | Port for Node (8080 by default) |
| `TRUST_PROXY=1` | Required behind Nginx, so rate limiting sees real visitor IPs |
| `FORCE_HTTPS=1` | Turn on once HTTPS works (adds HSTS) |
| `SMTP_*`, `MAIL_FROM`, `MAIL_TO` | Contact-form email. Without them the form opens the visitor's email app instead |
| `GITHUB_TOKEN` | Optional, raises the GitHub limit for the live commit counts |

### On Vercel

`api/contact.js` and `api/github.js` run as Vercel functions and share their logic with the Express server.
In Vercel, open **Settings → Environment Variables**, add `SMTP_USER` (the Gmail address) and `SMTP_PASS`
(a Gmail app password), then redeploy. Messages go to `SMTP_USER` unless `MAIL_TO` is set.

## Updating the site

Edit files in `public/`, then bump the version in `index.html` (`style.css?v=1.0.1`, `script.js?v=1.0.1`) so visitors
get the new files, and run `pm2 restart portfolio`.

## What's inside

- **Frontend:** GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG, ScrambleText) and Lenis from jsDelivr, pinned with Subresource Integrity.
  The page works without them.
- **Security:** Content-Security-Policy, `frame-ancestors 'none'`, Permissions-Policy, strict referrer policy,
  HSTS (with HTTPS), no `X-Powered-By`, `npm audit` clean.
- **Contact API** `POST /api/contact`: Zod validation, 10 KB body limit, 5 requests / 15 min per IP, honeypot.
- **GitHub API** `GET /api/github`: live commit counts, cached 30 min server-side.
- **SEO:** meta + Open Graph tags, JSON-LD (Person, credentials), `robots.txt`.
