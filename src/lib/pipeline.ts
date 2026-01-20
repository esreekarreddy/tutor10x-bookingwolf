import fs from 'fs';
import path from 'path';
import { 
  runAnalyzerAgent, 
  runPatternAgent, 
  runScorerAgent, 
  runGeneratorAgent, 
  runSafetyGateAgent 
} from './agents';
import type { 
  SourcePost, 
  PostAnalysis, 
  Pattern, 
  PatternExtractionResult,
  ScoringResult,
  PostBrief,
  SafetyGateResult,
  PipelineConfig,
  PipelineResult 
} from '@/types/content-intelligence';

const DEFAULT_CONFIG: PipelineConfig = {
  source: 'json',
  scoring_threshold: 65,
  max_briefs_per_pattern: 1,
  dry_run: false,
};

const BATCH_SIZE = 5;
const MAX_POSTS_TO_ANALYZE = 48;
const MAX_TOTAL_BRIEFS = 5;

async function loadPostsFromJson(): Promise<SourcePost[]> {
  const filePath = path.join(process.cwd(), 'data', 'sample-posts', 'posts.json');
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content) as SourcePost[];
}

function selectFormat(pattern: Pattern): 'reel' | 'carousel' | 'static' {
  const bestFor = pattern.constraints.works_best_for;
  if (bestFor.some(f => f.toLowerCase().includes('reel'))) return 'reel';
  if (bestFor.some(f => f.toLowerCase().includes('carousel'))) return 'carousel';
  return 'reel';
}

function selectNiche(pattern: Pattern): string {
  const app = pattern.bookingwolf_adaptation.suggested_application.toLowerCase();
  if (app.includes('luxury')) return 'luxury';
  if (app.includes('budget')) return 'budget';
  if (app.includes('family')) return 'family';
  if (app.includes('adventure')) return 'adventure';
  return 'general';
}

async function analyzePostsInParallel(
  posts: SourcePost[],
  onError: (error: string) => void
): Promise<PostAnalysis[]> {
  const results: PostAnalysis[] = [];
  
  for (let i = 0; i < posts.length; i += BATCH_SIZE) {
    const batch = posts.slice(i, i + BATCH_SIZE);
    console.log(`[Pipeline] Analyzing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(posts.length / BATCH_SIZE)} (${batch.length} posts)...`);
    
    const batchResults = await Promise.allSettled(
      batch.map(post => runAnalyzerAgent(post))
    );
    
    batchResults.forEach((result, idx) => {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        const error = `Analysis failed for ${batch[idx].id}: ${result.reason?.message || 'Unknown error'}`;
        console.error(`[Pipeline] ${error}`);
        onError(error);
      }
    });
  }
  
  return results;
}

async function scorePatternsInParallel(
  patterns: Pattern[],
  threshold: number,
  onError: (error: string) => void
): Promise<Array<{ pattern: Pattern; score: ScoringResult }>> {
  console.log(`[Pipeline] Scoring ${patterns.length} patterns in parallel...`);
  
  const results = await Promise.allSettled(
    patterns.map(pattern => runScorerAgent({ type: 'pattern', data: pattern }))
  );
  
  const approved: Array<{ pattern: Pattern; score: ScoringResult }> = [];
  
  results.forEach((result, idx) => {
    if (result.status === 'fulfilled') {
      const score = result.value;
      if (score.total_score >= threshold) {
        approved.push({ pattern: patterns[idx], score });
        console.log(`[Pipeline] Pattern "${patterns[idx].name}" approved (score: ${score.total_score})`);
      } else {
        console.log(`[Pipeline] Pattern "${patterns[idx].name}" rejected (score: ${score.total_score})`);
      }
    } else {
      const error = `Scoring failed for pattern ${patterns[idx].name}: ${result.reason?.message || 'Unknown error'}`;
      console.error(`[Pipeline] ${error}`);
      onError(error);
    }
  });
  
  return approved;
}

