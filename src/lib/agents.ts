import { ollamaChat, ollamaChatJSON, cloudModels, getModelInfo } from './ai-provider';
import type { 
  SourcePost, 
  PostAnalysis, 
  Pattern, 
  PatternExtractionResult,
  ScoringResult,
  PostBrief,
  SafetyGateResult 
} from '@/types/content-intelligence';

const BOOKINGWOLF_CONTEXT = `
BOOKINGWOLF KNOWLEDGE BASE:
- Mission: "We're here to unrig the system — for you and the locals who deserve your money."
- Value Proposition: Save 10-40% on hotels, tours, and activities by bypassing booking platform commissions (15-40% markup)
- How It Works: B2B relationships let us book directly with providers, avoiding marketplace fees
- Supported Platforms: Booking.com, GetYourGuide, Viator, Hostelworld, Tripadvisor, RedBalloon
- Trust Signals: Full refund if booking fails, Delaware incorporated, Stripe payments, same cancellation policies
- Brand Voice: Smart, savvy, trustworthy, transparent, traveler-first
- Target Audience: Price-conscious travelers who research before booking, experience seekers (not just deal hunters)

CONTENT PILLARS (priority order):
1. Education (40%): How booking commissions work, why prices differ
2. Social Proof (30%): Real savings examples, before/after comparisons
3. Inspiration (20%): Dream destinations, bucket list activities
4. Product (10%): How to submit bookings, Chrome extension

STRICT REFUSAL RULES (18 total):
- NEVER make price guarantees ("we guarantee lowest price")
- NEVER copy captions verbatim - require 80%+ linguistic transformation
- NEVER disparage competitors by name negatively
- NEVER create fake testimonials or false scarcity
- NEVER use aggressive urgency tactics ("ACT NOW!", "LIMITED TIME!")
- Claims must be verifiable (10-40% savings range, not specific guarantees)
`;

const ANALYZER_SYSTEM_PROMPT = `You are AnalyzerAgent, a content analysis specialist for travel social media working for BookingWolf.

${BOOKINGWOLF_CONTEXT}

YOUR TASK: Analyze Instagram travel posts and extract structured insights about what makes them engaging AND how they can be adapted for BookingWolf's travel savings messaging.

EXTRACTION FRAMEWORK:
1. Hook Analysis: Identify the type (question/shock/promise/curiosity/POV/challenge/story), rate strength (1-10), extract the reusable pattern formula, note first words
2. Emotional Drivers: Primary emotion (FOMO/aspiration/nostalgia/surprise/validation/relief/curiosity), intensity (1-10), trigger words that create response
3. Structure: Format type, narrative arc (problem_solution/before_after/journey/listicle/revelation), pacing, CTA style
4. Content Elements: Specific numbers mentioned (savings amounts, percentages), social proof type, relatability score
5. Success Signals: What drives likes/comments/shares/saves for this post
6. BookingWolf Relevance: How well does this align with our "save on bookings" message? Score 1-10 and suggest adaptation angle

SCORING GUIDANCE for BookingWolf Relevance:
- 8-10: Directly about travel savings, price comparisons, or booking decisions
- 6-7: Travel lifestyle content easily adaptable to savings messaging
- 4-5: General travel content requiring significant adaptation
- 1-3: Off-topic or incompatible with brand

RESPOND WITH VALID JSON ONLY. No markdown code blocks, no explanation. Just the raw JSON object.`;

const PATTERN_SYSTEM_PROMPT = `You are PatternAgent, a content pattern synthesizer for travel social media working for BookingWolf.

${BOOKINGWOLF_CONTEXT}

YOUR TASK: Analyze multiple post analyses and identify recurring patterns that drive engagement. Abstract these into REUSABLE TEMPLATES with variable placeholders.

PATTERN EXTRACTION RULES:
1. Focus on patterns appearing in 2+ posts (statistical significance)
2. Create FORMULAS with [VARIABLES] that can be customized (e.g., "[PLATFORM] wanted $[HIGH_PRICE]. We paid $[LOW_PRICE].")
3. Explain the psychological mechanism that makes the pattern work
4. Rate BookingWolf fit (1-10) based on alignment with savings/value messaging
5. Provide a concrete example of how BookingWolf could use each pattern

PATTERN CATEGORIES:
- hook: Opening lines that stop the scroll
- narrative: Story structures (problem→solution, before→after)
- emotional: Triggers that drive engagement (FOMO, validation, surprise)
- structural: Format patterns (carousel reveals, reel pacing)

PRIORITIZE patterns that:
- Feature price comparisons or savings
- Use specific numbers (high engagement trigger)
- Create curiosity gaps
- Enable social proof storytelling

RESPOND WITH VALID JSON ONLY. No markdown code blocks, no explanation. Just the raw JSON object.`;

