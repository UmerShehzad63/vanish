'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PostCard from '@/components/PostCard';
import BottomNav from '@/components/BottomNav';
import ComposeSheet from '@/components/ComposeSheet';
import DesktopSidebar from '@/components/DesktopSidebar';
import TrendingSidebar from '@/components/TrendingSidebar';
import { useSession } from '@/hooks/useSession';

function SearchContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { name, ready, getVote, setVote, hasFlagged, setFlagged, getHeaders } = useSession();
    const [query, setQuery] = useState(searchParams.get('q') || '');
    const [results, setResults] = useState([]);
    const [trending, setTrending] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [composeOpen, setComposeOpen] = useState(false);

    useEffect(() => {
        if (ready && !name) router.replace('/');
    }, [ready, name, router]);

    useEffect(() => {
        fetch('/api/posts/trending').then(r => r.json()).then(d => setTrending(d.tags || [])).catch(() => { });
    }, []);

    useEffect(() => {
        const q = searchParams.get('q');
        if (q) { setQuery(q); doSearch(q); }
    }, [searchParams]);

    const doSearch = async (q) => {
        if (!q.trim()) return;
        setLoading(true); setSearched(true);
        try {
            const res = await fetch(`/api/posts?q=${encodeURIComponent(q.trim())}`);
            const data = await res.json();
            setResults(data.posts || []);
        } catch { }
        setLoading(false);
    };

    const handleVote = async (postId, direction) => {
        const current = getVote(postId);
        let serverDirection;
        if (current === direction) {
            serverDirection = direction === 'up' ? 'undo_up' : 'undo_down';
            setVote(postId, null);
            setResults(prev => prev.map(p => {
                if (p.id !== postId) return p;
                return direction === 'up' ? { ...p, upvotes: Math.max(0, p.upvotes - 1) } : { ...p, downvotes: Math.max(0, p.downvotes - 1) };
            }));
        } else if (current && current !== direction) {
            const undoDir = current === 'up' ? 'undo_up' : 'undo_down';
            setVote(postId, direction);
            setResults(prev => prev.map(p => {
                if (p.id !== postId) return p;
                let u = { ...p };
                if (current === 'up') u.upvotes = Math.max(0, u.upvotes - 1); else u.downvotes = Math.max(0, u.downvotes - 1);
                if (direction === 'up') u.upvotes += 1; else u.downvotes += 1;
                return u;
            }));
            await fetch(`/api/posts/${postId}/vote`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ direction: undoDir }) }).catch(() => { });
            serverDirection = direction;
        } else {
            setVote(postId, direction);
            setResults(prev => prev.map(p => {
                if (p.id !== postId) return p;
                return direction === 'up' ? { ...p, upvotes: p.upvotes + 1 } : { ...p, downvotes: p.downvotes + 1 };
            }));
            serverDirection = direction;
        }
        try { await fetch(`/api/posts/${postId}/vote`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ direction: serverDirection }) }); } catch { }
    };

    const handleFlag = async (postId) => {
        if (hasFlagged(postId)) return; setFlagged(postId);
        try { await fetch(`/api/posts/${postId}/flag`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ session_hash: sessionStorage.getItem('session_id') || '' }) }); } catch { }
    };

    const handleCompose = async ({ body, hashtags, flair, location }) => {
        try {
            const res = await fetch('/api/posts', { method: 'POST', headers: getHeaders(), body: JSON.stringify({ body, author_name: name, hashtags, flair, location }) });
            const data = await res.json();
            if (data.post) setComposeOpen(false);
        } catch { }
    };

    if (!ready || !name) return <div className="fixed inset-0 flex items-center justify-center gradient-bg"><div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>;

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-void)' }}>
            <div className="max-w-[1440px] mx-auto lg:grid" style={{ gridTemplateColumns: '220px 1fr 340px' }}>
                <DesktopSidebar onCompose={() => setComposeOpen(true)} />
                <div className="pb-[76px] lg:pb-0 lg:border-x lg:border-divider min-h-screen">

                    {/* Sticky Header */}
                    <header className="sticky top-0 z-30 border-b border-divider" style={{ background: 'rgba(10,10,20,0.97)', backdropFilter: 'blur(16px)' }}>
                        <div className="max-w-[640px] mx-auto px-8 pt-5 pb-4">
                            {/* Title row */}
                            <div className="flex items-center gap-3 mb-5">
                                <button
                                    onClick={() => router.push('/feed')}
                                    className="cursor-pointer flex items-center justify-center transition-all hover:scale-110"
                                    style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', color: 'var(--text-3)' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                                </button>
                                <h1 className="font-bebas" style={{ fontSize: 22, letterSpacing: '0.15em', color: 'var(--text-1)' }}>SEARCH</h1>
                            </div>

                            {/* Search bar */}
                            <form onSubmit={(e) => { e.preventDefault(); doSearch(query); }}>
                                <div className="relative flex items-center">
                                    <span className="absolute left-4 pointer-events-none" style={{ color: 'var(--text-3)' }}>
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                                    </span>
                                    <input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search hashtags, confessions, topics…"
                                        style={{
                                            width: '100%',
                                            paddingLeft: 44,
                                            paddingRight: query ? 110 : 16,
                                            paddingTop: 13,
                                            paddingBottom: 13,
                                            background: 'rgba(255,255,255,0.04)',
                                            border: '1px solid var(--border)',
                                            borderRadius: 12,
                                            color: 'var(--text-1)',
                                            fontSize: 14,
                                            outline: 'none',
                                            transition: 'border-color 0.2s, box-shadow 0.2s',
                                        }}
                                        onFocus={e => { e.currentTarget.style.borderColor = '#E94560'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(233,69,96,0.12)'; }}
                                        onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                                    />
                                    {query && (
                                        <button
                                            type="submit"
                                            className="cursor-pointer font-semibold transition-all"
                                            style={{
                                                position: 'absolute',
                                                right: 6,
                                                paddingLeft: 16,
                                                paddingRight: 16,
                                                paddingTop: 7,
                                                paddingBottom: 7,
                                                background: 'linear-gradient(135deg, #E94560, #C73652)',
                                                color: 'white',
                                                borderRadius: 8,
                                                fontSize: 13,
                                            }}
                                        >
                                            Search
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </header>

                    {/* Main content */}
                    <main className="max-w-[640px] mx-auto px-8 py-10">

                        {/* Trending section */}
                        {!searched && trending.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                                <div className="flex items-center gap-3">
                                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                                        Trending
                                    </span>
                                    <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                                    <span style={{ fontSize: 11, color: 'var(--text-3)' }}>🔥 right now</span>
                                </div>
                                <div className="flex flex-wrap gap-4">
                                    {trending.map(({ tag, count }, i) => (
                                        <button
                                            key={tag}
                                            onClick={() => { setQuery(tag); doSearch(tag); }}
                                            className="cursor-pointer transition-all"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                padding: '10px 16px',
                                                background: i < 3 ? 'rgba(233,69,96,0.12)' : 'rgba(255,255,255,0.04)',
                                                border: `1px solid ${i < 3 ? 'rgba(233,69,96,0.25)' : 'var(--border)'}`,
                                                borderRadius: 999,
                                                color: i < 3 ? '#E94560' : 'var(--text-2)',
                                                fontSize: 13,
                                                fontWeight: 500,
                                            }}
                                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(233,69,96,0.18)'; e.currentTarget.style.borderColor = 'rgba(233,69,96,0.4)'; e.currentTarget.style.color = '#E94560'; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = i < 3 ? 'rgba(233,69,96,0.12)' : 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = i < 3 ? 'rgba(233,69,96,0.25)' : 'var(--border)'; e.currentTarget.style.color = i < 3 ? '#E94560' : 'var(--text-2)'; }}
                                        >
                                            <span>#{tag}</span>
                                            <span style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 999, padding: '1px 7px', fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>{count}</span>
                                        </button>
                                    ))}
                                </div>

                                {/* Hint */}
                                <p style={{ fontSize: 12, color: 'var(--text-3)', textAlign: 'center' }}>
                                    Type a #hashtag above or tap a trending topic to explore
                                </p>
                            </div>
                        )}

                        {/* Results */}
                        {searched && (
                            <div>
                                {loading ? (
                                    <div className="flex flex-col items-center py-16">
                                        <div className="w-8 h-8 border-2 border-crimson border-t-transparent rounded-full animate-spin mb-4" />
                                        <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Searching the void…</p>
                                    </div>
                                ) : results.length === 0 ? (
                                    <div className="text-center py-16">
                                        <p style={{ fontSize: 40, marginBottom: 12 }}>🔍</p>
                                        <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Nothing found</p>
                                        <p style={{ fontSize: 13, color: 'var(--text-3)' }}>No posts match &quot;{query}&quot;</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-3 mb-5">
                                            <p style={{ fontSize: 13, color: 'var(--text-3)' }}>
                                                <span style={{ color: '#E94560', fontWeight: 700 }}>#{query}</span>
                                                <span style={{ marginLeft: 8 }}>— {results.length} post{results.length !== 1 ? 's' : ''}</span>
                                            </p>
                                            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                                        </div>
                                        <div className="space-y-3">
                                            {results.map(post => (
                                                <PostCard
                                                    key={post.id}
                                                    post={post}
                                                    currentVote={getVote(post.id)}
                                                    onVote={handleVote}
                                                    onClick={(id) => router.push(`/post/${id}`)}
                                                    onHashtagClick={(tag) => { setQuery(tag); doSearch(tag); }}
                                                    onFlag={handleFlag}
                                                    isFlagged={hasFlagged(post.id)}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </main>
                </div>
                <TrendingSidebar onCompose={() => setComposeOpen(true)} />
            </div>
            <BottomNav onCompose={() => setComposeOpen(true)} />
            <ComposeSheet isOpen={composeOpen} onClose={() => setComposeOpen(false)} onSubmit={handleCompose} sessionName={name} onChangeName={() => { }} />
        </div>
    );
}

export default function SearchPage() {
    return <Suspense fallback={<div className="fixed inset-0 flex items-center justify-center gradient-bg"><div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>}><SearchContent /></Suspense>;
}
