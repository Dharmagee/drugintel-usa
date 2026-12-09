# DrugIntel USA

Free FDA drug search portal (Phase 1). Search public openFDA drug labels, NDC products, shortages, enforcement recalls, and Drugs@FDA.

**This is not medical advice.** Open `/disclaimer` in the running app.

## Stack

- Next.js 15 App Router, React, TypeScript, Tailwind CSS
- Next.js Route Handlers (no separate .NET API)
- Typesense-ready client and schema (`typesense/schema.json`)
- Groq summaries from FDA label text
- Supabase Postgres + Auth placeholders (email / Google / GitHub)
- GitHub Actions nightly ingest stub: openFDA → transform → Supabase
- Target deploy: Cloudflare Workers (OpenNext) or Vercel Hobby (free)

When paid/optional services are unset, the app still runs:

| Env | Fallback |
| --- | --- |
| `TYPESENSE_*` unset | Live openFDA search, then **labeled sample data** |
| `GROQ_API_KEY` unset | **Labeled sample summary** on the drug page |
| `SUPABASE_*` unset | **Labeled sample data**; anonymous search is unchanged |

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
npm run ingest   # dry-run unless Supabase service role is set
```

Try searches: `Lipitor`, `metformin`, `Ozempic`, `Adderall`, `acetaminophen`.

## Optional environment

See `.env.example`. Configure only what you have:

- **Typesense Cloud** — host + API key. Collection schema is in `typesense/schema.json`.
- **Groq** — `GROQ_API_KEY` (Llama 3.3 by default).
- **Supabase** — project URL + anon key for reads/auth; service role only for ingest.
- **openFDA** — `OPENFDA_API_KEY` is optional and only raises the public rate limit.

Apply `supabase/schema.sql` in the Supabase SQL editor before enabling ingest. Auth providers (Email, Google, GitHub) are dashboard settings; redirect to `{origin}/auth/callback`. Search never requires login.

## Cloudflare

```bash
npm run deploy
```

Uses OpenNext (`@opennextjs/cloudflare`) and Wrangler. First-time deploy needs a Cloudflare account (`npx wrangler login`, or `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`). Empty env vars still work (live openFDA + labeled sample data).

## Vercel

Import `Dharmagee/drugintel-usa` on Vercel. The app builds with empty env vars. Add the same keys as production secrets when you have them. Do not add `SUPABASE_SERVICE_ROLE_KEY` as a public/browser variable.

## Ingest

`.github/workflows/ingest-openfda.yml` runs on a nightly schedule and `workflow_dispatch`. If GitHub secrets for Supabase are missing, the job dry-runs the openFDA fetch + transform and exits 0.

## Data sources

- [openFDA drug labels](https://open.fda.gov/apis/drug/label/)
- [NDC](https://open.fda.gov/apis/drug/ndc/)
- [Drug shortages](https://open.fda.gov/apis/drug/shortages/)
- [Enforcement / recalls](https://open.fda.gov/apis/drug/enforcement/)
- [Drugs@FDA](https://open.fda.gov/apis/drug/drugsfda/)
