# Content Wolfy

**AI-Powered Content Intelligence System for BookingWolf**

🔗 **Live Demo:** [contentwolfy.vercel.app](https://contentwolfy.vercel.app)

*Built for Tutor10X One-Day Internship Hackathon | BookingWolf Inc. | January 20, 2026 | Built in 3 hours*

---

## The Challenge

Build an AI system that:
1. Analyzes 20-50 high-performing Instagram travel posts
2. Extracts WHY they worked (hooks, structure, emotion, format)
3. Generates original, brand-safe derivative content for BookingWolf

---

## Why This Isn't n8n or Zapier

> **"Automation moves data. Intelligence decides."**

| n8n / Zapier | Content Wolfy |
|--------------|---------------|
| Triggers on schedule | **Judges** if content is worth creating |
| Moves data between apps | **Extracts patterns** from successful content |
| Follows fixed rules | **Scores** opportunities using a 100-point rubric |
| No content understanding | **Generates** original briefs from templates |
| No safety validation | **Enforces** 18 refusal policies automatically |
| No human escalation | **Escalates** edge cases for review |

**This system provides the AI judgment layer that automation tools cannot.** It could be triggered by n8n/Zapier, but the intelligence lives here.

---

## What We Built

### The Pipeline

```
48 Source Posts → Analyzer → Pattern Extractor → Scorer → Generator → Safety Gate → Human Review
                      ↓              ↓               ↓           ↓             ↓
                 Analysis      Templates       100-pt Score   Briefs    Pass/Fail/Escalate
```

### 5 Specialized AI Agents

| Agent | Role | Model | Why This Model |
|-------|------|-------|----------------|
| **Analyzer** | Extracts hooks, emotions, structure | `gemini-3-flash-preview` | Frontier intelligence for analysis |
| **Pattern** | Synthesizes templates with [VARIABLES] | `gpt-oss:20b-cloud` | OpenAI open-weight reasoning |
| **Scorer** | Evaluates using 100-point rubric | `gemini-3-flash-preview` | Consistent scoring logic |
| **Generator** | Creates original BookingWolf briefs | `gpt-oss:20b-cloud` | Agentic content generation |
| **Safety Gate** | Validates originality & compliance | `gemini-3-flash-preview` | Strict rule enforcement |

---

## Gold Standard Deliverables

### ✅ 1. 48 Analyzed Travel Posts
**Location:** `data/sample-posts/posts.json`

Covers 12+ niches: luxury, budget, solo, couples, family, digital nomad, adventure, cruise, and more.

### ✅ 2. Pattern Abstraction (Not Just Analysis)
We don't just analyze posts—we **extract reusable templates**:

```
Formula: "[PLATFORM] wanted $[HIGH_PRICE]. We paid $[LOW_PRICE]. [PROOF_STATEMENT]."
Variables: [PLATFORM, HIGH_PRICE, LOW_PRICE, PROOF_STATEMENT]
Example: "Viator wanted $189. We paid $112. Same guide named Carlos."
```

### ✅ 3. 100-Point Scoring Rubric
**Location:** `data/policies/scoring-rubric.md`

| Dimension | Points | What It Measures |
|-----------|--------|------------------|
| Brand Alignment | 25 | Fit with travel savings messaging |
| Originality Potential | 25 | Can we add unique value? |
| Audience Relevance | 20 | Match with target travelers |
| Production Feasibility | 15 | Can we actually create this? |
| Engagement Potential | 15 | Will it drive saves/shares? |

**Decision Thresholds:**
- 80-100: Strong recreate
- 65-79: Recreate with modifications
- 50-64: Consider (if gaps exist)
- <50: Do not recreate

### ✅ 4. 3-5 Original BookingWolf Briefs
Generated automatically by the pipeline with:
- Unique hooks (80%+ transformation from source)
- Specific savings numbers ($847, 35%, etc.)
- Visual concepts and caption outlines
- Originality statements

### ✅ 5. Human-in-the-Loop Controls
- **Approved:** Ready for production
- **Escalated:** Needs human review (edge cases)
- **Rejected:** Failed safety gate

The UI provides approve/reject buttons for escalated content.

### ✅ 6. Explicit Refusal Policies (18 Rules)
**Location:** `data/policies/refusals.md`

| Category | Example Rule |
|----------|--------------|
| Originality | Never copy captions verbatim (80%+ transformation required) |
| Brand Safety | Never make price guarantees ("we guarantee...") |
| Compliance | Never create fake testimonials |
| Platform | No engagement bait without value delivery |
| Ethical | No promoting overtourism |

### ✅ 7. Daily Automation Ready

```bash
# Cron: Run pipeline daily at 9 AM
0 9 * * * curl -X POST https://your-app.vercel.app/api/pipeline
```

The pipeline:
- Analyzes posts in parallel (batches of 8)
- Extracts patterns automatically
- Filters by scoring threshold (65+)
- Generates briefs for approved patterns
- Applies safety gate
- Queues results for human review

---

## Design Tradeoffs

| Tradeoff | Our Choice | Reasoning |
|----------|------------|-----------|
| **Speed vs Quality** | Quality first | Parallel batching achieves speed without sacrificing validation |
| **Safety vs Reach** | Safety first | SafetyGate rejects risky content; better to miss opportunities than damage brand |
| **Originality vs Templates** | 80%+ transformation | Templates provide structure, but output must be linguistically unique |
| **Automation vs Control** | Human-in-the-loop | Auto-approve high scores (75+), escalate edge cases for review |
| **Breadth vs Depth** | Analyze all 48 posts | Comprehensive pattern extraction from full dataset |

---

## Quick Start

### 1. Get Ollama API Key (FREE)
Go to: **https://ollama.com/settings/keys**

### 2. Setup
```bash
npm install
cp .env.example .env.local
# Edit .env.local and add your OLLAMA_API_KEY
npm run dev
```

### 3. Run
Open http://localhost:3000 and click **Run Pipeline**

### 4. Explore
- **Dashboard:** See pipeline metrics and approved briefs
- **Patterns Tab:** View extracted templates with formulas
- **Analyses Tab:** Browse individual post analysis results
- **Review Queue:** Approve/reject escalated briefs

---

## Deploy to Vercel

1. Push to GitHub
2. Import in Vercel
3. Add environment variable: `OLLAMA_API_KEY`
4. Deploy

---

## Project Structure

```
src/
  app/
    page.tsx              # Dashboard with tabs (Dashboard/Patterns/Analyses/Review)
    docs/                 # Agent documentation
    policies/             # Refusal policies & scoring display
    api/pipeline/         # Main pipeline API (rate-limited)
  lib/
    agents.ts             # 5 AI agents with comprehensive prompts
    pipeline.ts           # Parallel pipeline orchestrator
    ai-provider.ts        # Ollama Cloud provider (gemini-3-flash-preview, gpt-oss:20b-cloud)
  types/
    content-intelligence.ts # TypeScript interfaces for all data

data/
  sample-posts/posts.json   # 48 Instagram travel posts
  policies/                 # Scoring rubric + 18 refusal rules
  brand/                    # Brand guidelines (voice, tone, pillars)
  bookingwolf-knowledge/    # Company knowledge base (10 files)
```

---

## What This Demonstrates

1. **AI Agent Design** — 5 specialized agents with comprehensive prompts and knowledge injection
2. **Pattern Abstraction** — Reusable templates with variable placeholders, not just analysis
3. **Business Judgment** — 100-point rubric with clear thresholds and decision logic
4. **Safety First** — 18-rule refusal policy enforced as hard gate
5. **Human-in-the-Loop** — Approve/reject UI for escalated content
6. **Automation Ready** — API-driven, parallel processing, cron-compatible
7. **Tradeoff Awareness** — Explicit choices documented and justified
8. **Persistence** — localStorage saves results between sessions

---

## Future Enhancements

| Feature | Description | Priority |
|---------|-------------|----------|
| **Database Integration** | Supabase for persistent storage and multi-user support | High |
| **Learning Loop** | Use approved/rejected briefs as few-shot examples | High |
| **Live Ingestion** | Instagram API or scraping for real-time posts | Medium |
| **Editor Agent** | Auto-apply modifications from Safety Gate | Medium |
| **Verification Agent** | Fact-check price claims against real data | Low |
| **n8n/Zapier Trigger** | Webhook integration for workflow automation | Low |

---

## API Reference

### POST /api/pipeline
Run the full content intelligence pipeline.

**Request:**
```json
{
  "scoring_threshold": 65,
  "max_briefs_per_pattern": 2,
  "dry_run": false
}
```

**Response:**
```json
{
  "run_id": "run_1737352800000",
  "status": "success",
  "metrics": {
    "posts_analyzed": 48,
    "patterns_found": 8,
    "briefs_passed": 5
  },
  "outputs": {
    "analyses": [...],
    "patterns": [...],
    "briefs_approved": [...]
  }
}
```

**Rate Limit:** 5 requests per minute

---

*Made by Sreekar Reddy for Tutor10X Hackathon*
