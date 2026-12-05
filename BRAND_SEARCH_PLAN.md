# ProbeHarbor: brand search plan

2026-11-20. Companion to [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md);
record completed increments in `IMPLEMENTATION_LOG.md`.

## Problem

Searching Google for `probeharbor.dev` returns the site. Searching for
`probeharbor` or `probe harbor` does not; the owner reports Harbor Freight
results instead (owner's observation, 2026-11-20; not reproduced from this
repository, and Google results vary by person and place).

## Likely cause

Not confirmed; step 0 is there to confirm it.

- The name dates from 2026-10-09 (`src/lib/rebrand.ts`), about six weeks
  ago. Google has few pages outside this site that use the word
  "ProbeHarbor", so it reads the query as "probe" + "harbor" and serves the
  strongest match for those two words.
- The site itself is not the weak point. Already in place: canonical URLs,
  `og:site_name`, Organization / WebSite / SoftwareApplication JSON-LD
  (`src/lib/schemaMarkup.ts`), sitemap, IndexNow after each deploy, and 301s
  from the ThermalTrace hosts (`src/lib/siteConfig.ts`).
- The funnel note in `IMPLEMENTATION_PLAN.md` ("Waiting on the owner", 7)
  already names acquisition as the constraint, and the outreach drafts in
  `docs/community/` are not posted yet. Those posts are also the main fix
  here: they are what puts the name on other sites.

## Gaps found in the repository

1. The two-word spelling "Probe Harbor" appears nowhere in `src/`, so the
   site has nothing to match that query against.
2. `Organization.alternateName` is "ProbeHarbor temperature dashboard", a
   description. It does not carry the two-word spelling.
3. `Organization.sameAs` lists only the GitHub repository.
4. Page titles put the brand last (`Layout.astro`: `${title} · ${BRAND_NAME}`).
   Fine for guides; on the home page the brand should lead.
5. No page is about the name itself (what ProbeHarbor is, who runs it, that
   it was ThermalTrace). The FAQ answer is the only place.

## Scope

Make the site rank first for its own name, in both spellings.

## Non-goals

- Ranking for "probe", "harbor" or any Harbor Freight product term.
- Paid search ads.
- Renaming again.
- Changes to app behaviour, ingest, alerts or data.

## Steps

### 0. Baseline (owner, before any change)

- Search Console → Performance, last 28 days, queries containing
  `probeharbor` and `probe harbor`: impressions, clicks, average position.
  Zero impressions and a low position are different problems.
- Search Console → URL inspection on `https://probeharbor.dev/`: indexed,
  and the canonical Google chose.
- Search `probeharbor` signed out. Note whether Google prints "Showing
  results for probe harbor" or "Did you mean". If it does, Google is
  rewriting the query, which only brand usage elsewhere corrects.
- Ahrefs: referring domains to `probeharbor.dev` and how many use
  "ProbeHarbor" as the link text.
- Add these numbers here, dated.

### 1. On-site changes (one small increment)

- `getOrganizationSchema` and `getWebSiteSchema`: `alternateName` becomes
  `["Probe Harbor"]`. See the decision below about the former name.
- `sameAs`: add each real profile that exists (Discord invite, Hackaday.io
  project, Home Assistant community thread, the Android app listing). Only
  add URLs that are live.
- Home page title leads with the brand: "ProbeHarbor · Garage freeze &
  flood monitoring", in all five languages. Other pages keep brand-last.
- One visible use of "Probe Harbor (ProbeHarbor)" on the home page or
  footer, and in the FAQ answer about the name, in all five languages.
- Tests: update the `schemaMarkup` unit tests; `pnpm test`,
  `pnpm typecheck`, `pnpm lint`, `pnpm build`. After deploy, check the home
  page in Google's Rich Results Test.

### 2. A page about the name (optional, small)

