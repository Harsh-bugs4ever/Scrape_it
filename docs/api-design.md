# DealLens — API Design & Contracts

## 1. Agent Orchestrator Gateway (Port: 3001)

### `POST /api/agent/query`
Receives natural language user queries, determines intent, and delegates to the appropriate service.

#### Request:
```json
{
  "query": "iPhone 17 Pro 256GB"
}
```

#### Response (Price Comparison Intent):
```json
{
  "queryId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "intent": "price_comparison",
  "status": "completed",
  "result": {
    "comparisonId": "c1f72a44-e221-4f76-8051-50e59a1f28b4",
    "searchQuery": "iPhone 17 Pro 256GB",
    "normalizedProduct": "Apple iPhone 17 Pro 256GB",
    "platformResults": [
      {
        "platform": "amazon",
        "product": {
          "canonicalName": "Apple iPhone 17 Pro (256 GB) - Natural Titanium",
          "price": 99999,
          "currency": "INR",
          "url": "https://amazon.in/dp/...",
          "availability": true
        },
        "status": "found",
        "scrapedAt": "2026-08-21T06:20:00.000Z"
      },
      {
        "platform": "flipkart",
        "product": {
          "canonicalName": "Apple iPhone 17 Pro - 256 GB (Titanium)",
          "price": 98999,
          "currency": "INR",
          "url": "https://flipkart.com/...",
          "availability": true
        },
        "status": "found",
        "scrapedAt": "2026-08-21T06:20:00.000Z"
      },
      {
        "platform": "myntra",
        "product": null,
        "status": "not_found",
        "scrapedAt": "2026-08-21T06:20:00.000Z"
      }
    ],
    "bestOffer": {
      "platform": "flipkart",
      "product": {
        "price": 98999,
        "url": "https://flipkart.com/..."
      },
      "reason": "Lowest product price among 2 supported platforms."
    }
  }
}
```

---

## 2. Price Comparison Service (Port: 3002)

### `POST /api/comparison/search`
Direct multi-platform search without natural language intent parsing.

#### Request:
```json
{
  "query": "iPhone 17 Pro 256GB",
  "platforms": ["amazon", "flipkart", "myntra"]
}
```

### `GET /api/comparison/:id`
Retrieves a previously stored comparison record.

### `GET /api/scraper/health`
Returns live health & degradation metrics for all platform scrapers.

---

## 3. Authenticity Service (Port: 3003)

### `POST /api/authenticity/seller`
Analyzes a seller's credibility based on review sentiment and repetition patterns.

#### Request:
```json
{
  "sellerName": "RetailNet",
  "platform": "flipkart"
}
```

#### Response:
```json
{
  "analysisId": "e2f18392-4f10-449e-b148-8df0c3451e03",
  "seller": {
    "platform": "flipkart",
    "sellerName": "RetailNet"
  },
  "trustScore": 82,
  "status": "appears_trustworthy",
  "positiveSignals": [
    "Majority of analyzed reviews show positive sentiment",
    "Reviews appear varied and non-repetitive",
    "Sufficient review volume for meaningful analysis"
  ],
  "riskSignals": [
    "Some negative reviews identified"
  ],
  "sentimentSummary": {
    "positiveRatio": 0.78,
    "negativeRatio": 0.22,
    "totalReviews": 20
  },
  "repetitionAnalysis": {
    "repetitionRate": 0.05,
    "level": "low"
  },
  "methodologyVersion": "1.0.0",
  "analyzedAt": "2026-08-21T06:20:00.000Z"
}
```

### `POST /api/authenticity/product`
Accepts a product URL to resolve seller and review authenticity.