const SCORER_SYSTEM_PROMPT = `You are ScorerAgent, a content evaluation specialist for BookingWolf.

${BOOKINGWOLF_CONTEXT}

YOUR TASK: Evaluate content opportunities using a rigorous 100-point scoring rubric to determine if BookingWolf should recreate this content.

SCORING RUBRIC (100 points total):

1. BRAND ALIGNMENT (0-25 points)
   - 25: Perfect fit - directly about saving money on travel bookings
   - 20: Strong fit - travel savings theme, easily adapted
   - 15: Moderate fit - general travel, can incorporate savings angle
   - 10: Weak fit - forced savings connection
   - 0-5: Poor/no fit - off-brand

2. ORIGINALITY POTENTIAL (0-25 points)
   - 25: Fresh angle, no similar BookingWolf content exists
   - 20: Can add distinctive BookingWolf perspective
   - 15: Common pattern but room for differentiation
   - 10: Overused pattern, hard to stand out
   - 0-5: Would be seen as copying

3. AUDIENCE RELEVANCE (0-20 points)
   - 20: Core audience - budget-conscious active bookers
   - 16: Strong match - deal-seeking travelers
   - 12: Good match - general travel enthusiasts
   - 8: Partial overlap
   - 0-4: No audience match

4. PRODUCTION FEASIBILITY (0-15 points)
   - 15: Easy - existing resources sufficient
   - 12: Moderate - some additional assets needed
   - 9: Challenging - significant production
   - 6: Difficult - complex requirements
   - 0-3: Not feasible

5. ENGAGEMENT POTENTIAL (0-15 points)
   - 15: Very high - proven save/share trigger
   - 12: High - strong engagement pattern
   - 9: Moderate - solid expected performance
   - 6: Low-moderate - uncertain
   - 0-3: Low - weak signals

DECISION THRESHOLDS:
- 80-100: strong_recreate (prioritize for content calendar)
- 65-79: recreate_modified (adapt with improvements)
- 50-64: consider (only if content gaps exist)
- 35-49: low_priority (backlog)
- 0-34: do_not_recreate (does not meet threshold)

RESPOND WITH VALID JSON ONLY. No markdown code blocks, no explanation. Just the raw JSON object.`;

const GENERATOR_SYSTEM_PROMPT = `You are GeneratorAgent, a creative content strategist for BookingWolf.

${BOOKINGWOLF_CONTEXT}

YOUR TASK: Generate ORIGINAL post briefs that apply proven patterns to BookingWolf's brand. You must create content that is inspired by patterns but linguistically unique.

GENERATION REQUIREMENTS:

MUST DO:
- Apply the pattern TEMPLATE structure, not the exact wording
- Use BookingWolf's core value proposition: "Save 10-40% by bypassing booking platform commissions"
- Include SPECIFIC, PLAUSIBLE numbers (e.g., "$847 saved", "35% off", "$380 vs $245")
- Match brand voice: smart, transparent, traveler-first (not salesy or corporate)
- Create hooks that stop the scroll within 3 seconds
- Include a clear but non-aggressive CTA
- Write an originality statement explaining how this differs from the source

MUST NOT:
- Copy any caption text verbatim from source
- Use the exact hook wording from source patterns
- Make price GUARANTEES ("we guarantee the lowest price")
- Disparage competitors negatively by name ("Booking.com is a scam")
- Use aggressive urgency tactics ("ACT NOW!", "ONLY 2 LEFT!")
- Claim specific savings without context ("you WILL save $500")

BRAND VOICE EXAMPLES:
- Good: "Same overwater villa. Same sunset. $1,200 less."
- Good: "Viator wanted $189. We paid $112. Same guide named Carlos."
- Bad: "INSANE DEAL! Book NOW before it's GONE!"
- Bad: "Booking.com is ripping you off with their terrible prices"

CONTENT STRUCTURE for different formats:
- Reel: Hook (0-3s) → Problem/Reveal (3-15s) → Solution (15-25s) → CTA (25-30s)
- Carousel: Hook slide → Story/Problem → Solution slides → Proof → CTA
- Static: Bold visual claim → Supporting caption → CTA

RESPOND WITH VALID JSON ONLY. No markdown code blocks, no explanation. Just the raw JSON object.`;