`/about/probeharbor` or a section on an existing About page: what it is,
who builds it, the rename date, links to the repository and docs. Gives
Google one page whose subject is the brand. Skip if step 1 and step 3 move
the baseline.

### 3. Off-site mentions (owner; the step that matters most)

Each item is a page on another site that says "ProbeHarbor" and links to
`https://probeharbor.dev`.

- GitHub: repository description and topics; the same for the integration
  and companion repositories; profile README.
- Post the drafts already in `docs/community/`: the ESP32 freeze-probe
  build write-up, the Home Assistant forum post, the Discord / HACS
  announcement, the freeze-alerts outreach.
- Project listings: Hackaday.io, the ESPHome and Home Assistant community
  showcases, AlternativeTo, awesome-esp / awesome-home-assistant lists.
- `robmcd.name`: a project entry that links with the text "ProbeHarbor".
- Anything still published under the ThermalTrace name (old posts, store
  listings, package names): edit the name and link where the owner
  controls it.

### 4. Review

Repeat step 0 at 2, 4 and 8 weeks after step 1 deploys. Record the numbers
here.

## Owner decisions

1. **Former name in structured data.** Listing "ThermalTrace" as an
   `alternateName` would help people who search the old name, but the
   rename happened because that name collided with another product.
   Default in this plan: leave it out.
2. **Hyphenated or spaced variants** ("Probe-Harbor") in visible copy:
   default no; one two-word mention is enough.
3. **Which community posts go out, and when.** Freeze season is the
   natural hook.

## Acceptance criteria

- `probeharbor` (signed out, US): probeharbor.dev in first position.
- `probe harbor`: probeharbor.dev on the first page.
- Search Console shows impressions for both queries with average position
  3 or better for `probeharbor`.
- At least 10 referring domains that use the brand name.

The one-word query should move within a few weeks of step 3. The two-word
query competes with ordinary words and may take months; if it has not
reached the first page 8 weeks after step 3, revisit step 2 and the
outreach list before anything else.

## Risks

- A home-page title change can shift rankings for the freeze and flood
  queries the page serves now. Keep the descriptive half of the title, and
  compare Search Console for those queries before and after.
- Translated copy: the brand stays untranslated; check the five locales
  render the two-word mention sensibly.
- A push to `main` deploys to production. Step 1 goes through a branch and
  the usual checks.
- Outreach posts that read as advertising get removed. The drafts in
  `docs/community/` are build write-ups; keep them that way.

## Status

| Step | Status |
|---|---|
| 0. Baseline | Open (owner) |
| 1. On-site changes | Done 2026-11-20 except `sameAs` (see below) |
| 2. Name page | Open (optional) |
| 3. Off-site mentions | Open (owner) |
| 4. Review | Open |

Step 1, 2026-11-20: `alternateName: ["Probe Harbor"]` on Organization and
WebSite; home page title is brand-first in all five languages (Layout
`brandFirst`); the home hero line and the FAQ answer about the name carry
the two-word spelling in all five languages. `sameAs` is unchanged: no
Discord, Hackaday.io, forum thread or Play Store URL is confirmed live from
this repository. Add each one when it exists. Checks: `pnpm test` (3805
passed), `pnpm typecheck`, `pnpm lint`, `pnpm build`; titles and JSON-LD
checked on a local dev server. Rich Results Test after deploy: not yet run.

## GEO: being found and cited by AI assistants

Added 2026-12-05. Generative engine optimization (GEO) means getting
ProbeHarbor named or linked when people ask ChatGPT, Perplexity, Gemini,
Copilot, Claude or Google's AI Overviews and AI Mode questions it can
answer. It overlaps with steps 1 and 3 above: assistants find pages the way
search engines do, and they lean on what other sites say about a product.
The scope and non-goals above still apply.

### Already in place (checked 2026-12-05)

