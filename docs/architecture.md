# DealLens — Architecture Documentation

## 1. System Overview

DealLens is an AI-powered e-commerce product intelligence platform featuring two primary services:
1. **Product Price Comparison Service** (Multi-platform scraping, product matching, lowest price recommendation)
2. **Seller/Product Authenticity Analysis Service** (Review sentiment classification, fake/repetitive review pattern detection, deterministic trust scoring)

The system is coordinated via an **Agent Orchestrator Service** acting as an intelligent decision and routing gateway.

---

## 2. Microservice Boundaries

```
                         ┌─────────────────────────┐
                         │   Frontend (React+TS)   │
                         │       Port :5173        │
                         └────────────┬────────────┘
                                      │ HTTP / JSON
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
│ • Multi-platform Adapters   │               │ • Review Sentiment Analysis │
│ • Bright Data Provider      │               │ • Repetition Detection (NLP)│
│ • LLM Product Normalization │               │ • Deterministic Scoring 0-100│
│ • Self-Healing & Health     │               │ • Scraper Data Extraction   │
└──────────────┬──────────────┘               └──────────────┬──────────────┘
               │                                             │
               └──────────────────────┬──────────────────────┘
                                      │
                                      ▼
                         ┌─────────────────────────┐
                         │      MongoDB (MERN)     │
                         │ :27017 / Comparisons &  │
                         │     Trust Analyses      │
                         └─────────────────────────┘
```

---

## 3. Service Responsibilities

### A. Agent Orchestrator (`services/agent-orchestrator-service`)
- **Port:** 3001
- **Role:** AI-driven intent classification & workflow routing
- **Guardrails:**
  - The AI never invents prices, reviews, seller details, or scores.
  - The LLM solely interprets query intent and chooses the appropriate downstream workflow.

### B. Price Comparison Service (`services/price-comparison-service`)
- **Port:** 3002
- **Supported Platforms:** Amazon, Flipkart, Myntra
- **Core Pipeline:**
  1. Product Query Normalization (extracting canonical title, brand, model, storage/color variants).
  2. Multi-platform asynchronous/synchronous scraping via Bright Data.
  3. Product matching layer (verifying candidate listings represent the same physical SKU).
  4. Price comparison (focusing strictly on product base price).
  5. Economical option selection.
- **Database:** Stores historical comparisons in MongoDB `Comparison` collection.

### C. Authenticity Service (`services/authenticity-service`)
- **Port:** 3003
- **Supported Workflows:**
  - Flow A: Direct Seller Trust search (e.g. "Is RetailNet trustworthy?")
  - Flow B: Product URL listing trust check
- **Scoring Pipeline:**
  1. Review Collection (via Bright Data DCA or structured scrapers).
  2. Sentiment Analysis (LLM classifies positive/negative/neutral).
  3. Repetition Detection (deterministic bigram Jaccard similarity analysis).
  4. Deterministic Trust Score (0-100 formula, fully transparent).
  5. Status classification & evidence signals.
- **Database:** Stores trust reports in MongoDB `TrustAnalysis` collection.

---

## 4. Extensibility: Adding a New E-Commerce Platform

To add a 4th platform (e.g., Meesho, Tata CliQ, eBay):
1. **Create Adapter:** Create a new class under `services/price-comparison-service/src/platform-adapters/<platform>/<platform>.adapter.ts` implementing `PlatformAdapter`.
2. **Implement Methods:**
   - `buildSearchInput(query: string)`: Constructs Bright Data search parameters.
   - `mapToProducts(rawData: unknown[])`: Maps platform-specific fields to the normalized `Product` schema.
3. **Register Adapter:** Add the new adapter instance to the `adapters` map in `comparison.service.ts`.
4. **Environment Variables:** Add `BRIGHT_DATA_<PLATFORM>_COLLECTOR_ID` or `DATASET_ID` to `.env`.
