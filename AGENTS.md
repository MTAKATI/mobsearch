# MobSearch Agent Guide

## Project

MobSearch is a Next.js AI SEO SaaS with two implemented products: keyword
research and brand visibility measurement in ChatGPT and Gemini. Trigger.dev
runs reports, MongoDB stores them, and users can reopen them from report history.

Stack:

- Next.js 16 App Router, React 19, TypeScript
- MongoDB and Prisma ORM
- Better Auth email/password auth with its Stripe plugin
- Trigger.dev v4 jobs and realtime React hooks
- Vercel AI SDK via AI Gateway; model `anthropic/claude-sonnet-4.6`
- Bright Data Web Scraper datasets for web and AI-answer collection
- TanStack React Query; React Hook Form and Zod for validated client forms
- shadcn/ui on Base UI, Tailwind CSS v4, Lucide, and Sonner
- Semantic green theme with light and dark modes

## Products

### AI Keyword Research (`/ai-keyword`)

Input is a keyword and country. The API checks usage, creates a `Report`, and
starts the `keyword-research` Trigger.dev task:

1. Start one Bright Data Perplexity collection using `lib/prompt.ts`.
2. Save its snapshot ID immediately so retries cannot duplicate work.
3. Await Bright Data JSON through a durable Trigger.dev callback token.
4. Send the evidence to Claude once using `generateText` and
   `Output.object({ schema })`.
5. Extract URLs from Bright Data `sources` and `citations`, calculate source and
   domain metrics in code, then save the result and terminal status.

Bright Data is the only research source. Claude has no second web-search tool;
it only transforms collected evidence into the report schema.

The report contains the overall SEO opportunity score and gap/action summary;
source, unique-domain, competitor, and prompt-opportunity counts; top cited
domains and source mix; competitors and peers; prompts worth targeting; and
related keyword ideas grouped by **Topic group**. AI summary insights and
content opportunities are paid. Relevant zero-mention peers remain visible.

Keyword metrics are directional research insights. Never present relevance as
search volume, keyword difficulty, traffic, or Google ranking data: no Google
SERP API, Google Trends, or keyword-volume provider is used.

- Display `citations` as **Mentions**.
- Display `share` as **Mention share**: the competitor's percentage of all
  competitor mentions in the evidence.
- A relevant known peer may have zero mentions; show `0%` share and
  `Not mentioned` strength.
- `lib/keyword-score.ts` owns labels: 0-39 Needs work/destructive; 40-64
  Promising/warning; 65-84 Strong/success; 85-100 Excellent/success.

### AI Search Visibility (`/ai-search-visibility`)

Input is website, brand, and topic. Client and server share
`lib/search-visibility-schema.ts`. The `search-visibility` Trigger.dev task:

1. Ask Claude for exactly five neutral customer prompts: recommendation,
   specific use case, alternatives, comparison, and purchase decision. Never
   include the audited brand or domain.
2. Start one Bright Data ChatGPT collection and one Gemini collection; save
   both snapshot IDs immediately to prevent duplicates on retry.
3. Await both webhooks.
4. Use Claude structured output to calculate mentions, citations, competitors,
   prompt visibility, platform scores, and recommendations; save the report.

Only ChatGPT and Gemini are supported; Perplexity is not. Each platform score is
60 points for brand mention rate plus 40 for audited-domain citation rate. The
overall score is the rounded average of the platform scores. UI tones are 0-29
red, 30-59 amber, and 60-100 green. **How to improve your score** is paid-only.

### Saved and Live Reports

Routes: `/reports`, `/reports/[reportId]`

Reports persist per user. Product pages show live progress and immediately
render results; history reuses the same keyword and visibility result components.

- `GET /api/reports` returns the signed-in user's latest reports.
- `GET /api/reports/[reportId]` enforces ownership and returns one report.
- Lists use table skeletons while loading and an error state on failure.
- `lib/reports.ts` reconciles stale processing rows with failed, cancelled,
  crashed, expired, or timed-out Trigger.dev runs.
- `LiveReportProgress` and `LiveVisibilityProgress` subscribe to realtime state
  and reconnect from a saved run ID.

## Routes and Navigation

Use the centered responsive top navbar, not the sidebar provider. Keep the
currently unmounted `components/dashboard-sidebar.tsx`.

- Dashboard: `/ai-keyword`, `/ai-search-visibility`, `/reports`, `/billing`
- Public: `/`, `/auth/sign-in`, `/auth/sign-up`, `/pricing`
- Apps & Integrations is a visual placeholder only.

The dashboard layout checks the Better Auth session and sends unauthenticated
users to sign in. `proxy.ts` redirects authenticated users from `/` and
`/auth/*` to `/ai-keyword`.

## Data, Auth, Billing, and Usage

Prisma models:

- Better Auth: `User`, `Session`, `Account`, `Verification`
- Better Auth Stripe plugin: `Subscription`
- Product: `Report`, holding inputs, job state, Trigger.dev run ID, Bright Data
  snapshot IDs, structured result, errors, and timestamps

