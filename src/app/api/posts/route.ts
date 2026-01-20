import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import type { SourcePost } from '@/types/content-intelligence';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'sample-posts', 'posts.json');
    const content = fs.readFileSync(filePath, 'utf-8');
    const posts: SourcePost[] = JSON.parse(content);

    return NextResponse.json({
      total: posts.length,
      posts,
    });
  } catch (error) {
    console.error('[API] Failed to load posts:', error);
    return NextResponse.json(
      { error: 'Failed to load posts' },
      { status: 500 }
    );
  }
}
