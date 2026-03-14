'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import PostCard from '@/components/PostCard';
import TabBar from '@/components/TabBar';
import BottomNav from '@/components/BottomNav';
import ComposeSheet from '@/components/ComposeSheet';
import NameEntry from '@/components/NameEntry';
import DesktopSidebar from '@/components/DesktopSidebar';
import TrendingSidebar from '@/components/TrendingSidebar';
import Toast from '@/components/Toast';
import { useSession } from '@/hooks/useSession';

export default function FeedPage() {
    const router = useRouter();
    const { name, ready, setName, getVote, setVote, hasVoted, hasFlagged, setFlagged, getHeaders } = useSession();
    const [posts, setPosts] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [composeOpen, setComposeOpen] = useState(false);
    const [showNamePrompt, setShowNamePrompt] = useState(false);
    const [toast, setToast] = useState(null);
    const [newPostsBanner, setNewPostsBanner] = useState([]);
    const sseRef = useRef(null);

    useEffect(() => {
        if (ready && !name) router.replace('/');
    }, [ready, name, router]);

    const fetchPosts = useCallback(async (pageNum = 0, append = false) => {
        setLoading(true);
        try {
            let url = '/api/posts?page=' + pageNum;
            if (activeTab === 'dying') {
                url = '/api/posts/dying';
            } else if (activeTab === 'latest') {
                url = '/api/posts?sort=latest&page=' + pageNum;
            }
            const res = await fetch(url);
            const data = await res.json();
            if (append) {
                setPosts(prev => [...prev, ...data.posts]);
            } else {
                setPosts(data.posts || []);
            }
            setHasMore(data.hasMore || false);
        } catch (e) {
            console.error('Failed to fetch posts:', e);
        }
        setLoading(false);
    }, [activeTab]);

    useEffect(() => {
        setPage(0);
        fetchPosts(0);
    }, [fetchPosts]);

    // SSE for real-time updates
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const es = new EventSource('/api/stream');
        sseRef.current = es;
        es.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'new_post') {
                    setNewPostsBanner(prev => [data.post, ...prev]);
                } else if (data.type === 'vote_update') {
                    setPosts(prev => prev.map(p =>
                        p.id === data.postId ? { ...p, upvotes: data.upvotes, downvotes: data.downvotes } : p
                    ));
                } else if (data.type === 'post_expired') {
                    setPosts(prev => prev.filter(p => p.id !== data.postId));
                    setNewPostsBanner(prev => prev.filter(p => p.id !== data.postId));
                } else if (data.type === 'new_comment') {
                    setPosts(prev => prev.map(p =>
                        p.id === data.postId ? { ...p, comment_count: p.comment_count + 1 } : p
                    ));
                }
            } catch { }
        };
        return () => es.close();
    }, []);

    // Infinite scroll
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !loading && hasMore && (activeTab === 'all' || activeTab === 'latest')) {
                const nextPage = page + 1;
                setPage(nextPage);
                fetchPosts(nextPage, true);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [loading, hasMore, page, fetchPosts, activeTab]);

    // Listen for client-side post-expired events
    useEffect(() => {
        const handler = (e) => {
            setPosts(prev => prev.filter(p => p.id !== e.detail.postId && p.expires_at !== e.detail.expiresAt));
        };
        window.addEventListener('post-expired', handler);
        return () => window.removeEventListener('post-expired', handler);
    }, []);

    const loadNewPosts = () => {
        setPosts(prev => [...newPostsBanner, ...prev]);
        setNewPostsBanner([]);
    };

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
                let updated = { ...p };
                if (current === 'up') updated.upvotes = Math.max(0, updated.upvotes - 1);
                else updated.downvotes = Math.max(0, updated.downvotes - 1);
                if (direction === 'up') updated.upvotes += 1;
                else updated.downvotes += 1;
                return updated;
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
        try {
            await fetch(`/api/posts/${postId}/vote`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ direction: serverDirection }) });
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

    const handleFlag = async (postId) => {
        if (hasFlagged(postId)) return;
        setFlagged(postId);
        try {
            const sessionId = sessionStorage.getItem('session_id') || '';
            await fetch(`/api/posts/${postId}/flag`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ session_hash: sessionId }) });
        } catch { }
    };

    const handleTabChange = (tab) => {
        if (tab === 'dying') { router.push('/dying'); return; }
        if (tab === 'latest') { router.push('/latest'); return; }
        setActiveTab(tab);
    };

    const handleChangeName = () => { setShowNamePrompt(true); setComposeOpen(false); };

    if (!ready || !name) {
        return <div className="fixed inset-0 flex items-center justify-center gradient-bg"><div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>;
    }

    const EmptyState = ({ isFiltered = false, onCompose: onComposeClick }) => (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            {isFiltered ? (
                <>
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#6B6B80" strokeWidth="1.5" className="mb-6"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                    <p className="text-muted text-sm">
                        {activeTab === 'latest' ? 'No posts yet. Be the first!' : 'Nothing dying yet. Everything still has time.'}
                    </p>
                </>
            ) : (
                <>
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#4A4A5A" strokeWidth="1" className="mb-6 opacity-60"><circle cx="12" cy="12" r="10" /><path d="M8 12s1.5 2 4 2 4-2 4-2" /><circle cx="9" cy="9" r="1" fill="#4A4A5A" /><circle cx="15" cy="9" r="1" fill="#4A4A5A" /></svg>
                    <p className="text-ghost text-xl font-medium mb-2">The void is quiet.</p>
                    <p className="text-muted text-sm mb-6">Be the first to say something true.</p>
                    <button onClick={onComposeClick} className="px-6 py-3 bg-crimson text-white rounded-md text-sm font-semibold hover:bg-crimson/90 transition-colors cursor-pointer">Say Something</button>
                </>
            )}
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-void)', overflowX: 'hidden' }}>
            {toast && <Toast message={toast} />}

            <div className="max-w-[1440px] mx-auto lg:grid" style={{ gridTemplateColumns: '220px 1fr 340px' }}>
                {/* Left sidebar — desktop only */}
                <DesktopSidebar onCompose={() => setComposeOpen(true)} />

                {/* Center column */}
                <div className="pb-[76px] lg:pb-0 min-h-screen border-divider lg:border-x">
                    {/* Header — mobile/tablet */}
                    <header className="sticky top-0 z-30 lg:border-b-0" style={{ background: 'rgba(10,10,20,0.97)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)' }}>
                        <div className="max-w-[640px] mx-auto px-4 py-3 flex items-center justify-between lg:hidden">
                            <h1 className="font-bebas" style={{ fontSize: 24, letterSpacing: '0.15em', color: '#E94560', textShadow: '0 0 20px rgba(233,69,96,0.3)' }}>VANISH</h1>
                        </div>
                        <div className="max-w-[640px] mx-auto px-4 pb-3">
                            <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
                        </div>
                    </header>

                    {/* New posts banner */}
                    {newPostsBanner.length > 0 && (
                        <div className="max-w-[640px] mx-auto px-4 pt-2">
                            <button onClick={loadNewPosts} className="w-full py-2.5 bg-crimson/10 text-crimson text-sm font-medium rounded-md hover:bg-crimson/20 transition-colors cursor-pointer border border-crimson/20">
                                {newPostsBanner.length} new post{newPostsBanner.length > 1 ? 's' : ''} — tap to load
                            </button>
                        </div>
                    )}

                    {/* Feed */}
                    <main className="content-inner py-4 space-y-3">
                        {loading && posts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="w-8 h-8 border-2 border-crimson border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-sm text-muted">Loading confessions...</p>
                            </div>
                        ) : posts.length === 0 ? (
                            <EmptyState onCompose={() => setComposeOpen(true)} />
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

                {/* Right sidebar — desktop only */}
                <TrendingSidebar onCompose={() => setComposeOpen(true)} />
            </div>

            {/* Bottom Nav — mobile/tablet only (hidden on lg via component CSS) */}
            <BottomNav onCompose={() => setComposeOpen(true)} />
            <ComposeSheet isOpen={composeOpen} onClose={() => setComposeOpen(false)} onSubmit={handleCompose} sessionName={name} onChangeName={handleChangeName} />
            {showNamePrompt && <div className="fixed inset-0 z-[60]"><NameEntry onSubmit={(n) => { setName(n); setShowNamePrompt(false); }} /></div>}
        </div>
    );
}
