# DrugIntel USA

Free FDA drug search portal (Phase 1). Search public openFDA drug labels, NDC products, shortages, enforcement recalls, and Drugs@FDA.

**This is not medical advice.** Open `/disclaimer` in the running app.

## Stack

- Next.js 15 App Router, React, TypeScript, Tailwind CSS
- Next.js Route Handlers (no separate .NET API)
- Typesense-ready client and schema (`typesense/schema.json`)
- Groq free-tier summaries and search query interpretation (local synonyms when unset)
- Supabase Postgres + Auth placeholders (email / Google / GitHub)
- GitHub Actions nightly ingest (free): openFDA → committed JSON snapshot (optional Supabase/Typesense)
- Target deploy: Cloudflare Workers (OpenNext) or Vercel Hobby (free)

When paid/optional services are unset, the app still runs:

| Env | Fallback |
| --- | --- |
| `TYPESENSE_*` unset | Live openFDA search, then **nightly snapshot**, then labeled sample data |
| `GROQ_API_KEY` unset | **Labeled sample summary** on the drug page; search uses **local synonyms** (e.g. “blood pressure” → lisinopril) |
| `SUPABASE_*` unset | Nightly **FDA snapshot**, then labeled sample; anonymous search is unchanged |

No secrets are hardcoded. Copy `.env.example` to `.env.local` and leave values empty for local demo.

## Run locally

Requires Node 20+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
npm run ingest   # writes src/data/fda-snapshot.json; also upserts Supabase if configured
```

Try searches: `Lipitor`, `metformin`, `blood pressure`, `diabetes`, `000876060`.

## Optional environment

See `.env.example`. Configure only what you have:

- **Typesense Cloud** — host + API key. Collection schema is in `typesense/schema.json`.
- **Groq (free tier)** — `GROQ_API_KEY`. Llama 3.3 for label summaries; Llama 3.1 8B Instant for search interpretation. When unset, local synonyms + labeled sample summaries. No OpenAI.
- **Supabase** — project URL + anon key for reads/auth; service role only for ingest.
- **openFDA** — `OPENFDA_API_KEY` is optional and only raises the public rate limit.

Apply `supabase/schema.sql` in the Supabase SQL editor before enabling ingest. Auth providers (Email, Google, GitHub) are dashboard settings; redirect to `{origin}/auth/callback`. Search never requires login.

## Cloudflare

Production is a **claimed** Worker on your Cloudflare account, not `wrangler deploy --temporary`. Temporary `*.workers.dev` previews expire (~60 minutes unclaimed) and often present Let's Encrypt **YE2** / **Root YE** chains that listing scanners flag as unsafe SSL.

### Production deploy (GitHub Actions)

On every push to `main`, and from **Actions → Deploy Cloudflare Workers → Run workflow**, CI runs OpenNext build then `wrangler deploy` (never `--temporary`).

Add these **GitHub Actions secrets** (repo **Settings → Secrets and variables → Actions**). Create them in the GitHub UI. Do not paste token values into chat or commit them.

| Secret | Where to get it |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | [Cloudflare API tokens](https://dash.cloudflare.com/profile/api-tokens) → Create Token → **Edit Cloudflare Workers** template |
| `CLOUDFLARE_ACCOUNT_ID` | [Workers & Pages](https://dash.cloudflare.com) overview → Account ID (sidebar) |

After a successful run the Worker name is `drugintelusa` (matches the Cloudflare GitHub App). Fallback URL:

`https://drugintelusa.<your-workers-subdomain>.workers.dev`