Report types are `KEYWORD` and `VISIBILITY`; states are `PENDING`, `COLLECTING`,
`ANALYZING`, `COMPLETED`, and `FAILED`. Select only needed Prisma fields. Every
report query must include the signed-in user's ID to prevent cross-user access.

Better Auth lives in `lib/auth.ts` with the Prisma adapter, Stripe plugin, and
`nextCookies()`; client calls live in `lib/auth-client.ts`. Sign-in and sign-up
use separate client components. Forms use React Hook Form with Zod. Never
restyle shared input primitives for one auth screen.

Plan limits live only in `lib/plans.ts` and are imported by Better Auth and
billing helpers:

- Free: 2 lifetime keyword searches and 2 lifetime visibility scans
- Pro: 100 keyword searches and 25 visibility scans per calendar month
- Plus: 500 keyword searches and 100 visibility scans per calendar month

Derive usage from `Report` rows, never counters on `User`. API routes enforce
limits before report creation; the server is authoritative even when the client
shows remaining usage. The navbar shows both remaining allowances and makes the
badge destructive at one or zero keyword searches. Free users see upgrade UI;
paid users do not. Use `FeatureLock` for paid insights: real content for paid
users, skeleton/upgrade state for free users.

## UI Rules

- Preserve the semantic green theme in `app/globals.css`.
- Use semantic tokens (`primary`, `muted`, `warning`, `destructive`, `border`);
  do not hardcode new product colors.
- Prefer existing shadcn components to custom primitives.
- Use Sonner for action errors such as exhausted free usage, and skeletons for
  loading.
- Center dashboard/navbar content at the existing maximum width.
- Keep headings compact; avoid needless uppercase tracking or oversized titles.
- Search buttons retain the primary-to-brand-accent gradient.
- Status colors must be truthful: failed, low, and zero must not look positive.

### Landing Page Skill

Before designing, building, redesigning, restyling, or substantially revising
`/`, read `.agents/skills/gpt-taste/SKILL.md`. Apply it only to the landing page,
not dashboard, report, billing, auth, or other product screens. This guide's
RankSEO requirements and UI rules take precedence over conflicts.

## Engineering Rules

- Follow existing patterns; keep files focused, names descriptive, helpers
  small, and abstractions necessary.
- Validate every API input with Zod.
- Keep API routes thin: authenticate, validate, enforce usage, create the
  report, and trigger its task.
- Structured AI output uses `generateText` with `Output.object({ schema })`;
  installed-SDK `generateObject` is deprecated.
- Keep one Trigger.dev task per implemented feature.
- Save and reuse Bright Data snapshot IDs across retries.
- Mark reports failed in Trigger.dev `onFailure` and `onCancel`.
- Update Prisma state and Trigger.dev metadata whenever progress changes.
- Use `apply_patch` for manual source edits and preserve unrelated dirty-tree work.

## Environment

Required: `DATABASE_URL`; the environment's Better Auth application secrets and
URLs; `AI_GATEWAY_API_KEY`; `BRIGHT_DATA_API_TOKEN`; `STRIPE_SECRET_KEY`;
`STRIPE_WEBHOOK_SECRET`; `STRIPE_PRO_MONTHLY_PRICE_ID`;
`STRIPE_PRO_YEARLY_PRICE_ID`; `STRIPE_PLUS_MONTHLY_PRICE_ID`;
`STRIPE_PLUS_YEARLY_PRICE_ID`.

Do not move model names or Bright Data dataset IDs into environment variables
unless intentionally making them configurable. They are currently explicit in
the Trigger.dev task files.

## Development Workflow

1. Define or update the Zod result schema.
2. Implement the Trigger.dev task and progress states.
3. Add the authenticated API route with usage enforcement.
4. Connect the client form, realtime progress, and saved-report query.
5. Reuse the result component on product and report-detail pages.
6. Run `npx eslint <changed-files>` and `npx tsc --noEmit`.
7. Inspect collections, waits, retries, and failures in Trigger.dev.

<!-- BEGIN TESTSPRITE AGENT SECTION (testsprite agent install codex) -->
<!-- testsprite-skill: testsprite-verify+testsprite-onboard v0.5.0 sha256:a97e015ea444 -->
# TestSprite Verification Loop

After finishing a feature or fix in a TestSprite-tested repo, use the `testsprite`
CLI to run the relevant TestSprite tests against the change and inspect any failure
artifacts before reporting the work as done. Use whenever code has changed outside
docs/config and is about to be reported complete.

## When to run

Run after a feature or fix lands. Skip only for: docs-only edits, pure
build/config changes, or when the repo has no TestSprite project linked.

The CLI only tests a reachable deployed URL (it rejects localhost). If the
change is only running locally, hand off to the TestSprite MCP when it's
available — it tunnels your local server; otherwise report the change as
unverified-because-undeployed and stop. If the user explicitly named a tool
(the CLI or the MCP), honor that over this reachability heuristic.

