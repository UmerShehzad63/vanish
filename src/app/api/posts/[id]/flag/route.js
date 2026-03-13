import { NextResponse } from 'next/server';
import { flagPost } from '@/lib/store';

export async function POST(request, { params }) {
    const { id } = await params;
    const { session_hash, reason } = await request.json();

    if (!session_hash) {
        return NextResponse.json({ error: 'Session hash required' }, { status: 400 });
    }

    const result = flagPost(id, session_hash, reason);
    if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ flag: result }, { status: 201 });
}
