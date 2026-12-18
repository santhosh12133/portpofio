# Security policy

## Scope

The portfolio at https://santhoshkumarn.vercel.app/ and this repository are in scope for responsible, non-destructive reporting. The linked CivicFix and Medical Claim AI services have separate infrastructure; do not assume this policy authorizes testing their data or accounts.

## Reporting a vulnerability

Email the address published in [security.txt](https://santhoshkumarn.vercel.app/.well-known/security.txt) with a concise description, affected URL, impact and minimal reproduction. Do not include credentials, medical documents, personal data or other sensitive information. Avoid public disclosure until remediation has been coordinated. Do not attempt denial of service, credential attacks, persistence, or access to other people's data.

## Operational checklist

- Rotate/revoke every previously published demo credential on the actual service, invalidate sessions, and check audit logs. Removing it from HTML does not revoke it or erase Git history.
- Provision separate low-privilege, time-limited demo accounts with synthetic data, quotas and reset procedures; use no shared production admin login. Use only synthetic documents in Medical Claim AI.
- If deploying the Express contact endpoint, configure CONTACT_ALLOWED_ORIGINS with exact trusted HTTPS origins (comma-separated), a TLS-capable SMTP service and correctly scoped proxy trust. Set NODE_ENV=production; set FORCE_HTTPS only behind verified HTTPS. Rate limiting is per process; use an external shared store or edge rate limit for multi-instance deployments.
- Configure the Vercel firewall/rate-limit policy in the correct project, preserving Googlebot and ordinary visitors. Do not enable broad challenges on the portfolio or indexing routes. Cloudflare Turnstile needs site/secret keys plus server-side verification on an actual contact backend before activation.
- Review GitHub secret scanning, push protection, branch protection, and Actions notifications where available. Run scheduled security checks and triage failures; no automated production scans with attack payloads.
- Verify production headers and portfolio interactions after merging. An audit of source is not a penetration test or guarantee of security.
