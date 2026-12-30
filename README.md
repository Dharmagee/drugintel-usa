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

**Production hostname (listing):** [https://www.dharmaraj.net](https://www.dharmaraj.net)

The Cloudflare GitHub App already builds Worker **`drugintelusa`** on this repo (`Workers Builds: drugintelusa`). That check is green on `main`. Do **not** add a `custom_domain` route for `www.dharmaraj.net` in `wrangler.jsonc` until `dharmaraj.net` is an Active zone on that same account — otherwise Workers Builds fails (`zone_not_found`) and listing still sees Squarespace/Wix.

`wrangler.jsonc` includes `"previews": {}` so PR Workers Builds can run `wrangler preview`. After DNS cutover, attach **www** in Workers → Domains (or add a `custom_domain` route) so Cloudflare Universal SSL covers `www.dharmaraj.net`. Listing scanners need that claimed certificate, HTTP→HTTPS, and no Wix interstitial. Temporary `*.workers.dev` previews (Let's Encrypt YE2) are what get flagged unsafe.

Until both secrets exist, the deploy workflow fails with a missing-secrets error instead of publishing a temp preview.

### Attach `www.dharmaraj.net` (DNS cutover)

Today `www.dharmaraj.net` is a Squarespace site that 301s to Wix (`https://mcadharma.wixsite.com/mysite`). Attaching DrugIntel **replaces that personal site on www**. Do this in the Cloudflare and registrar dashboards — do not paste API tokens into chat.

1. Add **`dharmaraj.net`** as a zone on the same Cloudflare account that will own the Worker (Free plan is enough).
2. At the registrar, switch nameservers from Squarespace to the two Cloudflare nameservers shown for that zone. Wait until the zone is **Active**.
3. Remove the Squarespace / Wix records for **`www`** (A/CNAME). Custom domains cannot be created on a hostname that still has a CNAME.
4. Put GitHub Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` on this repo (see table above). The token needs the **Edit Cloudflare Workers** template plus **Zone DNS Edit** and **SSL and Certificates Edit** on `dharmaraj.net`.
5. Merge this workflow to `main` (or run **Actions → Deploy Cloudflare Workers**), then attach **www** under Workers → `drugintelusa` → Domains, or add a `custom_domain` route for `www.dharmaraj.net` in `wrangler.jsonc` and redeploy. That creates DNS and the certificate.
6. In the zone: **SSL/TLS → Overview → Full (strict)** and **Always Use HTTPS**. Confirm `https://www.dharmaraj.net` serves DrugIntel USA (padlock, no Wix redirect).
7. **Apex (optional):** `dharmaraj.net` is a different hostname than `www`. After the zone is on Cloudflare, add a Redirect Rule `dharmaraj.net` → `https://www.dharmaraj.net` (301) and a proxied placeholder A record `dharmaraj.net → 192.0.2.0` so the rule can run. That avoids listing scanners hitting the apex without `www` in the certificate SAN.

Alternative if the zone stays at another DNS host: CNAME `www` to the production `*.workers.dev` hostname. Custom-domain SSL still needs the zone on Cloudflare; CNAME-only at Squarespace will not get Cloudflare Universal SSL.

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
