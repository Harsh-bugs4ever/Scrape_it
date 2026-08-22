# DealLens 🔍⚡

> **AI-Powered Product Intelligence Platform**  
> Built for the **Bright Data "Into the Scrape-Verse" / Web-Slinger Track** Hackathon.

DealLens is a modern, microservice-based e-commerce intelligence system designed to solve two core consumer problems:

1. 🏷️ **Product Price Comparison:** Automatically searches **Amazon**, **Flipkart**, and **Myntra** with zero manual URL pasting, normalizes product names using AI, and surfaces the best economical price.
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
| **Price Comparison** | Multi-platform scraping & product matching | `3002` | Express, Mongoose, Bright Data API, Zod |
| **Authenticity Service** | Review sentiment & repetition trust scoring | `3003` | Express, Mongoose, Jaccard NLP, Groq |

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
        │ • Myntra Adapter            │                 │ • 0–100 Deterministic Score │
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
- **Scraping:** Bright Data triggers parallel scraping across **Amazon**, **Flipkart**, and **Myntra**.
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

DealLens integrates Bright Data's scraping ecosystem through a unified `BrightDataProvider` abstraction:

- **Scraper Studio (Web Scraper IDE):** Asynchronous custom scraping via `/dca/trigger` and `/dca/dataset`.
- **Datasets API:** Pre-built e-commerce scrapers via `/datasets/v3/trigger`.
- **Self-Healing Capabilities:** Leverages Bright Data's managed selector recovery when target platforms change HTML structures.
- **Health Monitoring:** Validates extracted fields with Zod schemas; records degraded runs and exposes status via `/api/scraper/health`.

---

## 📂 Project Structure

```
deallens/
├── apps/
│   └── web/                               # React 18 + Vite + TypeScript Frontend
│       ├── src/
│       │   ├── pages/                     # Landing, Compare, Trust, Activity views
│       │   ├── components/                # Layout, Header, Footer, Cards
│       │   └── services/                  # API client layer
├── services/
│   ├── price-comparison-service/          # Price comparison microservice (:3002)
│   │   ├── src/platform-adapters/         # Amazon, Flipkart, Myntra connectors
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
MONGODB_URI=mongodb://localhost:27017/deallens
GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
BRIGHT_DATA_API_TOKEN=your_bright_data_api_token

# Platform Collector IDs (From Bright Data Scraper Studio)
BRIGHT_DATA_AMAZON_COLLECTOR_ID=c_your_amazon_collector
BRIGHT_DATA_FLIPKART_COLLECTOR_ID=c_your_flipkart_collector
BRIGHT_DATA_MYNTRA_COLLECTOR_ID=c_your_myntra_collector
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