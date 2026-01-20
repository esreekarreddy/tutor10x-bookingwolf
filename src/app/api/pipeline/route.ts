import { NextRequest, NextResponse } from 'next/server';
import { runPipeline } from '@/lib/pipeline';
import { validatePipelineConfig } from '@/lib/security';

export const maxDuration = 300;

const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_REQUESTS = 5;
const requestCounts = new Map<string, { count: number; resetTime: number }>();

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded ? forwarded.split(',')[0].trim() : 'anonymous';
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = requestCounts.get(ip);
  
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { allowed: true, remaining: MAX_REQUESTS - 1 };
  }
  
  if (record.count >= MAX_REQUESTS) {
    return { allowed: false, remaining: 0 };
  }
  
  record.count++;
  return { allowed: true, remaining: MAX_REQUESTS - record.count };
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const { allowed, remaining } = checkRateLimit(ip);
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Max 5 pipeline runs per minute.' },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Remaining': '0',
            'Retry-After': '60',
          }
        }
      );
    }

    const body = await request.json().catch(() => ({}));
    const validation = validatePipelineConfig(body);
    
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Invalid configuration', details: validation.errors },
        { status: 400 }
      );
    }

    const result = await runPipeline(validation.sanitized!);

    const response = NextResponse.json(result);
    response.headers.set('X-RateLimit-Remaining', remaining.toString());
    response.headers.set('X-Content-Type-Options', 'nosniff');
    
    return response;
  } catch (error) {
    console.error('[API] Pipeline run failed:', error);
    return NextResponse.json(
      { 
        error: 'Pipeline execution failed', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    name: 'Content Wolfy Pipeline API',
    version: '1.0.0',
    endpoints: {
      'POST /api/pipeline': 'Run the full content intelligence pipeline',
    },
    config_options: {
      scoring_threshold: 'number 0-100 (default: 65)',
      max_briefs_per_pattern: 'number 1-10 (default: 2)',
      dry_run: 'boolean (default: false)',
    },
    rate_limit: '5 requests per minute',
  });
}
