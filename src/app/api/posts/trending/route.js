import { NextResponse } from 'next/server';
import { getTrendingHashtags } from '@/lib/store';

export async function GET() {
    const tags = getTrendingHashtags(8);
    return NextResponse.json({ tags });
}
