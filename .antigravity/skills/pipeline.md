# Content Intelligence Pipeline Skill

## Purpose
Orchestrate the full content intelligence pipeline from post ingestion to brief generation.

## Pipeline Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    CONTENT INTELLIGENCE PIPELINE                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │  SOURCE  │───▶│ ANALYZER │───▶│ PATTERN  │───▶│  SCORER  │  │
│  │  POSTS   │    │  AGENT   │    │  AGENT   │    │  AGENT   │  │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘  │
│                                                        │         │
│                                                        ▼         │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                   │
│  │  HUMAN   │◀───│  SAFETY  │◀───│GENERATOR │                   │
│  │  REVIEW  │    │   GATE   │    │  AGENT   │                   │
│  └──────────┘    └──────────┘    └──────────┘                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Pipeline Stages

### Stage 1: Ingestion
- Load source posts from `data/sample-posts/posts.json`
- Or ingest from Supabase `source_posts` table
- Filter to unanalyzed posts

### Stage 2: Analysis (AnalyzerAgent)
- Process each post individually
- Extract hooks, emotions, structure, signals
- Store results in `post_analyses` table/array

### Stage 3: Pattern Extraction (PatternAgent)
- Collect all analyses
- Identify recurring patterns (min 3 occurrences)
- Abstract into reusable templates
- Store in `patterns` table/array

### Stage 4: Scoring (ScorerAgent)
- Score each pattern against rubric
- Filter patterns meeting threshold (>= 65)
- Rank by priority

### Stage 5: Generation (GeneratorAgent)
- For each approved pattern
- Generate 1-2 post briefs
- Apply brand guidelines
- Ensure originality

### Stage 6: Safety Gate (SafetyGateAgent)
- Review each generated brief
- Check originality, brand safety, compliance
- Pass/Fail/Modify decisions

### Stage 7: Human Review Queue
- Approved briefs → pending queue
- Failed briefs → rejected log
- Escalated briefs → human review required

## Implementation

