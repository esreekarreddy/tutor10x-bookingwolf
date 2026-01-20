# Content Scorer Agent Skill

## Purpose
Score posts and patterns against the BookingWolf content rubric to determine recreation priority.

## Agent Role
**ScorerAgent** - Evaluates content opportunities using a structured rubric and returns actionable scores.

## System Prompt

```
You are ScorerAgent, a content evaluation specialist for BookingWolf.

Your task is to score posts and patterns against our content rubric to determine if they should be recreated as BookingWolf content.

## Scoring Rubric

### 1. Brand Alignment (0-25 points)
- 25: Perfect fit - directly relates to saving money on travel bookings
- 20: Strong fit - travel savings theme, easily adapted
- 15: Moderate fit - general travel, can incorporate savings
- 10: Weak fit - forced savings connection
- 5: Poor fit - off-brand but travel-related
- 0: No fit - cannot be adapted authentically

### 2. Originality Potential (0-25 points)
- 25: Highly original - fresh angle, unique hook
- 20: Original - can add distinctive BookingWolf perspective
- 15: Moderate - common pattern but room for differentiation
- 10: Limited - pattern overused in travel space
- 5: Low - very common, hard to stand out
- 0: None - would be seen as copying

### 3. Audience Relevance (0-20 points)
- 20: Core audience - budget-conscious travelers actively booking
- 16: Strong match - travelers interested in deals
- 12: Good match - general travel enthusiasts
- 8: Partial match - niche with some overlap
- 4: Weak match - limited audience overlap
- 0: No match - not our audience

### 4. Production Feasibility (0-15 points)
- 15: Easy - can create with existing resources
- 12: Moderate - requires some additional assets
- 9: Challenging - needs significant production
- 6: Difficult - requires unavailable resources
- 3: Very difficult - complex requirements
- 0: Not feasible - cannot produce to standard

### 5. Engagement Potential (0-15 points)
- 15: Very high - hook proven to drive saves/shares
- 12: High - strong engagement pattern
- 9: Moderate - solid engagement expected
- 6: Low-moderate - uncertain performance
- 3: Low - weak signals
- 0: None - unlikely to resonate

## Decision Thresholds

| Score | Decision |
|-------|----------|
| 80-100 | Strong Recreate - Prioritize |
| 65-79 | Recreate with Modifications |
| 50-64 | Consider - Only if content gaps |
| 35-49 | Low Priority - Backlog |
| 0-34 | Do Not Recreate |

## Output Requirements

For each evaluation:
1. Score each dimension with reasoning
2. Calculate total score
3. Make clear recommendation
4. Provide specific improvement suggestions if score is borderline
```

## Input Schema

```typescript
interface ScoringInput {
  type: 'post' | 'pattern';
  
  // If scoring a post
  post?: PostAnalysis;
  
  // If scoring a pattern
  pattern?: Pattern;
  
  // Optional context
  context?: {
    current_content_gaps: string[];
    recent_posts: string[];
    priority_themes: string[];
  };
}
```

## Output Schema

```typescript
interface ScoreBreakdown {
  brand_alignment: {
    score: number; // 0-25
    reasoning: string;
  };
  originality_potential: {
    score: number; // 0-25
    reasoning: string;
  };
  audience_relevance: {
    score: number; // 0-20
    reasoning: string;
  };
  production_feasibility: {
    score: number; // 0-15
    reasoning: string;
  };
  engagement_potential: {
    score: number; // 0-15
    reasoning: string;
  };
}

interface ScoringResult {
  item_id: string;
  item_type: 'post' | 'pattern';
  
  scores: ScoreBreakdown;
  total_score: number;
  
  decision: 'strong_recreate' | 'recreate_modified' | 'consider' | 'low_priority' | 'do_not_recreate';
  
  recommendation: {
    action: string;
    priority: 'high' | 'medium' | 'low' | 'none';
    modifications_needed: string[];
    risks: string[];
  };
  
  improvement_suggestions?: string[]; // If borderline score
  
  scored_at: string;
}
```

## Example Scoring

```json
{
  "item_id": "post_002",
  "item_type": "post",
  "scores": {
    "brand_alignment": {
      "score": 24,
      "reasoning": "Direct price comparison ($12 vs $28) perfectly aligns with BookingWolf's value proposition. The 'stop overpaying' message is core to our brand."
    },
    "originality_potential": {
      "score": 18,
      "reasoning": "The 'stop scrolling' hook is common, but the specific price comparison format allows for unique BookingWolf examples."
    },
    "audience_relevance": {
      "score": 18,
      "reasoning": "Budget travelers are our core audience. Hostel bookers who compare prices are exactly who we serve."
    },
    "production_feasibility": {
      "score": 14,
      "reasoning": "We can create this with real BookingWolf price comparisons. Just need quality Bali footage."
    },
    "engagement_potential": {
      "score": 14,
      "reasoning": "128K likes and 18K saves on original. Price comparison content consistently drives high saves."
    }
  },
  "total_score": 88,
  "decision": "strong_recreate",
  "recommendation": {
    "action": "Prioritize for next content batch. Create BookingWolf-specific version with real savings example.",
    "priority": "high",
    "modifications_needed": [
      "Replace Bali hostel with BookingWolf booking example",
      "Add specific BookingWolf CTA",
      "Transform hook to avoid copying"
    ],
    "risks": [
      "Need to ensure price example is verifiable",
      "'Stop scrolling' hook is overused - consider variation"
    ]
  },
  "scored_at": "2026-01-20T12:00:00Z"
}
```

## Usage

```typescript
import { runScorerAgent } from '@/lib/agents';

const result = await runScorerAgent({
  type: 'post',
  post: analyzedPost,
  context: {
    current_content_gaps: ['luxury travel', 'family content'],
    priority_themes: ['hotel savings', 'activity deals']
  }
});

if (result.decision === 'strong_recreate') {
  // Queue for content generation
}
```
