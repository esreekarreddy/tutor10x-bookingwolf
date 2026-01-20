import { NextResponse } from 'next/server';
import { getModelInfo } from '@/lib/ai-provider';

export async function GET() {
  const modelInfo = getModelInfo();
  
  return NextResponse.json({
    name: 'BookingWolf Content Intelligence System',
    version: '1.0.0',
    status: 'operational',
    ai: modelInfo,
    endpoints: {
      'GET /api/health': 'System health check',
      'GET /api/posts': 'List sample posts',
      'POST /api/pipeline': 'Run content pipeline',
      'GET /api/briefs': 'List generated briefs',
      'POST /api/briefs/:id/approve': 'Approve a brief',
      'POST /api/briefs/:id/reject': 'Reject a brief',
    },
  });
}
