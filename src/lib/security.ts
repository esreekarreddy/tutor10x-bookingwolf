import { NextRequest, NextResponse } from 'next/server';

const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_REQUESTS = 10;
const requestCounts = new Map<string, { count: number; resetTime: number }>();

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'anonymous';
  return ip;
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

function sanitizeInput(obj: unknown): unknown {
  if (typeof obj === 'string') {
    return obj.slice(0, 10000).replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  }
  if (Array.isArray(obj)) {
    return obj.slice(0, 100).map(sanitizeInput);
  }
  if (obj && typeof obj === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof key === 'string' && key.length < 100) {
        sanitized[key] = sanitizeInput(value);
      }
    }
    return sanitized;
  }
  return obj;
}

export function withSecurity<T>(
  handler: (request: NextRequest, body?: T) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const ip = getClientIP(request);
    const { allowed, remaining } = checkRateLimit(ip);
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Remaining': '0',
            'Retry-After': '60',
          }
        }
      );
    }

    let body: T | undefined;
    if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
      try {
        const rawBody = await request.json();
        body = sanitizeInput(rawBody) as T;
      } catch {
        body = undefined;
      }
    }

    const response = await handler(request, body);
    
    response.headers.set('X-RateLimit-Remaining', remaining.toString());
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    
    return response;
  };
}

export function validatePipelineConfig(config: unknown): {
  valid: boolean;
  errors: string[];
  sanitized?: {
    source: 'json';
    scoring_threshold: number;
    max_briefs_per_pattern: number;
    dry_run: boolean;
  };
} {
  const errors: string[] = [];
  
  if (config && typeof config !== 'object') {
    return { valid: false, errors: ['Config must be an object'] };
  }

  const cfg = (config || {}) as Record<string, unknown>;

  const threshold = cfg.scoring_threshold;
  if (threshold !== undefined && (typeof threshold !== 'number' || threshold < 0 || threshold > 100)) {
    errors.push('scoring_threshold must be a number between 0 and 100');
  }

  const maxBriefs = cfg.max_briefs_per_pattern;
  if (maxBriefs !== undefined && (typeof maxBriefs !== 'number' || maxBriefs < 1 || maxBriefs > 10)) {
    errors.push('max_briefs_per_pattern must be a number between 1 and 10');
  }

  const dryRun = cfg.dry_run;
  if (dryRun !== undefined && typeof dryRun !== 'boolean') {
    errors.push('dry_run must be a boolean');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      source: 'json',
      scoring_threshold: (threshold as number) || 65,
      max_briefs_per_pattern: (maxBriefs as number) || 2,
      dry_run: (dryRun as boolean) || false,
    },
  };
}