async function generateBriefsInParallel(
  scoredPatterns: Array<{ pattern: Pattern; score: ScoringResult }>,
  maxPerPattern: number,
  onError: (error: string) => void
): Promise<PostBrief[]> {
  const tasks: Array<{ pattern: Pattern; index: number }> = [];
  
  // Limit total briefs to MAX_TOTAL_BRIEFS
  const patternsToUse = scoredPatterns.slice(0, MAX_TOTAL_BRIEFS);
  
  for (const { pattern } of patternsToUse) {
    for (let i = 0; i < Math.min(maxPerPattern, 1); i++) {
      if (tasks.length >= MAX_TOTAL_BRIEFS) break;
      tasks.push({ pattern, index: i });
    }
    if (tasks.length >= MAX_TOTAL_BRIEFS) break;
  }
  
  console.log(`[Pipeline] Generating ${tasks.length} briefs (max ${MAX_TOTAL_BRIEFS})...`);
  
  const results = await Promise.allSettled(
    tasks.map(({ pattern }) => 
      runGeneratorAgent(pattern, {
        format: selectFormat(pattern),
        niche: selectNiche(pattern),
      })
    )
  );
  
  const briefs: PostBrief[] = [];
  
  results.forEach((result, idx) => {
    if (result.status === 'fulfilled') {
      briefs.push(result.value);
    } else {
      const error = `Generation failed for pattern ${tasks[idx].pattern.name}: ${result.reason?.message || 'Unknown error'}`;
      console.error(`[Pipeline] ${error}`);
      onError(error);
    }
  });
  
  return briefs;
}

async function runSafetyChecksInParallel(
  briefs: PostBrief[],
  scoredPatterns: Array<{ pattern: Pattern; score: ScoringResult }>,
  onError: (error: string) => void
): Promise<{
  approved: PostBrief[];
  rejected: PostBrief[];
  escalated: PostBrief[];
}> {
  const patternMap = new Map(scoredPatterns.map(sp => [sp.pattern.id, sp.pattern]));
  
  console.log(`[Pipeline] Running safety checks on ${briefs.length} briefs in parallel...`);
  
  const results = await Promise.allSettled(
    briefs.map(brief => {
      const sourcePattern = patternMap.get(brief.pattern_id);
      if (!sourcePattern) {
        return Promise.resolve({ decision: 'escalate' as const, brief, noPattern: true });
      }
      return runSafetyGateAgent(brief, sourcePattern).then(result => ({ ...result, brief }));
    })
  );
  
  const approved: PostBrief[] = [];
  const rejected: PostBrief[] = [];
  const escalated: PostBrief[] = [];
  
  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      const { decision, brief } = result.value as { decision: string; brief: PostBrief; noPattern?: boolean };
      
      if ((result.value as { noPattern?: boolean }).noPattern) {
        escalated.push({ ...brief, status: 'escalated' });
        return;
      }
      
      switch (decision) {
        case 'pass':
          approved.push({ ...brief, status: 'approved' });
          break;
        case 'pass_with_modifications':
          approved.push({ ...brief, status: 'approved', review_reason: 'Passed with modifications' });
          break;
        case 'fail':
          rejected.push({ ...brief, status: 'rejected' });
          break;
        case 'escalate':
        default:
          escalated.push({ ...brief, status: 'escalated' });
          break;
      }
    } else {
      const error = `Safety check failed: ${result.reason?.message || 'Unknown error'}`;
      console.error(`[Pipeline] ${error}`);
      onError(error);
    }
  });
  
  return { approved, rejected, escalated };
}

