import { generateId } from './utils';

// --- Seed Data ---
function _seedStore(store) {
    store.posts = [];
    store.comments = [];
    
    // Deterministic PRNG to ensure Vercel cold starts produce exactly the same IDs and data
    let seed = 1337;
    const random = () => {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    
    const deterministicId = () => {
        return Math.floor(random() * Number.MAX_SAFE_INTEGER).toString(36) + 
               Math.floor(random() * Number.MAX_SAFE_INTEGER).toString(36).substring(0, 4);
    };

    const now = Date.now();
    const WEEK = 7 * 24 * 3600000;
    const ri = (min, max) => Math.floor(random() * (max - min + 1)) + min;
    const pick = arr => arr[Math.floor(random() * arr.length)];
    const names = ['ShadowPetal', 'NightMoth', 'VoidWalker', 'LostEcho', 'QuantumDust', 'MidnightInk', 'NeonRuin', 'FrostByte', 'HollowKnight', 'LunarTide', 'NullPointer', 'CyberGhost', 'EchoVibe', 'SolarFlare'];

    const templates = [
        { c: 'confession', t: 'I pretend to be happy at work but cry in my car every lunch break', h: ['work', 'mentalhealth'], ms: ['You are not alone.', 'I feel this too.', 'Hang in there.'] },
        { c: 'confession', t: 'I lied on my CV about having a degree. Been working here for 5 years.', h: ['work', 'career'], ms: ['The ultimate hustle.', 'Nobody checks anyway.', 'Keep that secret safe.'] },
        { c: 'random', t: 'Hot take: Pineapple DOES belong on pizza and you are all just following a trend.', h: ['food', 'unpopular'], ms: ['Finally someone said it!', 'Wrong. Just wrong.', 'Actually based.'] },
        { c: 'random', t: 'Corporate culture is just adult daycare with higher stakes.', h: ['work', 'funny'], ms: ['Perfect description.', 'Too real.', 'Lmao accurately put.'] },
        { c: 'relationship', t: 'I ghosted my best friend because I was too cowardly to tell them I loved them.', h: ['love', 'friendship'], ms: ['That is tough.', 'The hardest thing to do.', 'Regret is a heavy weight.'] },
        { c: 'mentalhealth', t: 'I have been in bed for 3 days and I finally got up to write this.', h: ['depression', 'progress'], ms: ['Proud of you.', 'One step at a time.', 'You got this.'] },
        { c: 'random', t: 'I said "you too" when the waiter said enjoy your meal and I still think about it at 3am.', h: ['funny', 'relatable'], ms: ['Classic.', 'The eternal pain.', 'Relatable lol.'] },
        { c: 'work', t: 'I work 2 hours a day and just got promoted. The system is a joke.', h: ['work', 'corporate'], ms: ['Legend.', 'Teach me your ways.', 'Work smarter not harder.'] },
        { c: 'random', t: 'I am 30 and I still do not know what I want to be when I grow up.', h: ['life', 'existential'], ms: ['Same here.', 'Nobody does really.', 'That is fine.'] },
        { c: 'confession', t: 'I secretly donating 20% of my salary to charity without telling my wife.', h: ['charity', 'marriage'], ms: ['Wholesome secret.', 'A bit risky but good.', 'Mad respect.'] },
        { c: 'random', t: 'The housing market is a literal scam and we are all just playing along.', h: ['society', 'money'], ms: ['Fact.', 'Preach.', 'It is so broken.'] },
        { c: 'random', t: 'I deleted all my social media and now I have too much time to think. It is scary.', h: ['mentalhealth', 'digital'], ms: ['The true detox.', 'Embrace the silence.', 'Hard but worth it.'] },
        { c: 'funny', t: 'My dog judged me for my 3am snack and frankly I deserved it.', h: ['dogs', 'funny'], ms: ['Dogs always know.', 'They are the silent judges.', 'Lmao classic.'] },
        { c: 'random', t: 'Unpopular opinion: Remote work is the best thing to happen to human productivity.', h: ['work', 'remote'], ms: ['100% agreement.', 'The office is outdated.', 'Facts.'] },
        { c: 'relationship', t: 'I still have my exes old sweater and I smell it when I am lonely. Pathetic.', h: ['love', 'sad'], ms: ['We all do it.', 'Memory is a ghost.', 'It gets easier.'] },
        { c: 'confession', t: 'I once swapped my roommates shampoo with honey. Best 3 days of my life.', h: ['prank', 'wild'], ms: ['Absolute menace.', 'Diabolical.', 'Lmao hope you didnt get caught.'] },
        { c: 'mentalhealth', t: 'Depression feels like being underwater while everyone else is breathing perfectly.', h: ['mentalhealth', 'truth'], ms: ['Perfect analogy.', 'We hear you.', 'Sending strength and love.'] },
        { c: 'random', t: 'I convinced an entire bar I was a minor celebrity to get free drinks. It worked.', h: ['wild', 'funny'], ms: ['Legend behavior.', 'The audacity is inspiring.', 'Iconic move.'] },
        { c: 'confession', t: 'I am secretly in love with my cousins fiance and I have to be at the wedding next week.', h: ['confession', 'drama'], ms: ['Movie plot territory.', 'That is heavy. Good luck.', 'Ouch, stay strong.'] },
        { c: 'random', t: 'I stole a traffic cone 4 years ago and now it is the centerpiece of my dining room.', h: ['wild', 'funny'], ms: ['Drunk decisions are the best.', 'Classic student move.', 'It is part of the family now.'] },
        { c: 'mentalhealth', t: 'Some days the mask is so heavy I forget what my actual face even feels like.', h: ['mentalhealth', 'truth'], ms: ['Deeply relatable.', 'The social fatigue is real.', 'You are seen here.'] },
        { c: 'random', t: 'I spent my entire rent money on a life-sized cut-out of Danny DeVito. No regrets.', h: ['wild', 'funny'], ms: ['Essential purchase.', 'Worth it.', 'Priority management 100.'] },
    ];

    // One unique post per template — no duplicates
    for (let i = 0; i < templates.length; i++) {
        const item = templates[i];
        // Spread posts across the last 48 hours so the "latest" feed looks varied
        const timeOffset = ri(1, 47) * 3600000 + ri(0, 59) * 60000;
        const createdAt = new Date(now - timeOffset).toISOString();
        const post = {
            id: deterministicId(),
            title: item.t,
            body: null,
            author_name: pick(names),
            hashtags: item.h,
            flair: item.c,
            location: null,
            upvotes: ri(20, 1000),
            downvotes: ri(0, 50),
            comment_count: 0,
            created_at: createdAt,
            expires_at: new Date(new Date(createdAt).getTime() + WEEK).toISOString(),
            is_flagged: false, flag_count: 0, is_hidden: false
        };

        const numComments = ri(0, 15);
        for (let j = 0; j < numComments; j++) {
            const comment = {
                id: deterministicId(),
                post_id: post.id,
                body: pick(item.ms) + (random() > 0.5 ? ' ' + pick(['Truly.', 'I agree.', 'Wow.', 'Crazy.']) : ''),
                author_name: pick(names),
                upvotes: ri(5, 50),
                downvotes: ri(0, 5),
                replies: [],
                created_at: new Date(new Date(createdAt).getTime() + ri(1, 300) * 60000).toISOString()
            };
            store.comments.push(comment);
            post.comment_count++;
        }
        store.posts.push(post);
    }
}



// --- Shared In-Memory Store (persists across all requests) ---
if (!globalThis.vanishStore) {
    globalThis.vanishStore = {
        posts: [],
        comments: [],
        flags: [],
    };
    _seedStore(globalThis.vanishStore);
}
const store = globalThis.vanishStore;

// --- SSE Event Bus ---
const sseClients = new Set();

export function addSSEClient(controller) {
    sseClients.add(controller);
}

export function removeSSEClient(controller) {
    sseClients.delete(controller);
}

function broadcast(event) {
    const data = `data: ${JSON.stringify(event)}\n\n`;
    for (const controller of sseClients) {
        try {
            controller.enqueue(new TextEncoder().encode(data));
        } catch {
            sseClients.delete(controller);
        }
    }
}

// --- Rate Limiter ---
const rateLimits = new Map();

export function checkRateLimit(sessionId, action, maxPerHour) {
    if (!sessionId) return false;
    const key = `${sessionId}:${action}`;
    const now = Date.now();
    const entry = rateLimits.get(key);
    if (!entry || now > entry.resetAt) {
        rateLimits.set(key, { count: 1, resetAt: now + 3600000 });
        return false;
    }
    if (entry.count >= maxPerHour) return true;
    entry.count++;
    return false;
}

// Clean up stale rate limit entries every 10 minutes
if (typeof setInterval !== 'undefined') {
    setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of rateLimits) {
            if (now > entry.resetAt) rateLimits.delete(key);
        }
    }, 600000);
}

