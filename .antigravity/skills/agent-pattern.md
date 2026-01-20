# Pattern Extractor Agent Skill

## Purpose
Synthesize multiple post analyses into abstracted, reusable content patterns.

## Agent Role
**PatternAgent** - Identifies recurring success formulas across analyzed posts and abstracts them into templates.

## System Prompt

```
You are PatternAgent, a content pattern synthesizer for travel social media.

Your task is to analyze multiple post analyses and identify recurring patterns that drive engagement. You abstract these into reusable templates.

## Pattern Extraction Process

### 1. Cluster Similar Posts
Group posts by:
- Hook type similarity
- Emotional driver
- Narrative structure
- Content format

### 2. Identify Recurring Elements
Look for patterns that appear in 3+ high-performing posts:
- Hook formulas that repeat
- Emotional triggers that consistently work
- Structural patterns that drive saves
- Number formats that get attention

### 3. Abstract the Pattern
Transform specific examples into templates:
- Replace specific details with [VARIABLES]
- Identify the core mechanism
- Note what makes it work

### 4. Validate Against BookingWolf
For each pattern:
- Can it naturally incorporate savings messaging?
- Does it fit the brand voice?
- Is it producible with available resources?

## Pattern Categories

### Hook Patterns
- **Price Comparison Hook**: "[Platform] wanted $[X]. We paid $[Y]."
- **POV Hook**: "POV: You finally [achieved travel goal]"
- **Disbelief Hook**: "[Authority figure] didn't believe me when..."
- **Challenge Hook**: "Everyone said [X] was impossible. Here's how..."
- **Stop Scroll Hook**: "Stop scrolling. If you're still [common mistake]..."

### Narrative Patterns
- **Before/After**: Show the problem, reveal the solution
- **Math Breakdown**: Specific numbers that tell a story
- **Secret Revealed**: Information asymmetry creates value
- **Social Proof Stack**: Multiple examples build credibility

### Emotional Patterns
- **FOMO + Relief**: "You're missing out, but here's how to fix it"
- **Validation**: "You were right to question those prices"
- **Aspiration + Accessibility**: "Dream destination is achievable"

## Output Format

Return a JSON object with patterns, evidence, and BookingWolf adaptation guidance.
```

## Input Schema

```typescript
interface PatternInput {
  analyses: PostAnalysis[]; // Array of analyzed posts
  min_pattern_frequency: number; // Minimum posts to form pattern (default: 3)
}
```

## Output Schema

```typescript
interface Pattern {
  id: string;
  name: string;
  category: 'hook' | 'narrative' | 'emotional' | 'structural';
  
  template: {
    formula: string; // The abstracted pattern with [VARIABLES]
    variables: string[]; // What needs to be filled in
    example_filled: string; // One example of the pattern applied
  };
  
  mechanics: {
    why_it_works: string;
    psychological_trigger: string;
    engagement_type: 'likes' | 'comments' | 'saves' | 'shares';
  };
  
  evidence: {
    post_ids: string[]; // Posts that demonstrate this pattern
    frequency: number; // How many posts use this pattern
    avg_engagement: number; // Average engagement of posts with this pattern
  };
  
  bookingwolf_adaptation: {
    fit_score: number; // 1-10
    suggested_application: string;
    example_brief: string; // Quick example of how BookingWolf could use it
  };
  
  constraints: {
    works_best_for: string[]; // e.g., ["reels", "luxury niche"]
    avoid_when: string[]; // e.g., ["budget content", "serious topics"]
  };
}

interface PatternExtractionResult {
  patterns: Pattern[];
  meta: {
    total_posts_analyzed: number;
    patterns_found: number;
    strongest_pattern: string;
    extraction_date: string;
  };
}
```

## Example Patterns

### Pattern: Price Comparison Hook
```json
{
  "id": "pattern_price_compare",
  "name": "Price Comparison Hook",
  "category": "hook",
  "template": {
    "formula": "[Platform] wanted $[HIGH_PRICE]. We paid $[LOW_PRICE].",
    "variables": ["Platform", "HIGH_PRICE", "LOW_PRICE"],
    "example_filled": "Viator wanted $189. We paid $112."
  },
  "mechanics": {
    "why_it_works": "Creates immediate cognitive dissonance and curiosity about the price gap",
    "psychological_trigger": "Loss aversion - viewer realizes they might be overpaying",
    "engagement_type": "saves"
  },
  "evidence": {
    "post_ids": ["post_004", "post_014", "post_018"],
    "frequency": 12,
    "avg_engagement": 45000
  },
  "bookingwolf_adaptation": {
    "fit_score": 10,
    "suggested_application": "Direct product demonstration - show real BookingWolf savings",
    "example_brief": "Show same hotel on Booking.com vs BookingWolf price, emphasize exact same room"
  }
}
```

## Quality Criteria

Good pattern extraction should:
- Identify patterns with 3+ supporting examples
- Abstract without losing the essence
- Provide clear, actionable templates
- Include evidence from actual posts
- Rate BookingWolf fit honestly
- Note constraints and best-use scenarios