export async function runPipeline(
  config: Partial<PipelineConfig> = {}
): Promise<PipelineResult> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const runId = `run_${Date.now()}`;
  const startedAt = new Date().toISOString();
  const errors: string[] = [];
  const addError = (e: string) => errors.push(e);

  console.log(`[Pipeline] Starting run ${runId}`);
  console.log(`[Pipeline] Config:`, finalConfig);

  let allPosts: SourcePost[] = [];
  let posts: SourcePost[] = [];
  let analyses: PostAnalysis[] = [];
  let patterns: Pattern[] = [];
  let scoredPatterns: Array<{ pattern: Pattern; score: ScoringResult }> = [];
  let briefs: PostBrief[] = [];
  let briefsApproved: PostBrief[] = [];
  let briefsRejected: PostBrief[] = [];
  let briefsEscalated: PostBrief[] = [];

  try {
    console.log(`[Pipeline] Stage 1: Ingestion`);
    allPosts = await loadPostsFromJson();
    posts = allPosts.slice(0, MAX_POSTS_TO_ANALYZE);
    console.log(`[Pipeline] Loaded ${allPosts.length} posts, analyzing top ${posts.length}`);

    console.log(`[Pipeline] Stage 2: Analysis (parallel batches of ${BATCH_SIZE})`);
    analyses = await analyzePostsInParallel(posts, addError);
    console.log(`[Pipeline] Analyzed ${analyses.length}/${posts.length} posts`);

    if (analyses.length === 0) {
      throw new Error('No posts were successfully analyzed');
    }

    console.log(`[Pipeline] Stage 3: Pattern Extraction`);
    const patternResult = await runPatternAgent(analyses, 2);
    patterns = patternResult.patterns;
    console.log(`[Pipeline] Found ${patterns.length} patterns`);

    console.log(`[Pipeline] Stage 4: Scoring (parallel)`);
    scoredPatterns = await scorePatternsInParallel(patterns, finalConfig.scoring_threshold, addError);
    console.log(`[Pipeline] ${scoredPatterns.length}/${patterns.length} patterns approved`);

    if (scoredPatterns.length === 0) {
      console.log(`[Pipeline] No patterns passed threshold, lowering to 50...`);
      scoredPatterns = await scorePatternsInParallel(patterns, 50, addError);
    }

    console.log(`[Pipeline] Stage 5: Brief Generation (parallel)`);
    briefs = await generateBriefsInParallel(scoredPatterns, finalConfig.max_briefs_per_pattern, addError);
    console.log(`[Pipeline] Generated ${briefs.length} briefs`);

    console.log(`[Pipeline] Stage 6: Safety Gate (parallel)`);
    const safetyResults = await runSafetyChecksInParallel(briefs, scoredPatterns, addError);
    briefsApproved = safetyResults.approved;
    briefsRejected = safetyResults.rejected;
    briefsEscalated = safetyResults.escalated;

    console.log(`[Pipeline] Safety gate results:`);
    console.log(`  - Approved: ${briefsApproved.length}`);
    console.log(`  - Rejected: ${briefsRejected.length}`);
    console.log(`  - Escalated: ${briefsEscalated.length}`);

  } catch (e) {
    const error = `Pipeline failed: ${e instanceof Error ? e.message : 'Unknown error'}`;
    console.error(`[Pipeline] ${error}`);
    errors.push(error);
  }

  const completedAt = new Date().toISOString();
  const durationSeconds = (new Date(completedAt).getTime() - new Date(startedAt).getTime()) / 1000;

  const result: PipelineResult = {
    run_id: runId,
    status: errors.length === 0 ? 'success' : briefsApproved.length > 0 ? 'partial' : 'failed',
    metrics: {
      posts_ingested: allPosts.length,
      posts_analyzed: analyses.length,
      patterns_found: patterns.length,
      patterns_approved: scoredPatterns.length,
      briefs_generated: briefs.length,
      briefs_passed: briefsApproved.length,
      briefs_failed: briefsRejected.length,
      briefs_escalated: briefsEscalated.length,
    },
    outputs: {
      analyses,
      patterns,
      briefs_approved: briefsApproved,
      briefs_rejected: briefsRejected,
      briefs_escalated: briefsEscalated,
    },
    errors,
    started_at: startedAt,
    completed_at: completedAt,
    duration_seconds: durationSeconds,
  };

  console.log(`[Pipeline] Completed in ${durationSeconds.toFixed(2)}s`);
  console.log(`[Pipeline] Status: ${result.status}`);

  return result;
}

export async function runPipelineDry(): Promise<PipelineResult> {
  return runPipeline({ dry_run: true });
}
