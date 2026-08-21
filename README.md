# DealLens 🔍⚡

> **AI-Powered Product Intelligence Platform**  
> Built for the **Bright Data "Into the Scrape-Verse" / Web-Slinger Track** Hackathon.

DealLens is a production-ready microservice architecture that combines **Bright Data web scraping**, **autonomous AI agent orchestration**, and **deterministic product intelligence** across two core services:

1. 🏷️ **Product Price Comparison Service:** Search any product name without entering URLs. The system normalizes names, queries Amazon, Flipkart & Myntra via Bright Data, matches identical SKUs, and recommends the lowest product price.
2. 🛡️ **Seller & Product Authenticity Analysis Service:** Evaluates seller credibility and product reviews through deterministic sentiment & repetition detection algorithms.

---

## 🏛️ System Architecture

```
                               ┌─────────────────────────┐
                               │   Frontend (React+TS)   │
                               │   Vite / Lenis / Motion │
                               └────────────┬────────────┘
                                            │ HTTP
                                            ▼
                               ┌─────────────────────────┐
                               │   Agent Orchestrator    │
                               │       Port :3001        │
                               └──────┬───────────┬──────┘
                                      │           │
                     ┌────────────────┘           └────────────────┐
                     ▼                                             ▼
      ┌─────────────────────────────┐               ┌─────────────────────────────┐
      │  Price Comparison Service   │               │    Authenticity Service     │
      │         Port :3002          │               │         Port :3003          │
      ├─────────────────────────────┤               ├─────────────────────────────┤
      │ • Amazon / Flipkart / Myntra│               │ • Review Sentiment Pipeline │
      │ • Bright Data Provider      │               │ • NLP Repetition Detector   │
      │ • Product Normalization     │               │ • 0-100 Deterministic Score │
      │ • Scraper Self-Healing      │               │ • Evidence Generation       │
      └──────────────┬──────────────┘               └──────────────┬──────────────┘
                     │                                             │
                     └──────────────────────┬──────────────────────┘
                                            │
                                            ▼
                               ┌─────────────────────────┐
                               │     MongoDB Database    │
                               │  Comparisons & Analyses │
                               └─────────────────────────┘
```

---

## 🚀 Key Features

### 1. Zero-URL Product Comparison
- Natural language query input (e.g. `"iPhone 17 Pro 256GB"`).
- AI agent normalizes brand, model, storage, and color attributes.
- Multi-platform Bright Data collector execution across **Amazon, Flipkart, and Myntra**.
- Compares base product prices exclusively (excluding delivery/bank offers as per MVP specification).

### 2. Evidence-Based Authenticity Analysis
- **Flow A:** Direct seller search (`"Is Seller XYZ trustworthy?"`).
- **Flow B:** Product listing analysis via URL.
- **Deterministic Trust Score (0-100):**
  - Positive Sentiment Ratio: Up to 60 points.
  - Non-Repetitive Review Patterns (Jaccard NLP): Up to 40 points.
  - Safe, cautious status language (`Appears trustworthy`, `Mixed trust signals`, `Potentially suspicious`).
  - Strict guardrails: LLM never invents trust scores or factual data.

### 3. Bright Data Integration & Scraper Self-Healing
- Abstracted `BrightDataProvider` supporting both Scraper Studio collectors (`/dca/trigger`) and Datasets API (`/datasets/v3/trigger`).
- Schema validation against strict Zod definitions.
- Automatic degradation detection & retry workflow leveraging Bright Data's managed self-healing selectors.
- Live `/activity` scraper health dashboard.

---

## 📦 Monorepo Structure

```
deallens/
├── apps/
│   └── web/                               # React + Vite + TypeScript Frontend
├── services/
│   ├── price-comparison-service/          # Price Comparison Microservice (:3002)
│   ├── authenticity-service/              # Authenticity Analysis Microservice (:3003)
│   └── agent-orchestrator-service/        # AI Agent Gateway (:3001)
├── packages/
│   ├── shared-types/                      # Shared TypeScript Interfaces & Enums
│   └── shared-utils/                      # Logger, Error Handlers, Zod Validation
└── docs/
    ├── architecture.md                    # Detailed microservice architecture
    ├── bright-data-integration.md         # Bright Data setup & self-healing guide
    ├── api-design.md                      # Complete API contracts & examples
    └── trust-score-methodology.md         # 0-100 deterministic scoring math
```

---

## 🛠️ Quick Start

### Prerequisites
- **Node.js**: v18+ or v20+
- **MongoDB**: Local instance running on port 27017 or MongoDB Atlas connection URI
- **OpenAI API Key**
- **Bright Data Account & API Token**

### 1. Clone & Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your keys:
```env
MONGODB_URI=mongodb://localhost:27017/deallens
OPENAI_API_KEY=sk-...
BRIGHT_DATA_API_TOKEN=your_bright_data_token

# Platform Collector IDs (From Bright Data Scraper Studio)
BRIGHT_DATA_AMAZON_COLLECTOR_ID=c_amazon_collector
BRIGHT_DATA_FLIPKART_COLLECTOR_ID=c_flipkart_collector
BRIGHT_DATA_MYNTRA_COLLECTOR_ID=c_myntra_collector
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Microservices & Frontend
Start all 4 services concurrently with one command:
```bash
npm run dev
```

Or start individually:
```bash
# Gateway Orchestrator (:3001)
npm run dev:orchestrator

# Price Comparison Service (:3002)
npm run dev:price

# Authenticity Service (:3003)
npm run dev:auth

# Web Frontend (:5173)
npm run dev:web
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔌 Adding a New Platform in the Future

DealLens is architected so new e-commerce platforms can be added with zero changes to the core comparison engine:

1. Create a platform adapter in `services/price-comparison-service/src/platform-adapters/<platform>/`:
   ```typescript
   export class NewPlatformAdapter implements PlatformAdapter {
     readonly platformName = 'new_platform';
     getCollectorId() { return config.brightData.newPlatformCollectorId; }
     buildSearchInput(query: string) { return [{ keyword: query }]; }
     mapToProducts(rawData: unknown[]): Product[] { /* return normalized products */ }
   }
   ```
2. Register the adapter in `comparison.service.ts`.
3. Add the collector ID to `.env`.

---

## 📄 Documentation Links
- [System Architecture](docs/architecture.md)
- [Bright Data Integration & Self-Healing](docs/bright-data-integration.md)
- [API Design & Contracts](docs/api-design.md)
- [Trust Score Methodology](docs/trust-score-methodology.md)
#   S c r a p e _ i t  
 