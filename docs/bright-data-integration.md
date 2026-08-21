# Bright Data Integration & Self-Healing Guide

## 1. Overview

Bright Data powers the web intelligence collection for DealLens across Amazon, Flipkart, and Myntra.

The integration uses a modular provider abstraction (`BrightDataProvider`) capable of utilizing both:
- **Web Scraper IDE (Scraper Studio)** via `/dca/trigger` and `/dca/dataset`
- **Datasets API / Pre-built Scrapers** via `/datasets/v3/trigger` and `/datasets/v3/snapshot`

---

## 2. Setting Up Bright Data Credentials

1. Sign up / log in to [Bright Data Control Panel](https://brightdata.com/cp).
2. Go to **Account Settings** → **API Tokens** and generate an API Token.
3. In **Scraper Studio**, create custom collectors for Amazon, Flipkart, and Myntra (or select pre-built Datasets).
4. Update your `.env` file:

```env
BRIGHT_DATA_API_TOKEN=your_bright_data_api_token
BRIGHT_DATA_AMAZON_COLLECTOR_ID=c_your_amazon_collector
BRIGHT_DATA_FLIPKART_COLLECTOR_ID=c_your_flipkart_collector
BRIGHT_DATA_MYNTRA_COLLECTOR_ID=c_your_myntra_collector

# Optional pre-built dataset IDs
BRIGHT_DATA_AMAZON_DATASET_ID=gd_l1viktl72bvl7bjuj0
BRIGHT_DATA_FLIPKART_DATASET_ID=
BRIGHT_DATA_MYNTRA_DATASET_ID=
```

---

## 3. Scraper Health & Self-Healing Architecture

Web scraping faces frequent website layout shifts, anti-bot updates, and missing attributes. DealLens implements a resilient health & recovery lifecycle:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Trigger Scraper Execution (Bright Data API)             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Validate Output Against Strict Zod Schema                │
└──────────────────────────────┬──────────────────────────────┘
                               │
               ┌───────────────┴───────────────┐
         [Valid Schema]                 [Degraded / Invalid]
               │                               │
               ▼                               ▼
┌─────────────────────────────┐ ┌─────────────────────────────┐
│ Complete Success            │ │ 3. Record Failure in Health │
│ (Map to Product Model)      │ │    Trigger Self-Healing     │
└─────────────────────────────┘ └──────────────┬──────────────┘
                                               │
                                               ▼
                                ┌─────────────────────────────┐
                                │ 4. Managed Scraper Retry    │
                                │    (Re-execute collector)   │
                                └──────────────┬──────────────┘
                                               │
                               ┌───────────────┴───────────────┐
                         [Retry OK]                     [Still Degraded]
                               │                               │
                               ▼                               ▼
                 ┌───────────────────────────┐   ┌───────────────────────────┐
                 │ Recovery Success          │   │ Mark Platform "Degraded"  │
                 │ Record Success in Health  │   │ Gracefully continue with  │
                 │                           │   │ remaining platforms       │
                 └───────────────────────────┘   └───────────────────────────┘
```

### Self-Healing Characteristics:
- **Managed Selector Adjustment:** Bright Data's Web Scraper IDE features automated self-healing that adjusts CSS/XPath selectors when e-commerce page structures change.
- **Degradation Detection:** If mandatory fields (`price`, `title`, `url`) are missing from returned items, the system marks the execution as `degraded` instead of throwing unhandled crashes.
- **Fault-Tolerant Multi-Platform Fallback:** If Amazon or Myntra scraper temporarily fails or is degraded, DealLens continues rendering available results from remaining platforms.
