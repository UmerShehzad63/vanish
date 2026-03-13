import { NextResponse } from 'next/server';
import { votePost, checkRateLimit } from '@/lib/store';

export async function POST(request, { params }) {
    const { id } = await params;
    const sessionId = request.headers.get('x-session-id');

    if (checkRateLimit(sessionId, 'vote', 100)) {
        return NextResponse.json({ error: "Slow down. You're posting too fast." }, { status: 429 });
    }

    let data;
    try {
        data = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { direction } = data;
    if (!['up', 'down', 'undo_up', 'undo_down'].includes(direction)) {
        return NextResponse.json({ error: 'Direction must be "up", "down", "undo_up", or "undo_down"' }, { status: 400 });
    }

    const post = votePost(id, direction);
    if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ upvotes: post.upvotes, downvotes: post.downvotes });
}
