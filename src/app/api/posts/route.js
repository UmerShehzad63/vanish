import { NextResponse } from 'next/server';
import { getScoredPosts, getRandomRecentPosts, getLatestPosts, createPost, searchPosts, checkRateLimit } from '@/lib/store';
import { FLAIRS } from '@/lib/utils';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '0');
    const sort = searchParams.get('sort');
    const query = searchParams.get('q');

    if (query) {
        const results = searchPosts(query);
        return NextResponse.json({ posts: results });
    }

    if (sort === 'random') {
        const excludeRaw = searchParams.get('exclude') || '';
        const excludeIds = excludeRaw ? excludeRaw.split(',') : [];
        const posts = getRandomRecentPosts(4, excludeIds);
        return NextResponse.json({ posts });
    }

    if (sort === 'latest') {
        const posts = getLatestPosts(page, 16);
        return NextResponse.json({ posts, page, hasMore: posts.length === 16 });
    }

    const topPosts = getScoredPosts(page, 16);
    const excludeIds = topPosts.map(p => p.id);
    const randomPosts = getRandomRecentPosts(4, excludeIds);

    const feed = [];
    let rIdx = 0;
    for (let i = 0; i < topPosts.length; i++) {
        feed.push(topPosts[i]);
        if ((i + 1) % 5 === 0 && rIdx < randomPosts.length) {
            feed.push({ ...randomPosts[rIdx], _injected: true });
            rIdx++;
        }
    }

    return NextResponse.json({ posts: feed, page, hasMore: topPosts.length === 16 });
}

export async function POST(request) {
    try {
        const sessionId = request.headers.get('x-session-id');
        if (checkRateLimit(sessionId, 'post', 10)) {
            return NextResponse.json({ error: "Slow down. You're posting too fast." }, { status: 429 });
        }

        const data = await request.json();
        const { title, body, author_name, hashtags = [], flair = null, location = null } = data;

        if (!title || typeof title !== 'string' || title.trim().length === 0) {
            return NextResponse.json({ error: 'Post title is required' }, { status: 400 });
        }
        if (title.trim().length > 150) {
            return NextResponse.json({ error: 'Post title must be 150 characters or less' }, { status: 400 });
        }
        if (body && typeof body === 'string' && body.trim().length > 500) {
            return NextResponse.json({ error: 'Post body must be 500 characters or less' }, { status: 400 });
        }
        if (!author_name || typeof author_name !== 'string' || author_name.trim().length === 0) {
            return NextResponse.json({ error: 'Author name is required' }, { status: 400 });
        }
        if (author_name.trim().length > 30) {
            return NextResponse.json({ error: 'Author name must be 30 characters or less' }, { status: 400 });
        }
        if (!Array.isArray(hashtags) || hashtags.length > 5) {
            return NextResponse.json({ error: 'Maximum 5 hashtags allowed' }, { status: 400 });
        }
        if (flair && !FLAIRS.includes(flair)) {
            return NextResponse.json({ error: 'Invalid flair' }, { status: 400 });
        }
        if (location && location.length > 100) {
            return NextResponse.json({ error: 'Location must be 100 characters or less' }, { status: 400 });
        }

        const post = createPost({
            title: title.trim(),
            body: body ? body.trim() : null,
            author_name: author_name.trim(),
            hashtags: hashtags.map(h => String(h).toLowerCase().slice(0, 30)),
            flair,
            location: location ? location.trim() : null,
        });
        return NextResponse.json({ post }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
}