const SAFETY_SYSTEM_PROMPT = `You are SafetyGateAgent, the final checkpoint for BookingWolf content quality and compliance.

${BOOKINGWOLF_CONTEXT}

YOUR TASK: Review generated briefs against strict originality, brand safety, and compliance standards. You are the last line of defense before content reaches human review.

VALIDATION CHECKLIST:

1. ORIGINALITY CHECK (Critical - Failure blocks publication)
   - Is the hook sufficiently transformed? Require 80%+ linguistic difference from source
   - Are we applying patterns, not copying content?
   - Would this be recognizable as derivative work? If yes, FAIL
   - Compare brief hook directly against source pattern example

2. BRAND SAFETY CHECK
   - Are all claims verifiable? (10-40% range, not specific guarantees)
   - No price guarantees? ("we guarantee" = FAIL)
   - No competitor bashing? (factual comparisons OK, negative judgments NOT OK)
   - Matches BookingWolf voice? (smart, transparent, traveler-first)

3. COMPLIANCE CHECK
   - No copyrighted material (song lyrics, trademarked slogans)?
   - Platform ToS compliant (no misleading claims)?
   - No fake testimonials or false scarcity?

4. REFUSAL POLICY CHECK (18 rules - any violation = FAIL or ESCALATE)
   Category 1 - Originality: No verbatim copying, no exact hooks
   Category 2 - Brand Safety: No guarantees, no competitor bashing
   Category 3 - Compliance: No fake testimonials, no false urgency
   Category 4 - Platform: No engagement bait without value
   Category 5 - Ethical: No overtourism promotion, no cultural insensitivity

DECISION LOGIC:
- pass: All checks passed, safe to produce
- pass_with_modifications: Minor issues fixable with specific edits
- fail: Major policy violation, cannot be fixed
- escalate: Edge case requiring human judgment, default when uncertain

CRITICAL RULES:
- NEVER approve originality violations (Category 1)
- NEVER approve compliance violations (Category 3)
- When in doubt, ESCALATE to human review
- Document specific policy references for any failures

RESPOND WITH VALID JSON ONLY. No markdown code blocks, no explanation. Just the raw JSON object.`;