// --- Auto-Deletion (every 60s) ---
if (typeof setInterval !== 'undefined') {
    setInterval(() => {
        const now = new Date();
        const expiredIds = store.posts
            .filter(p => new Date(p.expires_at) < now)
            .map(p => p.id);
        if (expiredIds.length > 0) {
            store.posts = store.posts.filter(p => !expiredIds.includes(p.id));
            store.comments = store.comments.filter(c => !expiredIds.includes(c.post_id));
            store.flags = store.flags.filter(f => !expiredIds.includes(f.post_id));
            for (const id of expiredIds) {
                broadcast({ type: 'post_expired', postId: id });
            }
        }
    }, 60000);
}

// --- Post Operations ---

export function getAllPosts() {
    const now = new Date();
    return store.posts.filter(p => new Date(p.expires_at) > now && !p.is_hidden);
}

export function getScoredPosts(page = 0, limit = 16) {
    const now = Date.now();
    const posts = getAllPosts().map(p => {
        const ageHours = (now - new Date(p.created_at).getTime()) / 3600000;
        const timeRemaining = new Date(p.expires_at).getTime() - now;
        const dyingBoost = timeRemaining < 24 * 3600000 ? 1.3 : 1.0;
        const score = ((p.upvotes - p.downvotes) / Math.pow(ageHours + 2, 1.5)) * dyingBoost;
        return { ...p, score };
    });
    posts.sort((a, b) => b.score - a.score);
    return posts.slice(page * limit, (page + 1) * limit);
}