**Production hosts (listing):** [https://dharmaraj.net](https://dharmaraj.net) and [https://www.dharmaraj.net](https://www.dharmaraj.net)

Both hostnames are `custom_domain` routes on wrangler **`env.production`** (not the top-level config). Default / PR deploys skip that env so Workers Builds does not look up the zone. After the zone is Active, `wrangler deploy --env production` (or Workers → `drugintelusa` → Domains) attaches **apex and www** with Cloudflare Universal SSL. HTTP is redirected to HTTPS in middleware. Listing scanners need those claimed certificates and no Wix interstitial.

Until both secrets exist, the deploy workflow fails with a missing-secrets error instead of publishing a temp preview. **Actions → Run workflow** only lists this file after it exists on `main`. Pushes to `cursor/cloudflare-production-deploy-eb5d` also run this deploy so production can be updated before merge.

### Attach `dharmaraj.net` and `www` (remaining dashboard step)

**Nameservers are already Cloudflare** (`derek.ns.cloudflare.com`, `vida.ns.cloudflare.com`). The zone is Active. What is still wrong:

| Host | Public DNS | What visitors see |
| --- | --- | --- |
| `dharmaraj.net` | Cloudflare A (`104.21.89.31`, `172.67.136.145`) | 301 to `https://mcadharma.wixsite.com/mysite` (Wix still the origin). Universal SSL cert exists (SAN `dharmaraj.net` + `*.dharmaraj.net`) but it is the Wix site. |
| `www.dharmaraj.net` | **NXDOMAIN** (no A/AAAA/CNAME) | Cannot resolve on public DNS. A stale IP or SNI to the apex Cloudflare anycast address fails TLS (`SSL_ERROR_SYSCALL` / handshake abort) because www is not a hostname on the zone. |

Attaching DrugIntel **replaces the Wix résumé on apex** and **creates www**. Do this in the Cloudflare dashboard — do not paste API tokens into chat.

1. Confirm zone **`dharmaraj.net`** is on the **same Cloudflare account** as Worker `drugintelusa` (account that already shows that Worker).
2. Delete leftover Wix/Squarespace **`@`** records if they still point at Wix (the 301 is coming from that origin). There is no www record to delete (NXDOMAIN).
3. Workers → **`drugintelusa`** → **Domains / Custom domains** → add **`dharmaraj.net`** and **`www.dharmaraj.net`**. That creates the DNS records and binds Universal SSL to the Worker. Or, after this workflow is on `main` and GitHub Actions secrets exist, **Actions → Deploy Cloudflare Workers → Run workflow** runs `wrangler deploy --env production`.
4. Zone **SSL/TLS → Overview → Full (strict)** and **Always Use HTTPS**.
5. Confirm `https://dharmaraj.net` and `https://www.dharmaraj.net` both serve DrugIntel USA (padlock, no Wix redirect).

Do not leave apex on Wix while only www points at the Worker — listing scanners often hit `dharmaraj.net` first.

### Local deploy

```bash
npm run deploy
```

Uses OpenNext (`@opennextjs/cloudflare`) and Wrangler. First-time local deploy needs `npx wrangler login`, or the same `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` in the environment. Empty app env vars still work (live openFDA + labeled sample data).

## Vercel

Import `Dharmagee/drugintel-usa` on Vercel. The app builds with empty env vars. Add the same keys as production secrets when you have them. Do not add `SUPABASE_SERVICE_ROLE_KEY` as a public/browser variable.

## Ingest (free automatic updates)

The portal keeps a local drug catalog current **without a paid database**:

1. GitHub Actions (free on this public repo) runs every night at 06:00 UTC and on `workflow_dispatch`.
2. The job fetches public openFDA labels, NDC products, shortages, recalls, and Drugs@FDA for a seed list of common medicines.
3. It writes `src/data/fda-snapshot.json` and commits it back to the repo.
4. Search uses Typesense → Supabase → live openFDA → this snapshot → labeled sample. The live site also re-reads the snapshot from GitHub (main) about once an hour, so Cloudflare Workers pick up nightly data without a paid store.

Optional GitHub secrets (`SUPABASE_*`, `TYPESENSE_*`) still upsert those services when you have them. They are not required. `OPENFDA_API_KEY` is optional and only raises the public rate limit.

Run ingest locally:

```bash
npm run ingest
```

## Data sources

- [openFDA drug labels](https://open.fda.gov/apis/drug/label/)
- [NDC](https://open.fda.gov/apis/drug/ndc/)
- [Drug shortages](https://open.fda.gov/apis/drug/shortages/)
- [Enforcement / recalls](https://open.fda.gov/apis/drug/enforcement/)
- [Drugs@FDA](https://open.fda.gov/apis/drug/drugsfda/)