```typescript
// src/lib/pipeline.ts

import { runAnalyzerAgent, runPatternAgent, runScorerAgent, runGeneratorAgent, runSafetyGateAgent } from './agents';
import { supabase } from './supabase';
import fs from 'fs';
import path from 'path';

interface PipelineConfig {
  source: 'json' | 'supabase';
  scoring_threshold: number; // Default: 65
  max_briefs_per_pattern: number; // Default: 2
  dry_run: boolean; // Don't save to DB
}

interface PipelineResult {
  run_id: string;
  status: 'success' | 'partial' | 'failed';
  
  metrics: {
    posts_ingested: number;
    posts_analyzed: number;
    patterns_found: number;
    patterns_approved: number;
    briefs_generated: number;
    briefs_passed: number;
    briefs_failed: number;
    briefs_escalated: number;
  };
  
  outputs: {
    analyses: PostAnalysis[];
    patterns: Pattern[];
    briefs_approved: PostBrief[];
    briefs_rejected: PostBrief[];
    briefs_escalated: PostBrief[];
  };
  
  errors: string[];
  
  started_at: string;
  completed_at: string;
  duration_seconds: number;
}

export async function runPipeline(config: PipelineConfig): Promise<PipelineResult> {
  const run_id = `run_${Date.now()}`;
  const started_at = new Date().toISOString();
  const errors: string[] = [];
  
  // Stage 1: Ingestion
  const posts = await ingestPosts(config.source);
  
  // Stage 2: Analysis
  const analyses: PostAnalysis[] = [];
  for (const post of posts) {
    try {
      const analysis = await runAnalyzerAgent(post);
      analyses.push(analysis);
    } catch (e) {
      errors.push(`Analysis failed for ${post.id}: ${e.message}`);
    }
  }
  
  // Stage 3: Pattern Extraction
  const patterns = await runPatternAgent({ analyses, min_pattern_frequency: 3 });
  
  // Stage 4: Scoring
  const scoredPatterns = await Promise.all(
    patterns.map(p => runScorerAgent({ type: 'pattern', pattern: p }))
  );
  const approvedPatterns = scoredPatterns.filter(s => s.total_score >= config.scoring_threshold);
  
  // Stage 5: Generation
  const briefs: PostBrief[] = [];
  for (const scored of approvedPatterns) {
    for (let i = 0; i < config.max_briefs_per_pattern; i++) {
      const brief = await runGeneratorAgent({
        pattern: scored.pattern,
        brief_type: selectFormat(scored.pattern),
        theme: selectTheme(scored.pattern),
        brand_context: { recent_posts: [], priority_messages: [] }
      });
      briefs.push(brief);
    }
  }
  
  // Stage 6: Safety Gate
  const briefs_approved: PostBrief[] = [];
  const briefs_rejected: PostBrief[] = [];
  const briefs_escalated: PostBrief[] = [];
  
  for (const brief of briefs) {
    const safety = await runSafetyGateAgent({ brief, ... });
    switch (safety.decision) {
      case 'pass':
        briefs_approved.push(brief);
        break;
      case 'pass_with_modifications':
        const modified = applyModifications(brief, safety.required_modifications);
        briefs_approved.push(modified);
        break;
      case 'fail':
        briefs_rejected.push(brief);
        break;
      case 'escalate':
        briefs_escalated.push(brief);
        break;
    }
  }
  
  // Stage 7: Save results (if not dry run)
  if (!config.dry_run) {
    await saveResults({ analyses, patterns, briefs_approved, briefs_rejected, briefs_escalated });
  }
  
  const completed_at = new Date().toISOString();
  
  return {
    run_id,
    status: errors.length === 0 ? 'success' : 'partial',
    metrics: {
      posts_ingested: posts.length,
      posts_analyzed: analyses.length,
      patterns_found: patterns.length,
      patterns_approved: approvedPatterns.length,
      briefs_generated: briefs.length,
      briefs_passed: briefs_approved.length,
      briefs_failed: briefs_rejected.length,
      briefs_escalated: briefs_escalated.length
    },
    outputs: { analyses, patterns, briefs_approved, briefs_rejected, briefs_escalated },
    errors,
    started_at,
    completed_at,
    duration_seconds: (new Date(completed_at).getTime() - new Date(started_at).getTime()) / 1000
  };
}
```

## API Routes

### Run Pipeline
```typescript
// POST /api/pipeline/run
// Body: { source: 'json' | 'supabase', dry_run?: boolean }
// Returns: PipelineResult
```

### Get Pipeline Runs
```typescript
// GET /api/pipeline/runs
// Returns: PipelineRun[]
```

### Get Specific Run
```typescript
// GET /api/pipeline/runs/[run_id]
// Returns: PipelineResult
```

## Daily Automation

### Cron Job (Vercel)
```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/pipeline/daily",
      "schedule": "0 9 * * *"
    }
  ]
}
```

### GitHub Actions Alternative
```yaml
# .github/workflows/daily-pipeline.yml
name: Daily Content Pipeline
on:
  schedule:
    - cron: '0 9 * * *'
  workflow_dispatch:

jobs:
  run-pipeline:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Pipeline
        run: curl -X POST ${{ secrets.API_URL }}/api/pipeline/daily
```

## Failure Handling

### Stage Failures
- **Ingestion fails**: Abort pipeline, log error
- **Analysis fails (single post)**: Skip post, continue pipeline
- **Pattern extraction fails**: Abort pipeline, log error
- **Scoring fails (single pattern)**: Skip pattern, continue
- **Generation fails (single brief)**: Skip brief, continue
- **Safety gate fails (single brief)**: Mark as rejected, continue

### Recovery
- All errors logged with context
- Partial results saved if possible
- Human notified for critical failures
- Retry mechanism for transient errors

## CLI Usage

```bash
# Run pipeline locally
npm run pipeline

# Dry run (no DB saves)
npm run pipeline:dry

# Run with specific source
npm run pipeline -- --source=supabase
```

## Metrics & Monitoring

Track per run:
- Posts processed
- Pattern discovery rate
- Brief approval rate
- Common rejection reasons
- Processing time per stage

Alert on:
- Approval rate < 50%
- Error rate > 10%
- Processing time > 5 minutes
