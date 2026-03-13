import { NextResponse } from 'next/server';
import { getComments, createComment, checkRateLimit } from '@/lib/store';

export async function GET(request, { params }) {
    const { id } = await params;
    const comments = getComments(id);
    return NextResponse.json({ comments });
}

export async function POST(request, { params }) {
    const { id } = await params;
    const sessionId = request.headers.get('x-session-id');

    if (checkRateLimit(sessionId, 'comment', 30)) {
        return NextResponse.json({ error: "Slow down. You're posting too fast." }, { status: 429 });
    }

    let data;
    try {
        data = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { body, author_name } = data;

    if (!body || typeof body !== 'string' || body.trim().length === 0) {
        return NextResponse.json({ error: 'Comment body is required' }, { status: 400 });
    }
    if (body.trim().length > 300) {
        return NextResponse.json({ error: 'Comment must be 300 characters or less' }, { status: 400 });
    }
    if (!author_name || typeof author_name !== 'string' || author_name.trim().length === 0) {
        return NextResponse.json({ error: 'Author name is required' }, { status: 400 });
    }

    const comment = createComment({ post_id: id, body: body.trim(), author_name: author_name.trim() });
    return NextResponse.json({ comment }, { status: 201 });
}