export function getRandomRecentPosts(limit = 4, excludeIds = []) {
    const posts = getAllPosts().filter(p => !excludeIds.includes(p.id));
    const shuffled = posts.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, limit);
}

export function getDyingPosts() {
    const now = Date.now();
    return getAllPosts()
        .filter(p => {
            const remaining = new Date(p.expires_at).getTime() - now;
            return remaining > 0 && remaining < 24 * 3600000;
        })
        .sort((a, b) => new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime());
}

export function getLatestPosts(page = 0, limit = 16) {
    const posts = getAllPosts().slice().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return posts.slice(page * limit, (page + 1) * limit);
}

export function getPostById(id) {
    return store.posts.find(p => p.id === id && !p.is_hidden) || null;
}

export function createPost({ title, body = null, author_name, hashtags = [], flair = null, location = null }) {
    const now = new Date();
    const post = {
        id: generateId(),
        title,
        body,
        author_name,
        hashtags,
        flair,
        location,
        upvotes: 0,
        downvotes: 0,
        comment_count: 0,
        created_at: now.toISOString(),
        expires_at: new Date(now.getTime() + 7 * 24 * 3600000).toISOString(),
        is_flagged: false,
        flag_count: 0,
        is_hidden: false,
    };
    store.posts.unshift(post);
    broadcast({ type: 'new_post', post });
    return post;
}

