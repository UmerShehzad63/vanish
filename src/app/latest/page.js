'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import PostCard from '@/components/PostCard';
import TabBar from '@/components/TabBar';
import BottomNav from '@/components/BottomNav';
import ComposeSheet from '@/components/ComposeSheet';
import DesktopSidebar from '@/components/DesktopSidebar';
import TrendingSidebar from '@/components/TrendingSidebar';
import Toast from '@/components/Toast';
import { useSession } from '@/hooks/useSession';

export default function LatestPage() {
    const router = useRouter();
    const { name, ready, setName, getVote, setVote, hasFlagged, setFlagged, getHeaders } = useSession();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [composeOpen, setComposeOpen] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (ready && !name) router.replace('/');
    }, [ready, name, router]);

    const fetchPosts = useCallback(async (pageNum = 0, append = false) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/posts?sort=latest&page=${pageNum}`);
            const data = await res.json();
            if (append) {
                setPosts(prev => [...prev, ...data.posts]);
            } else {
                setPosts(data.posts || []);
            }
            setHasMore(data.hasMore || false);
        } catch { }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchPosts(0);
    }, [fetchPosts]);

    // Infinite scroll
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !loading && hasMore) {
                const nextPage = page + 1;
                setPage(nextPage);
                fetchPosts(nextPage, true);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [loading, hasMore, page, fetchPosts]);

    useEffect(() => {
        const handler = (e) => {
            setPosts(prev => prev.filter(p => p.id !== e.detail.postId));
        };
        window.addEventListener('post-expired', handler);
        return () => window.removeEventListener('post-expired', handler);
    }, []);

    const handleVote = async (postId, direction) => {
        const current = getVote(postId);
        let serverDirection;
        if (current === direction) {
            serverDirection = direction === 'up' ? 'undo_up' : 'undo_down';
            setVote(postId, null);
            setPosts(prev => prev.map(p => {
                if (p.id !== postId) return p;
                return direction === 'up' ? { ...p, upvotes: Math.max(0, p.upvotes - 1) } : { ...p, downvotes: Math.max(0, p.downvotes - 1) };
            }));
        } else if (current && current !== direction) {
            const undoDir = current === 'up' ? 'undo_up' : 'undo_down';
            setVote(postId, direction);
            setPosts(prev => prev.map(p => {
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
            setPosts(prev => prev.map(p => {
                if (p.id !== postId) return p;
                return direction === 'up' ? { ...p, upvotes: p.upvotes + 1 } : { ...p, downvotes: p.downvotes + 1 };
            }));
            serverDirection = direction;
        }
        try { await fetch(`/api/posts/${postId}/vote`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ direction: serverDirection }) }); } catch { }
    };

    const handleFlag = async (postId) => {
        if (hasFlagged(postId)) return;
        setFlagged(postId);
        try {
            const sessionId = sessionStorage.getItem('session_id') || '';
            await fetch(`/api/posts/${postId}/flag`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ session_hash: sessionId }) });
        } catch { }
    };

    const handleCompose = async ({ title, body, hashtags, flair, location }) => {
        try {
            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ title, body, author_name: name, hashtags, flair, location })
            });
            const data = await res.json();
            if (data.post) {
                setPosts(prev => [data.post, ...prev]);
                setComposeOpen(false);
                setToast('Posted. It vanishes in 7 days.');
                setTimeout(() => setToast(null), 3000);
            }
        } catch { }
    };

    const handleTabChange = (tab) => {
        if (tab === 'all') { router.push('/feed'); return; }
        if (tab === 'dying') { router.push('/dying'); return; }
        // 'latest' stays here
    };

    if (!ready || !name) {
        return <div className="fixed inset-0 flex items-center justify-center gradient-bg"><div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>;
    }

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-void)', overflowX: 'hidden' }}>
            {toast && <Toast message={toast} />}

            <div className="max-w-[1440px] mx-auto lg:grid" style={{ gridTemplateColumns: '220px 1fr 340px' }}>
                <DesktopSidebar onCompose={() => setComposeOpen(true)} />

                <div className="pb-[76px] lg:pb-0 min-h-screen border-divider lg:border-x">
                    <header className="sticky top-0 z-30 lg:border-b-0" style={{ background: 'rgba(10,10,20,0.97)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)' }}>
                        <div className="max-w-[640px] mx-auto px-4 py-3 flex items-center justify-between lg:hidden">
                            <h1 className="font-bebas" style={{ fontSize: 24, letterSpacing: '0.15em', color: '#E94560', textShadow: '0 0 20px rgba(233,69,96,0.3)' }}>VANISH</h1>
                        </div>
                        <div className="max-w-[640px] mx-auto px-4 pb-3">
                            <TabBar activeTab="latest" onTabChange={handleTabChange} />
                        </div>
                    </header>

                    <main className="content-inner py-4 space-y-3">
                        {loading && posts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="w-8 h-8 border-2 border-crimson border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-sm text-muted">Loading latest confessions...</p>
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#4A4A5A" strokeWidth="1" className="mb-6 opacity-60"><circle cx="12" cy="12" r="10" /><path d="M8 12s1.5 2 4 2 4-2 4-2" /><circle cx="9" cy="9" r="1" fill="#4A4A5A" /><circle cx="15" cy="9" r="1" fill="#4A4A5A" /></svg>
                                <p className="text-ghost text-xl font-medium mb-2">The void is quiet.</p>
                                <p className="text-muted text-sm mb-6">Be the first to say something true.</p>
                                <button onClick={() => setComposeOpen(true)} className="px-6 py-3 bg-crimson text-white rounded-md text-sm font-semibold hover:bg-crimson/90 transition-colors cursor-pointer">Say Something</button>
                            </div>
                        ) : (
                            <>
                                {posts.map(post => (
                                    <PostCard
                                        key={post.id}
                                        post={post}
                                        currentVote={getVote(post.id)}
                                        onVote={handleVote}
                                        onClick={(id) => router.push(`/post/${id}`)}
                                        onHashtagClick={(tag) => router.push(`/search?q=${encodeURIComponent(tag)}`)}
                                        onFlag={handleFlag}
                                        isFlagged={hasFlagged(post.id)}
                                    />
                                ))}
                                {loading && <div className="flex justify-center py-4"><div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>}
                                {!hasMore && posts.length > 0 && <p className="text-center text-sm text-muted py-4">You&apos;ve seen everything. Come back later.</p>}
                            </>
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