## Core loop

### 1. Preflight

```bash
testsprite --version          # CLI installed?
testsprite auth status        # credentials valid?
```

If `--version` fails, tell the user to install the CLI and stop.
If `auth status` fails, tell the user to run `testsprite setup` and stop.

### 2. Find the project

In order: `$TESTSPRITE_PROJECT_ID` → `.testsprite/config.json` → `testsprite project list --output json`.

### 3. Run

```bash
# New frontend test from plan (most common)
testsprite test create --plan-from plan.json --run --wait \
  --target-url https://staging.example.com --timeout 600 --output json

# Existing test
testsprite test run <test-id> --target-url https://staging.example.com \
  --wait --timeout 600 --output json

# New backend test from Python assertion file
testsprite test create --type backend --name "Login rejects empty password" \
  --project <id> --code-file /tmp/test.py --run --wait --timeout 600

# Replay (cheaper than a fresh run — reuses saved test code)
testsprite test rerun <test-id> --wait --output json

# Backend tests sharing state: declare the dependency graph at create time;
# the wave engine orders runs (producers → consumers → teardown last)
testsprite test create --type backend --project <id> --code-file /tmp/login.py \
  --name "login issues an auth token" --produces auth_token
testsprite test create --type backend --project <id> --code-file /tmp/profile.py \
  --name "profile update accepts the token" --needs auth_token
testsprite test create --type backend --project <id> --code-file /tmp/cleanup.py \
  --name "fixture user is deleted" --category teardown

# Wave-ordered batch fresh run (BE tests, all or filtered)
testsprite test run --all --project <id> [--filter <substr>] \
  --wait --max-concurrency 4 --output json
```

**Key behaviors:**

- `--target-url` must be publicly reachable (no localhost / RFC1918) and must
  already have the change deployed (e.g. a CI preview deploy) — the CLI tests a
  deployed URL, it doesn't host your environment. Running earlier verifies the
  previous build.
- Backend `--code-file`: the runner executes the file top-to-bottom (not `pytest`), so **call your `test_*` function(s) at the end of the file** — a defined-but-uncalled test silently passes.
- Backend sandbox has only stdlib + `requests` + `pytest` + `numpy` + `scipy`. Test the API over HTTP with `requests`; do **not** `import` the project's own source modules or other packages (e.g. `torch`) — they aren't installed and the test won't run.
- `--wait` long-polls until terminal. Do not wrap it in a retry loop.
- Exit `0` = passed; `1` = failed/blocked; `7` = timeout (resume with `test wait <run-id>`).
- BE dependency flags (`--produces`/`--needs`/`--category`) are backend-only and
  **create-only** — they can't be read back or edited later (delete + recreate to
  change the graph). Don't hand-sequence `test run` calls to fake ordering; use
  `test run --all` so the engine passes captured variables between waves.
- A BE `test rerun` dispatches the whole producer/teardown closure, side effects
  included; `--skip-dependencies` reruns only the named test. If a producer failed
  in the same closure, the consumer's failure is starvation (missing token/fixture)
  — triage the producer first; it does not implicate your change.
- `create` and `--wait` output include a `dashboardUrl` — if the user wants to
  inspect a test or run themselves, point them there.

### 4. On failure — download the artifact

```bash
testsprite test artifact get <run-id> --out ./.testsprite/runs/<run-id>/
```

Inspect the bundle (failing step, screenshots, root-cause hypothesis) before
deciding whether your change caused the failure.

### 5. One more tool — dry-run for learning

Every command works without credentials under `--dry-run`:

```bash
testsprite test run <test-id> --dry-run --output json
testsprite test create --plan-from plan.json --dry-run --output json
```

## Exit-code quick reference

| Code | Meaning                                           |
| ---- | ------------------------------------------------- |
| 0    | Success (passed)                                  |
| 1    | Failed / blocked / cancelled                      |
| 3    | Auth error                                        |
| 4    | Not found                                         |
| 5    | Validation error                                  |
| 6    | Conflict (already running)                        |
| 7    | Timeout — resume: `testsprite test wait <run-id>` |
| 11   | Rate limited (retriable)                          |
| 12   | Insufficient credits                              |

## Bootstrap (first-time setup)

```bash
npm install -g @testsprite/testsprite-cli
testsprite setup         # configure + verify + install agent skill in one shot
```

Verify your setup anytime: `testsprite auth status`.

**First-time setup:** if this repo has no TestSprite tests yet, seed a *broad* first suite across its main user flows — not just one test — each with a concrete, observable assertion, before reporting setup as done.
<!-- END TESTSPRITE AGENT SECTION -->

<!-- TRIGGER.DEV SKILLS START -->
## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-authoring-tasks`, `trigger-realtime-and-frontend`, `trigger-getting-started`.
<!-- TRIGGER.DEV SKILLS END -->