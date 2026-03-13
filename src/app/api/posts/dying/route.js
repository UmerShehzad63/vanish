import { NextResponse } from 'next/server';
import { getDyingPosts } from '@/lib/store';

export async function GET() {
    const posts = getDyingPosts();
    return NextResponse.json({ posts });
}
