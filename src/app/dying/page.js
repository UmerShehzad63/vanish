'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PostCard from '@/components/PostCard';
import BottomNav from '@/components/BottomNav';
import ComposeSheet from '@/components/ComposeSheet';
import DesktopSidebar from '@/components/DesktopSidebar';
import TrendingSidebar from '@/components/TrendingSidebar';
import { useSession } from '@/hooks/useSession';

export default function DyingPage() {
    const router = useRouter();
    const { name, ready, setName, getVote, setVote, hasFlagged, setFlagged, getHeaders } = useSession();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [composeOpen, setComposeOpen] = useState(false);

    useEffect(() => {
        if (ready && !name) router.replace('/');
    }, [ready, name, router]);

    useEffect(() => {
        const fetchDying = async () => {
            setLoading(true);
            try {
                const res = await fetch('/api/posts/dying');
                const data = await res.json();
                setPosts(data.posts || []);
            } catch { }
            setLoading(false);
        };
        fetchDying();
        const interval = setInterval(fetchDying, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handler = (e) => {
            setPosts(prev => prev.filter(p => p.id !== e.detail.postId && p.expires_at !== e.detail.expiresAt));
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

    const handleCompose = async ({ body, hashtags, flair, location }) => {
        try {
            const res = await fetch('/api/posts', { method: 'POST', headers: getHeaders(), body: JSON.stringify({ body, author_name: name, hashtags, flair, location }) });
            const data = await res.json();
            if (data.post) setComposeOpen(false);
        } catch { }
    };

    if (!ready || !name) {
        return <div className="fixed inset-0 flex items-center justify-center gradient-bg"><div className="w-6 h-6 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>;
    }

    return (
        <div className="min-h-screen bg-deep-navy">
            <div className="max-w-[1200px] mx-auto lg:grid lg:grid-cols-[240px_1fr_300px]">
                <DesktopSidebar onCompose={() => setComposeOpen(true)} />

                <div className="pb-[76px] lg:pb-0 lg:border-x lg:border-divider min-h-screen">
                    <header className="sticky top-0 z-30 bg-deep-navy/95 backdrop-blur-sm border-b border-divider">
                        <div className="max-w-[640px] mx-auto px-4 py-4">
                            <div className="flex items-center gap-3 mb-1">
                                <button onClick={() => router.push('/feed')} className="text-muted hover:text-ghost transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                                </button>
                                <h1 className="text-lg font-bold text-[#F5A623]">⏳ DYING SOON</h1>
                            </div>
                            <p className="text-xs text-muted ml-[56px]">These confessions are running out of time</p>
                        </div>
                    </header>

                    <main className="max-w-[640px] mx-auto px-4 py-4 space-y-3">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="w-8 h-8 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-sm text-muted">Finding dying confessions...</p>
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#6B6B80" strokeWidth="1.5" className="mb-6"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                                <p className="text-muted text-sm">Nothing dying yet. Everything still has time.</p>
                            </div>
                        ) : (
                            posts.map(post => (
                                <PostCard key={post.id} post={post} currentVote={getVote(post.id)} onVote={handleVote} onClick={(id) => router.push(`/post/${id}`)} onHashtagClick={(tag) => router.push(`/search?q=${encodeURIComponent(tag)}`)} onFlag={handleFlag} isFlagged={hasFlagged(post.id)} largeDying />
                            ))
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
