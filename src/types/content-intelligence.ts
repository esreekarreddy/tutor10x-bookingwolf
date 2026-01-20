// Content Intelligence Types

// ============================================
// Source Post Types
// ============================================

export interface SourcePost {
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
  url: string;
}

// ============================================
// Post Analysis Types
// ============================================

export interface PostAnalysis {
  post_id: string;
  
  hook_analysis: {
    type: 'question' | 'shock' | 'promise' | 'curiosity' | 'POV' | 'challenge' | 'story';
    strength: number;
    pattern: string;
    first_words: string;
  };
  
  emotional_drivers: {
    primary_emotion: 'FOMO' | 'aspiration' | 'nostalgia' | 'surprise' | 'validation' | 'relief' | 'curiosity';
    intensity: number;
    trigger_words: string[];
  };
  
  structure: {
    format: string;
    narrative_arc: 'problem_solution' | 'before_after' | 'journey' | 'listicle' | 'revelation';
    pacing: 'fast' | 'medium' | 'slow';
    cta_style: 'direct' | 'soft' | 'implied' | 'none';
  };
  
  content_elements: {
    specific_numbers: string[];
    social_proof_type: 'personal' | 'comparison' | 'authority' | 'testimonial';
    relatability: number;
  };
  
  success_signals: {
    engagement_driver: string;
    share_trigger: string;
    save_reason: string;
  };
  
  bookingwolf_relevance: {
    alignment_score: number;
    adaptation_potential: 'high' | 'medium' | 'low';
    suggested_angle: string;
  };
  
  summary: string;
}

// ============================================
// Pattern Types
// ============================================

export interface Pattern {
  id: string;
  name: string;
  category: 'hook' | 'narrative' | 'emotional' | 'structural';
  
  template: {
    formula: string;
    variables: string[];
    example_filled: string;
  };
  
  mechanics: {
    why_it_works: string;
    psychological_trigger: string;
    engagement_type: 'likes' | 'comments' | 'saves' | 'shares';
  };
  
  evidence: {
    post_ids: string[];
    frequency: number;
    avg_engagement: number;
  };
  
  bookingwolf_adaptation: {
    fit_score: number;
    suggested_application: string;
    example_brief: string;
  };
  
  constraints: {
    works_best_for: string[];
    avoid_when: string[];
  };
}

export interface PatternExtractionResult {
  patterns: Pattern[];
  meta: {
    total_posts_analyzed: number;
    patterns_found: number;
    strongest_pattern: string;
    extraction_date: string;
  };
}

// ============================================
// Scoring Types
// ============================================

export interface ScoreBreakdown {
  brand_alignment: {
    score: number;
    reasoning: string;
  };
  originality_potential: {
    score: number;
    reasoning: string;
  };
  audience_relevance: {
    score: number;
    reasoning: string;
  };
  production_feasibility: {
    score: number;
    reasoning: string;
  };
  engagement_potential: {
    score: number;
    reasoning: string;
  };
}

export interface ScoringResult {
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
  improvement_suggestions?: string[];
  scored_at: string;
}

// ============================================
// Brief Types
// ============================================

export interface PostBrief {
  id: string;
  pattern_id: string;
  format: 'reel' | 'carousel' | 'static';
  
  objective: string;
  target_audience: string;
  
  creative: {
    hook: {
      text: string;
      type: string;
      on_screen_text?: string;
    };
    core_message: string;
    supporting_points: string[];
    visual_concept: {
      description: string;
      key_shots?: string[];
      text_overlays?: string[];
    };
    caption_outline: {
      structure: string[];
      estimated_length: 'short' | 'medium' | 'long';
      hashtag_suggestions: string[];
    };
    cta: {
      type: 'link_bio' | 'comment' | 'save' | 'share' | 'dm';
      text: string;
    };
  };
  
  originality: {
    source_pattern: string;
    transformations_made: string[];
    unique_elements: string[];
    statement: string;
  };
  
  production_notes: {
    assets_needed: string[];
    estimated_effort: 'low' | 'medium' | 'high';
    dependencies: string[];
  };
  
  compliance: {
    claims_made: string[];
    claims_verifiable: boolean;
    brand_voice_check: boolean;
    refusal_check_passed: boolean;
  };
  
  // Status tracking
  status: 'pending' | 'approved' | 'rejected' | 'escalated';
  review_reason?: string;
  
  generated_at: string;
  reviewed_at?: string;
}

// ============================================
// Safety Gate Types
// ============================================

export interface SafetyCheck {
  category: 'originality' | 'brand_safety' | 'compliance' | 'refusal_policy' | 'ethical';
  status: 'pass' | 'warning' | 'fail';
  details: string;
  policy_reference?: string;
}

export interface SafetyGateResult {
  brief_id: string;
  decision: 'pass' | 'pass_with_modifications' | 'fail' | 'escalate';
  checks: SafetyCheck[];
  overall_score: {
    originality: number;
    brand_safety: number;
    compliance: number;
  };
  required_modifications?: {
    field: string;
    current_value: string;
    required_change: string;
    reason: string;
  }[];
  failure_reason?: {
    policy_violated: string;
    policy_category: number;
    specific_issue: string;
    cannot_be_fixed: boolean;
  };
  escalation_reason?: string;
  human_override_allowed: boolean;
  reviewed_at: string;
}

// ============================================
// Pipeline Types
// ============================================

export interface PipelineConfig {
  source: 'json';
  scoring_threshold: number;
  max_briefs_per_pattern: number;
  dry_run: boolean;
}

export interface PipelineResult {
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