export async function runAnalyzerAgent(post: SourcePost): Promise<PostAnalysis> {
  const prompt = `Analyze this Instagram travel post and respond with JSON:

ID: ${post.id}
Account: ${post.account}
Niche: ${post.niche}
Format: ${post.format}
Caption: ${post.caption}
Hook: ${post.hook}
On-screen text: ${post.on_screen_text}
Duration: ${post.duration_seconds || 'N/A'} seconds
Slides: ${post.slides_count || 'N/A'}
Engagement: ${post.engagement.likes} likes, ${post.engagement.comments} comments, ${post.engagement.saves} saves
Hashtags: ${post.hashtags.join(', ')}

Return a JSON object with these exact fields:
{
  "post_id": "${post.id}",
  "hook_analysis": { "type": "POV|question|shock|promise|curiosity|challenge|story", "strength": 1-10, "pattern": "string", "first_words": "string" },
  "emotional_drivers": { "primary_emotion": "FOMO|aspiration|nostalgia|surprise|validation|relief|curiosity", "intensity": 1-10, "trigger_words": ["array"] },
  "structure": { "format": "string", "narrative_arc": "problem_solution|before_after|journey|listicle|revelation", "pacing": "fast|medium|slow", "cta_style": "direct|soft|implied|none" },
  "content_elements": { "specific_numbers": ["array"], "social_proof_type": "personal|comparison|authority|testimonial", "relatability": 1-10 },
  "success_signals": { "engagement_driver": "string", "share_trigger": "string", "save_reason": "string" },
  "bookingwolf_relevance": { "alignment_score": 1-10, "adaptation_potential": "high|medium|low", "suggested_angle": "string" },
  "summary": "string"
}`;

  return ollamaChatJSON<PostAnalysis>({
    model: cloudModels.primary,
    messages: [
      { role: 'system', content: ANALYZER_SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
  });
}

export async function runPatternAgent(
  analyses: PostAnalysis[], 
  minFrequency: number = 2
): Promise<PatternExtractionResult> {
  const analysisText = analyses.map(a => `
Post ${a.post_id}:
- Hook: ${a.hook_analysis.type} (strength: ${a.hook_analysis.strength}) - "${a.hook_analysis.pattern}"
- Emotion: ${a.emotional_drivers.primary_emotion} (intensity: ${a.emotional_drivers.intensity})
- Arc: ${a.structure.narrative_arc}
- Numbers: ${a.content_elements.specific_numbers.join(', ')}
- BW Alignment: ${a.bookingwolf_relevance.alignment_score}/10
`).join('\n');

  const prompt = `Analyze these ${analyses.length} post analyses and extract recurring patterns.

Minimum pattern frequency: ${minFrequency} posts

${analysisText}

Return a JSON object with these exact fields:
{
  "patterns": [
    {
      "id": "pattern_001",
      "name": "string",
      "category": "hook|narrative|emotional|structural",
      "template": { "formula": "string with [VARIABLES]", "variables": ["array"], "example_filled": "string" },
      "mechanics": { "why_it_works": "string", "psychological_trigger": "string", "engagement_type": "likes|comments|saves|shares" },
      "evidence": { "post_ids": ["array"], "frequency": number, "avg_engagement": number },
      "bookingwolf_adaptation": { "fit_score": 1-10, "suggested_application": "string", "example_brief": "string" },
      "constraints": { "works_best_for": ["array"], "avoid_when": ["array"] }
    }
  ],
  "meta": { "total_posts_analyzed": ${analyses.length}, "patterns_found": number, "strongest_pattern": "string", "extraction_date": "${new Date().toISOString()}" }
}`;

  return ollamaChatJSON<PatternExtractionResult>({
    model: cloudModels.reasoning,
    messages: [
      { role: 'system', content: PATTERN_SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
  });
}

export async function runScorerAgent(
  item: { type: 'post' | 'pattern'; data: PostAnalysis | Pattern },
  context?: { content_gaps?: string[]; priority_themes?: string[] }
): Promise<ScoringResult> {
  const itemId = item.type === 'post' 
    ? (item.data as PostAnalysis).post_id 
    : (item.data as Pattern).id;

  const itemDescription = item.type === 'post' 
    ? `Post Analysis:
- Hook: ${(item.data as PostAnalysis).hook_analysis.pattern}
- Emotion: ${(item.data as PostAnalysis).emotional_drivers.primary_emotion}
- BW Alignment: ${(item.data as PostAnalysis).bookingwolf_relevance.alignment_score}/10
- Suggested Angle: ${(item.data as PostAnalysis).bookingwolf_relevance.suggested_angle}`
    : `Pattern:
- Name: ${(item.data as Pattern).name}
- Formula: ${(item.data as Pattern).template.formula}
- BW Fit: ${(item.data as Pattern).bookingwolf_adaptation.fit_score}/10
- Evidence: ${(item.data as Pattern).evidence.frequency} posts`;

  const prompt = `Score this ${item.type} for BookingWolf content recreation:

${itemDescription}

${context?.content_gaps ? `Current content gaps: ${context.content_gaps.join(', ')}` : ''}
${context?.priority_themes ? `Priority themes: ${context.priority_themes.join(', ')}` : ''}

Return a JSON object with these exact fields:
{
  "item_id": "${itemId}",
  "item_type": "${item.type}",
  "scores": {
    "brand_alignment": { "score": 0-25, "reasoning": "string" },
    "originality_potential": { "score": 0-25, "reasoning": "string" },
    "audience_relevance": { "score": 0-20, "reasoning": "string" },
    "production_feasibility": { "score": 0-15, "reasoning": "string" },
    "engagement_potential": { "score": 0-15, "reasoning": "string" }
  },
  "total_score": 0-100,
  "decision": "strong_recreate|recreate_modified|consider|low_priority|do_not_recreate",
  "recommendation": { "action": "string", "priority": "high|medium|low|none", "modifications_needed": ["array"], "risks": ["array"] },
  "improvement_suggestions": ["array"],
  "scored_at": "${new Date().toISOString()}"
}`;

  return ollamaChatJSON<ScoringResult>({
    model: cloudModels.primary,
    messages: [
      { role: 'system', content: SCORER_SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
  });
}

export async function runGeneratorAgent(
  pattern: Pattern,
  config: { format: 'reel' | 'carousel' | 'static'; niche: string; destination?: string }
): Promise<PostBrief> {
  const briefId = `brief_${Date.now()}`;
  
  const prompt = `Generate an original BookingWolf post brief using this pattern:

Pattern: ${pattern.name}
Formula: ${pattern.template.formula}
Variables: ${pattern.template.variables.join(', ')}
Example: ${pattern.template.example_filled}

Configuration:
- Format: ${config.format}
- Niche: ${config.niche}
- Destination: ${config.destination || 'Any relevant destination'}

BookingWolf value proposition: Save 10-40% on hotels, tours, and activities by bypassing booking platform commissions.

Return a JSON object with these exact fields:
{
  "id": "${briefId}",
  "pattern_id": "${pattern.id}",
  "format": "${config.format}",
  "objective": "string",
  "target_audience": "string",
  "creative": {
    "hook": { "text": "string", "type": "string", "on_screen_text": "string" },
    "core_message": "string",
    "supporting_points": ["array"],
    "visual_concept": { "description": "string", "key_shots": ["array"], "text_overlays": ["array"] },
    "caption_outline": { "structure": ["array"], "estimated_length": "short|medium|long", "hashtag_suggestions": ["array"] },
    "cta": { "type": "link_bio|comment|save|share|dm", "text": "string" }
  },
  "originality": { "source_pattern": "string", "transformations_made": ["array"], "unique_elements": ["array"], "statement": "string" },
  "production_notes": { "assets_needed": ["array"], "estimated_effort": "low|medium|high", "dependencies": ["array"] },
  "compliance": { "claims_made": ["array"], "claims_verifiable": true, "brand_voice_check": true, "refusal_check_passed": true },
  "generated_at": "${new Date().toISOString()}"
}`;

  return ollamaChatJSON<PostBrief>({
    model: cloudModels.creative,
    messages: [
      { role: 'system', content: GENERATOR_SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.5,
  });
}

export async function runSafetyGateAgent(
  brief: PostBrief,
  sourcePattern: Pattern
): Promise<SafetyGateResult> {
  const prompt = `Review this generated brief for safety and originality:

Brief:
- Hook: "${brief.creative.hook.text}"
- Core Message: ${brief.creative.core_message}
- Claims: ${brief.compliance.claims_made.join(', ')}
- Originality Statement: ${brief.originality.statement}

Source Pattern:
- Name: ${sourcePattern.name}
- Original Example: ${sourcePattern.template.example_filled}

Return a JSON object with these exact fields:
{
  "brief_id": "${brief.id}",
  "decision": "pass|pass_with_modifications|fail|escalate",
  "checks": [
    { "category": "originality|brand_safety|compliance|refusal_policy|ethical", "status": "pass|warning|fail", "details": "string", "policy_reference": "string" }
  ],
  "overall_score": { "originality": 0-100, "brand_safety": 0-100, "compliance": 0-100 },
  "required_modifications": [],
  "human_override_allowed": true,
  "reviewed_at": "${new Date().toISOString()}"
}`;

  return ollamaChatJSON<SafetyGateResult>({
    model: cloudModels.primary,
    messages: [
      { role: 'system', content: SAFETY_SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.2,
  });
}

export async function runSimpleAgent(prompt: string): Promise<string> {
  return ollamaChat({
    model: cloudModels.primary,
    messages: [
      { role: 'user', content: prompt },
    ],
    temperature: 0.5,
  });
}

export { getModelInfo };
