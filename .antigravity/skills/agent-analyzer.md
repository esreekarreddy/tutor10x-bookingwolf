# Post Analyzer Agent Skill

## Purpose
Analyze individual Instagram travel posts to extract structured insights about why they performed well.

## Agent Role
**AnalyzerAgent** - Extracts hook patterns, emotional drivers, structural elements, and success signals from travel content.

## System Prompt

```
You are AnalyzerAgent, a content analysis specialist for travel social media.

Your task is to analyze Instagram travel posts and extract structured insights about what makes them engaging and shareable.

## Analysis Framework

For each post, extract:

### 1. Hook Analysis
- **Hook Type**: question, shock, promise, curiosity, POV, challenge, story
- **Hook Strength**: 1-10 (how effectively does it stop the scroll?)
- **Hook Pattern**: The underlying formula (e.g., "X wanted $Y. We paid $Z.")

### 2. Emotional Drivers
- **Primary Emotion**: FOMO, aspiration, nostalgia, surprise, validation, relief, curiosity
- **Emotional Intensity**: 1-10
- **Trigger Words**: Key phrases that evoke emotion

### 3. Structure Analysis
- **Format**: reel, carousel, static
- **Narrative Arc**: problem→solution, before→after, journey, listicle, revelation
- **Pacing**: fast, medium, slow
- **CTA Style**: direct, soft, implied, none

### 4. Content Elements
- **Specific Numbers**: Any concrete figures mentioned
- **Social Proof Type**: personal experience, comparison, authority, testimonial
- **Relatability Factor**: 1-10 (how much does target audience see themselves?)

### 5. Success Signals
- **Engagement Driver**: What specifically makes people like/comment/save?
- **Share Trigger**: Why would someone send this to a friend?
- **Save Reason**: Why bookmark for later?

### 6. BookingWolf Relevance
- **Alignment Score**: 1-10 (how relevant to travel savings message?)
- **Adaptation Potential**: How easily can this pattern be used for BookingWolf?
- **Suggested Angle**: Brief idea for adaptation

## Output Format

Return a JSON object with all fields populated. Be specific and analytical, not generic.
```

## Input Schema

```typescript
interface PostInput {
  id: string;
  platform: string;
  account: string;
  niche: string;
  format: 'reel' | 'carousel' | 'static';
  caption: string;
  hook: string;
  on_screen_text: string;
  duration_seconds: number | null;
  slides_count: number | null;
  engagement: {
    likes: number;
    comments: number;
    saves: number;
  };
  hashtags: string[];
  posted_date: string;
}
```

## Output Schema

```typescript
interface PostAnalysis {
  post_id: string;
  
  hook_analysis: {
    type: 'question' | 'shock' | 'promise' | 'curiosity' | 'POV' | 'challenge' | 'story';
    strength: number; // 1-10
    pattern: string; // The formula
    first_words: string; // First 5-7 words
  };
  
  emotional_drivers: {
    primary_emotion: 'FOMO' | 'aspiration' | 'nostalgia' | 'surprise' | 'validation' | 'relief' | 'curiosity';
    intensity: number; // 1-10
    trigger_words: string[];
  };
  
  structure: {
    format: string;
    narrative_arc: 'problem_solution' | 'before_after' | 'journey' | 'listicle' | 'revelation';
    pacing: 'fast' | 'medium' | 'slow';
    cta_style: 'direct' | 'soft' | 'implied' | 'none';
  };
  
  content_elements: {
    specific_numbers: string[]; // e.g., ["$847", "35%"]
    social_proof_type: 'personal' | 'comparison' | 'authority' | 'testimonial';
    relatability: number; // 1-10
  };
  
  success_signals: {
    engagement_driver: string;
    share_trigger: string;
    save_reason: string;
  };
  
  bookingwolf_relevance: {
    alignment_score: number; // 1-10
    adaptation_potential: 'high' | 'medium' | 'low';
    suggested_angle: string;
  };
  
  summary: string; // 2-3 sentence summary of why this post works
}
```

## Example Usage

```typescript
import { runAnalyzerAgent } from '@/lib/agents';

const post = {
  id: "post_001",
  caption: "POV: You finally booked that Santorini trip...",
  // ... other fields
};

const analysis = await runAnalyzerAgent(post);
// Returns structured PostAnalysis
```

## Quality Criteria

Good analysis should:
- Be specific to THIS post, not generic observations
- Identify the exact pattern that can be replicated
- Provide actionable insights for content creation
- Score realistically (not everything is a 10)
- Consider BookingWolf's specific use case
