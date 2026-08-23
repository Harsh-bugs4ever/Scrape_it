# ScrapeIT 🔍⚡

> **AI-Powered Product Intelligence Platform**  
> Built for the **Bright Data "Into the Scrape-Verse" / Web-Slinger Track** Hackathon.

ScrapeIT is a modern, microservice-based e-commerce intelligence system designed to solve two core consumer problems:

1. 🏷️ **Product Price Comparison:** Pick a country and ScrapeIT scrapes every retailer reachable in that market — live, through a Bright Data residential route inside the country — normalizes product names with an LLM, filters out accessories, and ranks the real local prices.
2. 🛡️ **Seller & Product Trust Analysis:** Deterministically calculates a 0–100 credibility score using review sentiment classification and fake/duplicate review pattern detection.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Key Features & Workflows](#-key-features--workflows)
- [Deterministic Trust Scoring](#-deterministic-trust-scoring)
- [Bright Data Integration](#-bright-data-integration)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Extending Platforms](#-extending-platforms)
- [Documentation Index](#-documentation-index)

---

## 💡 Overview

| Service | Responsibility | Port | Key Technologies |
| :--- | :--- | :---: | :--- |
| **Frontend Web App** | Modern interactive UI with smooth scrolling | `5173` | React 18, Vite, TypeScript, Lenis, Framer Motion |
| **Agent Orchestrator** | AI intent parsing & workflow coordination | `3001` | Express, Node.js, Groq API |
| **Price Comparison** | Per-country multi-retailer scraping & matching | `3002` | Express, Mongoose, Bright Data Web Unlocker, Zod |
| **Authenticity Service** | Review sentiment & repetition trust scoring | `3003` | Express, Mongoose, Jaccard NLP, Groq |

---

## 🌍 Country Coverage

A search is scoped to **one country**. Which retailers are reachable differs per market, and
prices are **never converted between currencies** — every listing in a result set shares a
currency, so the ranking is a direct comparison.

| Country | Currency | Retailers |
| :--- | :---: | :--- |
| 🇮🇳 India | INR | Amazon |
| 🇺🇸 United States | USD | Amazon · Walmart · Newegg |
| 🇬🇧 United Kingdom | GBP | Amazon |
| 🇩🇪 Germany | EUR | Amazon · MediaMarkt |
| 🇦🇪 UAE | AED | Amazon |

Coverage reflects what can genuinely be scraped today, not an aspirational list. Two limits
shape it:

- **KYC gating.** Flipkart, Croma, Reliance Digital and Tata Cliq sit behind Bright Data's KYC
  policy for residential access. The Flipkart adapter is written and ready — it activates by
  adding one entry to the India row of the `COUNTRIES` registry once verification clears.
- **Client-side rendering.** Web Unlocker returns raw HTML without executing JavaScript, so
  storefronts that render prices in the browser (Argos, Vijay Sales, Snapdeal, JioMart) return
  an empty shell. Those need the Scraping Browser zone instead.

### Adding a retailer

Each retailer is one adapter implementing `buildSearchUrl`, `parseSearchHtml`, `getCountry` and
`getCurrency`. Register it in the adapter map and add it to a country in `COUNTRIES` — no other
code changes.

---

## 🛰️ How Bright Data Is Used

Every page ScrapeIT reads comes through Bright Data. Two products are wired in — one carries the
live traffic, the other is implemented and dormant.

### Web Unlocker — the live path

All scraping runs through a Web Unlocker **zone**. The service posts a target URL with a zone name
and an ISO country code, and gets fully rendered HTML back. Proxy rotation, CAPTCHA solving, TLS
fingerprinting and bot-detection bypass happen upstream, so adapters only handle markup.

```http
POST https://api.brightdata.com/request
Authorization: Bearer $BRIGHT_DATA_API_TOKEN

{ "zone": "mcp_unlocker",
  "url": "https://www.amazon.de/s?k=sony+wh-1000xm5",
  "country": "de",          // residential exit node inside Germany
  "format": "raw" }
```

The `country` field is what makes the product work. Requesting `amazon.de` from an Indian IP
returns Indian pricing and redirects; routed through a German exit node it returns German pricing,
German titles and German stock status. That one field is the difference between one market and five.

### Scraper Studio — implemented, currently dormant

Scraper Studio is Bright Data's managed-collector product: build a scraper in their studio, publish
it, and trigger it by collector ID (`c_…`) or dataset ID (`gd_…`). Its advantage over raw scraping is
**self-healing** — when a site changes its DOM, Bright Data repairs the selectors server-side and
the collector keeps returning valid rows with no code change.

That path is written into `bright-data.provider.ts`: trigger → poll snapshot → download rows →
validate → on a degraded result, re-trigger once so the retry benefits from repaired selectors.
Adapters still expose `getCollectorId()` and `getDatasetId()` for it.

```http
# Scraper Studio collector
POST /dca/trigger?collector={COLLECTOR_ID}&queue_next=1
GET  /dca/dataset?id={SNAPSHOT_ID}

# Pre-built marketplace dataset
POST /datasets/v3/trigger?dataset_id={DATASET_ID}&format=json
GET  /datasets/v3/progress/{SNAPSHOT_ID}
GET  /datasets/v3/snapshot/{SNAPSHOT_ID}?format=json
```

It is dormant because the Datasets/Scrapers product is not enabled on the account this was built
against — those endpoints answer `400 Customer is not active` while Web Unlocker on the *same token*
works. The code prefers a zone whenever one is configured and falls back to the collector path
otherwise, so switching is configuration, not a rewrite.

### Scraper health

Every scrape records an outcome per platform — success, validation errors, consecutive failures —
which the `/activity` screen reads. A retailer returning unparseable markup surfaces there before it
surfaces as a missing price.

### Access limits

Bright Data gates residential access to some sites behind KYC verification, returning a plain-text
refusal rather than an HTTP error; the provider detects that string and surfaces a designed error
state. Separately, Web Unlocker returns raw HTML **without executing JavaScript**, so client-rendered
storefronts come back as empty shells — those need the Scraping Browser zone, which drives a real
browser over CDP.

---

## 🏛️ System Architecture

```
                                 ┌───────────────────────────┐
                                 │    React + Vite Client    │
                                 │   (Lenis / Framer Motion) │
                                 │         Port :5173        │
                                 └─────────────┬─────────────┘
                                               │
                                               │ REST API
                                               ▼
                                 ┌───────────────────────────┐
                                 │     Agent Orchestrator    │
                                 │   (Intent Classification) │
                                 │         Port :3001        │
                                 └──────┬─────────────┬──────┘
                                        │             │
                       ┌────────────────┘             └────────────────┐
                       ▼                                               ▼
        ┌─────────────────────────────┐                 ┌─────────────────────────────┐
        │  Price Comparison Service   │                 │    Authenticity Service     │
        │         Port :3002          │                 │         Port :3003          │
        ├─────────────────────────────┤                 ├─────────────────────────────┤
        │ • Amazon Adapter            │                 │ • Review Sentiment Pipeline │
        │ • Flipkart Adapter          │                 │ • Jaccard NLP Repetition    │
        │ • LLM Product Normalization │                 │ • Cautious Trust Status     │
        │ • Scraper Self-Healing      │                 │ • Evidence Summary          │
        └──────────────┬──────────────┘                 └──────────────┬──────────────┘
                       │                                               │
                       └───────────────────────┬───────────────────────┘
                                               │
                                               ▼
                                 ┌───────────────────────────┐
                                 │      MongoDB Database     │
                                 │   Comparisons & Analyses  │
                                 └───────────────────────────┘
```

---

## 🚀 Key Features & Workflows

### 1. Zero-URL Product Comparison
- **Input:** User simply enters a product query (e.g. `"iPhone 17 Pro 256GB"`).
- **Normalization:** AI extracts canonical brand, model, storage, and color attributes.
- **Scraping:** Bright Data Web Unlocker fetches each retailer in parallel, routed through an exit node in the selected country.
- **Product Matching:** AI matching layer confirms identical physical SKUs across platforms with varying title formats.
- **Price Evaluation:** Compares base product prices directly and highlights the most economical platform.

### 2. Evidence-Based Authenticity Analysis
- **Flow A (Seller Search):** Evaluate a seller by name (e.g. `"Is Seller XYZ trustworthy?"`).
- **Flow B (Product Listing):** Evaluate seller and product trustworthiness from a specific URL.
- **Safety First:** Output uses responsible, cautious language (`Appears trustworthy`, `Mixed trust signals`, `Potentially suspicious`) and **never** makes definitive authenticity certifications.

---

## 📐 Deterministic Trust Scoring

To ensure transparency and prevent hallucinated ratings, **the final 0–100 score is computed with a deterministic mathematical formula**, not generated directly by the LLM.

$$\text{Trust Score} = (\text{Positive Sentiment Ratio} \times 60) + ((1 - \text{Repetition Rate}) \times 40)$$

| Component | Weight | Method |
| :--- | :---: | :--- |
| **Sentiment Analysis** | **60%** | LLM classifies reviews into positive/negative/neutral |
| **Repetition / Fake Pattern** | **40%** | Bigram Jaccard similarity measures duplicate/bot phrasing |

| Score Range | Status Output | Interpretation |
| :---: | :--- | :--- |
| **75 – 100** | `Appears trustworthy` | High positive sentiment with varied, organic review patterns. |
| **50 – 74** | `Mixed trust signals` | Moderate sentiment or mild review repetition detected. |
| **25 – 49** | `Potentially suspicious` | Significant negative reviews or high duplicate phrasing. |
| **< 25** | `Insufficient evidence` | Very low review volume or conflicting indicators. |

---

## 🌐 Bright Data Integration

A single `BrightDataProvider` abstraction fronts every Bright Data surface, so switching products
is configuration rather than a rewrite:

- **Web Unlocker (active):** `POST /request` with a zone and ISO country code returns rendered HTML
  from a residential exit node in that country. This is the path all live scraping takes.
- **Scraper Studio (implemented, dormant):** `/dca/trigger` + `/dca/dataset` for published
  collectors, with Bright Data's self-healing selector recovery.
- **Datasets API (implemented, dormant):** `/datasets/v3/trigger` for pre-built e-commerce scrapers.
- **Health monitoring:** validates extracted fields, records degraded runs, and exposes status at
  `/api/scraper/health`.

The two dormant paths are inactive because the Datasets/Scrapers product is not enabled on the
account — see [How Bright Data Is Used](#-how-bright-data-is-used) for the detail.

---

## 📂 Project Structure

```
scrapeit/
├── apps/
│   └── web/                               # React 18 + Vite + TypeScript Frontend
│       ├── src/
│       │   ├── pages/                     # Landing, Compare, Trust, Activity views
│       │   ├── components/                # Layout, Header, Footer, Cards
│       │   └── services/                  # API client layer
├── services/
│   ├── price-comparison-service/          # Price comparison microservice (:3002)
│   │   ├── src/platform-adapters/         # Amazon, Flipkart connectors
│   │   ├── src/bright-data/               # Scraper provider & health monitor
│   │   └── src/services/                  # Normalization & matching logic
│   ├── authenticity-service/              # Seller credibility microservice (:3003)
│   │   ├── src/review-analysis/           # Sentiment, Repetition & Scoring math
│   │   └── src/services/                  # Authenticity orchestration
│   └── agent-orchestrator-service/        # Agent gateway & workflow router (:3001)
├── packages/
│   ├── shared-types/                      # Shared TypeScript definitions & enums
│   └── shared-utils/                      # Winston logger, error classes, Zod helpers
├── docs/                                  # Full system documentation
│   ├── architecture.md                    # Architecture deep-dive
│   ├── bright-data-integration.md         # Bright Data setup & self-healing guide
│   ├── api-design.md                      # API endpoint contracts & payloads
│   └── trust-score-methodology.md         # Detailed trust score documentation
├── .env.example                           # Sample environment configuration
└── package.json                           # Root monorepo workspace configuration
```

---

## 🛠️ Getting Started

### 1. Prerequisites
- **Node.js** (v18+ or v20+)
- **MongoDB** (Local instance on `localhost:27017` or a MongoDB Atlas URI)
- **Groq API Key** (from [console.groq.com](https://console.groq.com))
- **Bright Data Account & API Token**

### 2. Configure Environment
Copy the sample environment file:
```bash
cp .env.example .env
```

Open `.env` and fill in your keys:
```env
MONGODB_URI=mongodb://localhost:27017/scrapeit
GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
BRIGHT_DATA_API_TOKEN=your_bright_data_api_token

# Platform Collector IDs (From Bright Data Scraper Studio)
BRIGHT_DATA_AMAZON_COLLECTOR_ID=c_your_amazon_collector
BRIGHT_DATA_FLIPKART_COLLECTOR_ID=c_your_flipkart_collector
```

### 3. Install & Build
```bash
npm install
npm run build
```

### 4. Start the Application
To run all microservices and the web frontend concurrently:
```bash
npm run dev
```

Or start specific services individually:
```bash
npm run dev:orchestrator   # Gateway (:3001)
npm run dev:price          # Price Comparison (:3002)
npm run dev:auth           # Authenticity Analysis (:3003)
npm run dev:web            # React Web Frontend (:5173)
```

Visit **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## ☁️ Deployment

Frontend on **Netlify**, the three services on **Render**, database on **MongoDB Atlas**.
Config lives in [`render.yaml`](render.yaml) and [`apps/web/netlify.toml`](apps/web/netlify.toml).

### 1. MongoDB Atlas (do this first)

Render cannot reach a local MongoDB, so the services need a hosted one.

1. Create a free **M0** cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. **Database Access** → add a user, copy the password
3. **Network Access** → allow `0.0.0.0/0` (Render's egress IPs are dynamic on the free plan)
4. Copy the connection string:
   `mongodb+srv://USER:PASS@cluster.xxxxx.mongodb.net/scrapeit`

### 2. Backend → Render

There are two ways to do this, and the difference matters.

#### Option A — Blueprint (recommended)

Render Dashboard → **New → Blueprint** → select this repo. `render.yaml` creates all three
services in one pass with the correct build and start commands already set.

> **`render.yaml` is only read by the Blueprint flow.** If you create a service with
> *New → Web Service*, Render ignores the file completely and applies its defaults — whose start
> command is `npm run start`. The root `package.json` deliberately has no `start` script, because
> one repo root serves three different services, so that deploy fails with:
>
> ```
> npm error Missing script: "start"
> ```
>
> If you see that, you used Option A's file with Option B's flow. Either recreate the service as a
> Blueprint, or set the commands manually as below.

#### Option B — manual Web Service

Create each service with *New → Web Service* pointing at this repo, leave **Root Directory blank**
(the build must run from the repo root), and set:

| Service | Build Command | Start Command |
| :--- | :--- | :--- |
| Orchestrator | `npm install --include=dev && npm run build:orchestrator` | `npm run start:orchestrator` |
| Price comparison | `npm install --include=dev && npm run build:price` | `npm run start:price` |
| Authenticity | `npm install --include=dev && npm run build:auth` | `npm run start:auth` |

Set **Health Check Path** to `/health` on each.

> **Why `--include=dev`.** Render sets `NODE_ENV=production`, which npm treats as an implicit
> `--omit=dev`. Every `@types/*` package lives in `devDependencies`, so without this flag `tsc`
> fails with `TS7016: Could not find a declaration file for module 'express'`. The types are needed
> only to compile — the service still *runs* in production mode.

Then set the secrets marked `sync: false` on **each** service (Environment tab):

| Variable | Which services | Value |
| :--- | :--- | :--- |
| `MONGODB_URI` | price, authenticity | Atlas connection string |
| `BRIGHT_DATA_API_TOKEN` | price, authenticity | brightdata.com/cp/setting |
| `GROQ_API_KEY` | all three | console.groq.com |
| `CORS_ORIGIN` | all three | your Netlify URL (step 3) |
| `PRICE_COMPARISON_URL` | orchestrator | the price service's Render URL |
| `AUTHENTICITY_URL` | orchestrator | the authenticity service's Render URL |

The last two only exist after the first deploy, so set them and redeploy the orchestrator once.

**Why the build runs from the repo root.** The services import `@scrapeit/shared-types` and
`@scrapeit/shared-utils` through npm workspaces, so the root install must run first and the shared
packages must compile before the service does. The `build:*` and `start:*` root scripts encapsulate
that — setting a Root Directory on the Render service breaks it, because the workspace packages
then sit outside the build context.

**Free-plan cold starts.** Render spins free services down after ~15 minutes idle, and the next
request waits ~50 seconds while it wakes. Before a demo, hit each `/health` endpoint once to warm
them, or the first search will look broken.

### 3. Frontend → Netlify

Netlify → **Add new site → Import from Git**, then:

| Setting | Value |
| :--- | :--- |
| Base directory | `apps/web` |
| Build command | `npm install && npm run build` |
| Publish directory | `apps/web/dist` |

Set three environment variables to the Render URLs from step 2:

```
VITE_ORCHESTRATOR_URL   = https://scrapeit-orchestrator.onrender.com
VITE_PRICE_SERVICE_URL  = https://scrapeit-price.onrender.com
VITE_AUTH_SERVICE_URL   = https://scrapeit-authenticity.onrender.com
```

> These are baked in at **build** time, not read at runtime — changing them requires a redeploy,
> not just a restart.

Finally, put the Netlify URL into `CORS_ORIGIN` on all three Render services and redeploy them.

### 4. Verify

```bash
curl https://scrapeit-price.onrender.com/health          # {"status":"ok",...}
curl -X POST https://scrapeit-price.onrender.com/api/comparison/search \
  -H "Content-Type: application/json" \
  -d '{ "query": "Sony WH-1000XM5", "country": "us" }'
```

Then open the site, run a search, and **hard-refresh the results page** — that exercises the
fetch-by-id fallback and the SPA redirect together.

### Things that bite

- **SPA fallback.** `netlify.toml` rewrites `/*` → `/index.html`. Without it, refreshing
  `/compare/:id` returns 404 — there is no such file on disk.
- **PORT.** Render injects `PORT` and health-checks that exact port. The service configs read
  `PORT` first and fall back to the per-service variable for local dev.
- **CORS.** Unset `CORS_ORIGIN` allows every origin. Set it in production, and include the exact
  scheme and host with no trailing slash.
- **Scrape duration.** A multi-retailer search can take 30–60 seconds. Render's free tier has no
  request timeout short enough to break this, but a proxy in front of it might.

---

## 🔌 Extending Platforms

Adding a 4th e-commerce platform (e.g. eBay, Meesho) requires just 3 steps:

1. **Create Adapter:** Implement the `PlatformAdapter` interface in `services/price-comparison-service/src/platform-adapters/<name>/`:
   ```typescript
   export class NewPlatformAdapter implements PlatformAdapter {
     readonly platformName = 'new_platform';
     getCollectorId() { return config.brightData.newCollectorId; }
     getDatasetId() { return ''; }
     buildSearchInput(query: string) { return [{ keyword: query }]; }
     mapToProducts(rawData: unknown[]): Product[] {
       // Map raw scraped fields to normalized Product schema
     }
   }
   ```
2. **Register Adapter:** Add the new adapter to the `adapters` registry map in `comparison.service.ts`.
3. **Set Environment Variable:** Add `BRIGHT_DATA_<NAME>_COLLECTOR_ID` to `.env`.

---

## 📚 Documentation Index

For in-depth technical details, refer to the documentation in [`docs/`](docs/):

- 📖 [**System Architecture (`docs/architecture.md`)**](docs/architecture.md) — Service boundaries, ports, and data flow.
- 📡 [**Bright Data Integration (`docs/bright-data-integration.md`)**](docs/bright-data-integration.md) — Scraper Studio, Datasets, and self-healing lifecycle.
- 🔌 [**API Design & Contracts (`docs/api-design.md`)**](docs/api-design.md) — Complete REST endpoint reference with request/response schemas.
- 📊 [**Trust Score Methodology (`docs/trust-score-methodology.md`)**](docs/trust-score-methodology.md) — Exact mathematical formula, weights, and safety guidelines.