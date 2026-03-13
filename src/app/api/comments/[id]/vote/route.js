import { NextResponse } from 'next/server';
import { voteComment } from '@/lib/store';

export async function POST(request, { params }) {
    const { id } = await params;
    let data;
    try {
        data = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { direction } = data;
    if (!['up', 'down', 'undo_up', 'undo_down'].includes(direction)) {
        return NextResponse.json({ error: 'Invalid vote direction' }, { status: 400 });
    }

    const comment = voteComment(id, direction);
    if (!comment) {
        return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json({ comment });
}