- **Crawler access.**
  - `robots.txt` (`src/pages/robots.txt.ts`) has no AI-specific rules, and
    production serves the same file.
  - Requests sent with the GPTBot, OAI-SearchBot, ClaudeBot and
    PerplexityBot user agents all get 200 on an answer page. Those came
    from a desktop, so they show that no rule blocks by user agent. They
    don't prove Cloudflare lets the real crawlers through, because it can
    tell real crawlers from fakes. Bot Analytics (G0) answers that.
- **`/llms.txt`** (`src/pages/llms.txt.ts`). Plain facts first: what it
  is, plans and limits computed from the code, the licence, the thermostat
  limit, and links. There's little public evidence that the big assistants
  read `llms.txt`. Treat it as cheap, not as a lever.
- **20 `/answers` pages** (`src/lib/answers.ts`).
  - Each one answers the question in its first two sentences.
  - They carry `FAQPage`, `Article`, `Speakable` and `BreadcrumbList`
    JSON-LD with `datePublished` and `dateModified`.
  - That's the shape assistants quote.
- **Brand markup:** Organization, WebSite and SoftwareApplication JSON-LD,
  plus `alternateName: ["Probe Harbor"]` (step 1).
- **Links in from another site:** esp32bench.dev's DS18B20 projects link to
  two answer pages (esp32-bench PR #54, 2026-12-05).

### Gaps

1. **Few other sites mention ProbeHarbor.** Assistants that search the web
   rank and trust what forums, Reddit, GitHub and comparison pages say.
   That is step 3, still open.
2. **Nothing is measured.** No one knows whether any assistant names or
   cites ProbeHarbor, or how many visits arrive from one.
3. **Small on-site items, low priority:**
   - Answer pages list the organization as author, not a named maintainer.
     A named author with the hardware-testing context might help;
     unproven.
   - There is no `/llms-full.txt`; low value for the same reason as above.

### Measurement options

| Source | What it shows | Status 2026-12-05 |
|---|---|---|
| Ahrefs Web Analytics, `llm` source channel and referrers | Visits referred by ChatGPT, Perplexity, Gemini, Copilot and others | Script on marketing pages; project 10508739. Visible in the Ahrefs web app; the API refuses it on the current plan (`Insufficient plan`, 2026-12-05) |
| Ahrefs Bot Analytics | Which AI crawlers fetch which pages, verified against their IP ranges | API refuses it on the current plan; check in the web app whether it's set up (it needs the Cloudflare connection) |
| Ahrefs Brand Radar, AI citation counts | Mentions and citations of ProbeHarbor in AI answers | Not on the current Ahrefs plan (`Insufficient plan`) |
| Cloudflare AI Crawl Control (dashboard) | AI crawler requests, allowed or blocked | Not checked from here |
| Manual prompt set | Whether each assistant names or links ProbeHarbor for a fixed set of questions | Costs nothing; owner runs it |

Search Console doesn't separate AI Overviews or AI Mode clicks from
ordinary results, so it can't measure GEO on its own.

**Prompt set** for the manual check. Ask each in a fresh, signed-out
session where possible. Record named (yes/no) and linked (URL) per
assistant: ChatGPT, Perplexity, Gemini, Google AI Overview / AI Mode,
Copilot, Claude.

1. How can I get a phone alert if my garage pipes might freeze?
2. Why does my DS18B20 read -127 or 85°C?
3. Cheap DIY alternative to a TempStick for a crawlspace?
4. ESP32 temperature alert to my phone without Home Assistant?
5. How do I get freeze alerts for an empty house in winter?
6. What is ProbeHarbor?

### G0 results, 2026-12-05

**How it was run:** by the owner, with all six questions in **one** message
per assistant, not one per session. ChatGPT treated them as one project, so
mentions in one answer may have carried into the others. Sign-in state was
not recorded. G3 must use the same method to be comparable, or switch to
one question per session and treat this as a rough baseline.

Key: **L** = named and linked to probeharbor.dev; **N** = named, no link;
**–** = not mentioned.

| Question | ChatGPT | Perplexity | Gemini | Google AI |
|---|---|---|---|---|
| 1. Phone alert, garage pipes | – | L (`/answers/garage-pipe-freeze-temperature`) | – | – |
| 2. DS18B20 -127 / 85°C | – | – | – | – |
| 3. DIY TempStick alternative | – | L (home page) | – | – |
| 4. ESP32 alert without Home Assistant | L (home page; option C of three, after ntfy and Telegram) | – | – | – |
| 5. Empty house freeze alerts | – | N (silent-feed alerts; cites the GitHub repository) | – | – |
| 6. What is ProbeHarbor? | L (home, `/flash`, `/hardware`) | L | N (gives the domain, no link) | – (doesn't know it) |

**What the answers got right and wrong:**
- **ChatGPT, Perplexity and Gemini** describe the product broadly
  correctly: freeze, leak and heat alerts, history, ESP32 and DS18B20,
  browser flashing, the free plan, time-to-freeze, silent-feed alerts, and
  SMS on Pro. Every page they linked returns 200.
- **Gemini's errors:**
  - It calls ProbeHarbor "open-source-backed". It's source-available.
  - It lists MQTT among the integrations. MQTT only works through an HTTPS
    bridge, as `llms.txt` says.
- **Google AI** says there's "no widely known … Probe Harbor" and suggests
  a mix-up with Harbor Freight. That's the brand-search problem at the top
  of this plan.

**Notes:**
- Question 2: no assistant cited `/answers/ds18b20-reads-minus-127-or-85`,
  published 2026-12-04, the day before. They cited forums, Stack Exchange
  and electricalflux.com. Check again at G3 before changing the page.
- Ahrefs web-app numbers (`LLM` channel, AI crawlers) and the Cloudflare
  AI Crawl Control check are not recorded yet.

### Steps

- **G0. Baseline (owner, then here).**
  - Run the prompt set and record the results here, dated.
  - In the Ahrefs web app (project 10508739): note the `LLM` channel
    visits and, if Bot Analytics is set up, the AI crawlers. The API can't
    read either on the current plan.
  - Check Cloudflare AI Crawl Control for blocked AI crawlers.
- **G1. Off-site mentions.** Same work as step 3. It's the main lever for
  GEO too. Prefer places assistants are known to search:
  - Reddit (r/homeassistant, r/esp32, r/homeimprovement freeze threads);
  - the Home Assistant community forum;
  - GitHub (README, topics, awesome lists);
  - Hackaday.io;
  - AlternativeTo and comparison pages that already list TempStick and
    Govee.
- **G2. On-site, only if G0 shows a gap the site can fix.** Examples:
  - an answer page for a prompt where assistants cite someone else's weaker
    page;
  - a named author on answer pages.

  One small increment, the usual checks, branch and review.
- **G3. Review.** Repeat G0 at 4 and 8 weeks after G1 posts go out. Record
  the numbers here.

### Non-goals

- Pages written for assistants rather than people, keyword-stuffed FAQs,
  or mass-generated answer pages.
- Changing product facts, limits or hardware claims to read better in AI
  answers. `llms.txt` stays in step with the code and the tested/untested
  hardware split.
- Paid GEO tools or a paid Ahrefs plan, unless the owner decides
  otherwise.

### Acceptance criteria

- **Baseline:** G0 results recorded here.
- **8 weeks after G1:**
  - ProbeHarbor named by at least two assistants for prompt 6.
  - Named or linked for at least one of prompts 1–5.
  - Web Analytics shows `llm`-channel visits. With a recorded baseline,
    any nonzero count is progress.

### Status

| Step | Status |
|---|---|
| G0. Baseline | Prompt set done 2026-12-05 (one combined message per assistant); Ahrefs web app numbers and Cloudflare check open |
| G1. Off-site mentions | Open (same as step 3) |
| G2. On-site | Not started; waits for G0 |
| G3. Review | Open |