export function votePost(id, direction) {
    const post = store.posts.find(p => p.id === id);
    if (!post) return null;
    if (direction === 'up') post.upvotes += 1;
    else if (direction === 'down') post.downvotes += 1;
    else if (direction === 'undo_up') post.upvotes = Math.max(0, post.upvotes - 1);
    else if (direction === 'undo_down') post.downvotes = Math.max(0, post.downvotes - 1);
    broadcast({ type: 'vote_update', postId: id, upvotes: post.upvotes, downvotes: post.downvotes });
    return post;
}

// --- Comment Operations ---

export function getComments(postId) {
    return store.comments
        .filter(c => c.post_id === postId)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export function createComment({ post_id, body, author_name }) {
    const comment = {
        id: generateId(),
        post_id,
        body,
        author_name,
        upvotes: 0,
        downvotes: 0,
        replies: [],
        created_at: new Date().toISOString(),
    };
    store.comments.push(comment);
    const post = store.posts.find(p => p.id === post_id);
    if (post) post.comment_count += 1;
    broadcast({ type: 'new_comment', postId: post_id, comment });
    return comment;
}

export function voteComment(id, direction) {
    // Search in top level comments
    let comment = store.comments.find(c => c.id === id);
    
    // If not found, search in replies
    if (!comment) {
        for (const parent of store.comments) {
            comment = parent.replies.find(r => r.id === id);
            if (comment) break;
        }
    }

    if (!comment) return null;

    if (direction === 'up') comment.upvotes += 1;
    else if (direction === 'down') comment.downvotes += 1;
    else if (direction === 'undo_up') comment.upvotes = Math.max(0, comment.upvotes - 1);
    else if (direction === 'undo_down') comment.downvotes = Math.max(0, comment.downvotes - 1);

    broadcast({ 
        type: 'comment_vote_update', 
        commentId: id, 
        upvotes: comment.upvotes, 
        downvotes: comment.downvotes 
    });
    return comment;
}

export function createReply({ comment_id, body, author_name }) {
    const parent = store.comments.find(c => c.id === comment_id);
    if (!parent) return null;

    const reply = {
        id: generateId(),
        body,
        author_name,
        upvotes: 0,
        downvotes: 0,
        created_at: new Date().toISOString(),
    };

    parent.replies.push(reply);
    
    const post = store.posts.find(p => p.id === parent.post_id);
    if (post) post.comment_count += 1;

    broadcast({ 
        type: 'new_reply', 
        postId: parent.post_id, 
        commentId: comment_id, 
        reply 
    });
    return reply;
}

// --- Flag Operations ---

export function flagPost(postId, sessionHash, reason = null) {
    const existing = store.flags.find(f => f.post_id === postId && f.session_hash === sessionHash);
    if (existing) return { error: 'Already flagged' };
    const flag = {
        id: generateId(),
        post_id: postId,
        session_hash: sessionHash,
        reason,
        created_at: new Date().toISOString(),
    };
    store.flags.push(flag);
    const post = store.posts.find(p => p.id === postId);
    if (post) {
        post.flag_count += 1;
        if (post.flag_count >= 5) {
            post.is_hidden = true;
            post.is_flagged = true;
        }
    }
    return flag;
}

// --- Search & Trending ---

export function searchPosts(query) {
    const q = query.toLowerCase().replace('#', '');
    return getAllPosts().filter(p =>
        p.title.toLowerCase().includes(q) ||
        (p.body && p.body.toLowerCase().includes(q)) ||
        p.hashtags.some(h => h.toLowerCase().includes(q)) ||
        (p.location && p.location.toLowerCase().includes(q))
    );
}

export function getTrendingHashtags(limit = 8) {
    const counts = {};
    getAllPosts().forEach(p => {
        p.hashtags.forEach(h => {
            const tag = h.toLowerCase();
            counts[tag] = (counts[tag] || 0) + 1;
        });
    });
    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([tag, count]) => ({ tag, count }));
}
