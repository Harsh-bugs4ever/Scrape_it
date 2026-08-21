# DealLens — Trust Score Methodology & Safety Guidelines

**Methodology Version:** `1.0.0`

---

## 1. Principles & Safety Boundaries

1. **No Absolute Certifications:** The system never certifies that a product or seller is "100% authentic", "guaranteed genuine", or "definitely fake". All outputs represent evidence-based trust estimations.
2. **Transparent & Deterministic Scoring:** The numerical trust score (0–100) is calculated via an explicit deterministic formula. The LLM is strictly used for review classification and natural language synthesis, **never** to invent or fabricate the final score.
3. **Evidence-Driven Signals:** Scoring relies exclusively on two confirmed signals:
   - **Signal A:** Positive vs. Negative review sentiment ratio.
   - **Signal B:** Repetitive / duplicate review patterns indicating artificial or bot-generated feedback.

---

## 2. Deterministic Scoring Algorithm

Given an input array of collected review texts:

### Step 1: Sentiment Extraction (LLM Classification)
- Each review is classified by the LLM into `{ positive, negative, neutral }`.
- Aggregate values:
  $$\text{positiveRatio} = \frac{\text{positiveCount}}{\text{totalReviews}}$$
  $$\text{negativeRatio} = \frac{\text{negativeCount}}{\text{totalReviews}}$$

### Step 2: Repetition & Fake Pattern Analysis (Algorithmic NLP)
- Pure deterministic algorithm with **no LLM involvement**.
- Extracts word bigrams for each review.
- Computes pairwise Jaccard similarity between all review pairs:
  $$J(A, B) = \frac{|A \cap B|}{|A \cup B|}$$
- Counts suspicious pairs where $J(A, B) > 0.70$.
  $$\text{repetitionRate} = \frac{\text{repetitivePairs}}{\text{totalPairsAnalyzed}}$$

### Step 3: Score Computation Formula
$$\text{SentimentScore} = \text{positiveRatio} \times 60 \quad (\text{Max } 60 \text{ pts})$$
$$\text{AuthenticityScore} = (1 - \text{repetitionRate}) \times 40 \quad (\text{Max } 40 \text{ pts})$$
$$\text{TrustScore} = \operatorname{round}(\text{SentimentScore} + \text{AuthenticityScore})$$

### Step 4: Status Classification

| Trust Score | Status Classification | Meaning / Description |
| :--- | :--- | :--- |
| **75 – 100** | `appears_trustworthy` | Predominantly positive reviews with varied and natural language patterns. |
| **50 – 74** | `mixed_trust_signals` | Moderate positive reviews or minor repetitive patterns detected. |
| **25 – 49** | `potentially_suspicious`| Significant negative sentiment or high rate of repetitive review phrasing. |
| **< 25** (or < 3 reviews) | `insufficient_evidence`| Too few reviews or extremely adverse indicators to formulate a score. |
