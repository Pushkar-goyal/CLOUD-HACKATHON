# CloudWise

Smart cost and scaling estimates for cloud workloads, using a configurable ABES rate card.

## 1. Project overview

CloudWise compares cloud workload cost, recommends service models and simulates scaling.

## 2. System parameters

The single source of rate card parameters is `src/lib/config.ts`: 70% target utilisation, one minimum instance, a one-hour scale-up delay and 720 billing hours. The rates and capacities in the project follow the ABES prompt. Cost output uses paise rounding. Traffic inputs are hourly requests per second. Instance requirements use `ceil(rps / (capacity × 0.70))`.

## 3. Technical architecture

Next.js App Router renders the responsive interface and serves JSON route handlers. Pure TypeScript modules implement validation, recommendations, cost calculations and scaling. Optional Supabase PostgreSQL persistence is accessed only on the server. See [architecture.svg](docs/architecture.svg).

## 4. Proof of zero cost

The app has no paid API integrations. Its calculations run locally. It is prepared for Vercel Hobby and Supabase Free tiers; those providers can change plan limits and availability. No payment details are requested by this project. Check current provider terms before deployment.

## 5. Scaling to 800 users

The default demo workload is 800 users. SaaS estimates multiply users by the monthly per-user rate. IaaS and PaaS sizing is driven by the peak hourly traffic curve, not the user count. Edit the curve to represent observed demand before using an estimate. No live performance claim is made.

## 6. Setup and API

### Requirements and local development

Install Node.js 20 or later, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Type checks, tests and production build:

```bash
npm run typecheck
npm test
npm run build
```

### Environment variables

Copy `.env.example` to `.env.local`. Set `ROLL_NUMBER` to the team's actual roll number and optionally set `GIT_COMMIT_HASH`. Do not commit secret values. Scenario persistence requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The service role key is server-only; never expose it in browser code. The anon key example is included for compatibility but is not used by current server routes.

### Supabase database

Create a Supabase project on an eligible free plan, open its SQL editor and run `supabase/schema.sql`. Copy the project URL and service role key into local environment or Vercel server environment. The `scenarios` table uses UUID identifiers, JSONB workload and result fields, timestamps, and RLS. Server routes use the privileged key; do not make it public.

### Evaluator test login

The `/login` page uses Supabase Auth email/password sign-in. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then create a dedicated evaluator-only user in Supabase Dashboard → Authentication → Users. Keep its password out of GitHub and source code; provide the credentials only in the hackathon submission form. The app does not contain a built-in account, and login is unavailable until Supabase Auth is configured.

### API

- `GET /api/health` and `GET /health` (both return the same health JSON)
- `POST /api/estimate` with a workload JSON object (see `/api-docs`)
- `GET, POST /api/scenarios`
- `GET, PUT, DELETE /api/scenarios/[id]`
- `GET /api/scenarios/compare?a=<uuid>&b=<uuid>`

Invalid estimates return HTTP 400 with validation details. Scenario endpoints return HTTP 503 when Supabase is not configured. `GET /api/health` uses configured roll number and commit, or explicit local defaults.

### Deploy

Push the source to a GitHub repository you control. Import it into Vercel, add the required environment variables, and deploy using the Hobby plan if eligible. Never enable a paid upgrade without reviewing its terms. Run `npm run build` locally first. Verify the deployed `/api/health` response. No deployment URL is claimed here.

## 7. Important links

- Local app: `http://localhost:3000` after starting development server.
- API reference: `/api-docs` in the running app.
- Architecture: `docs/architecture.svg`.

## 8. Declaration and AI tools used

This repository is a hackathon project implementation. Review estimates and recommendations before operational use. AI assistance was used to generate and refine source code and documentation; the team should review, test and declare tools according to the hackathon rules. No roll number, deployment URL or successful deployment claim is invented.

## Calculation assumptions

IaaS selects a VM size and sizes capacity from peak requests at 70%, then bills that fleet for all 720 hours. Reserved IaaS applies a 40% discount to all billed hours. PaaS cost is calculated from simulated actual provisioned instance-hours at the 70% target. SaaS capacity is assumed unlimited because that is the specified rate card. On-premise monthly compute includes server amortisation over 36 months and operations; storage and transfer are added to all options as required by the comparison formula. The simulator evaluates demand against instances available at the beginning of each hour, then makes the new requirement available in the following hour.

Scenario detail pages include a print dialog action, which can save the report as PDF through the browser. An architecture PDF is also provided at docs/architecture.pdf. Mixed reserved/on-demand planning evaluates every reserved base size and charges incremental on-demand instances by hourly peak requirement.

