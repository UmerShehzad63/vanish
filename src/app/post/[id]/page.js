'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import PostCard from '@/components/PostCard';
import CommentCard from '@/components/CommentCard';
import { useSession } from '@/hooks/useSession';
import DesktopSidebar from '@/components/DesktopSidebar';
import TrendingSidebar from '@/components/TrendingSidebar';
import ComposeSheet from '@/components/ComposeSheet';
import Toast from '@/components/Toast';
import CountdownTimer from '@/components/CountdownTimer';

export default function PostDetailPage() {
    const router = useRouter();
    const params = useParams();
    const { name, ready, setName, getVote, setVote, hasFlagged, setFlagged, getHeaders } = useSession();
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [composeOpen, setComposeOpen] = useState(false);
    const [showNamePrompt, setShowNamePrompt] = useState(false);
    const [toast, setToast] = useState(null);
    const commentInputRef = useRef(null);

    useEffect(() => {
        if (ready && !name) router.replace('/');
    }, [ready, name, router]);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const [postRes, commentsRes] = await Promise.all([
                    fetch(`/api/posts/${params.id}`),
                    fetch(`/api/posts/${params.id}/comments`),
                ]);
                const postData = await postRes.json();
                const commentsData = await commentsRes.json();
                if (postData.post) setPost(postData.post);
                if (commentsData.comments) setComments(commentsData.comments);
            } catch { }
            setLoading(false);
        };
        if (params.id) fetchPost();
    }, [params.id]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const es = new EventSource('/api/stream');
        es.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'vote_update' && data.postId === params.id) {
                    setPost(prev => prev ? { ...prev, upvotes: data.upvotes, downvotes: data.downvotes } : null);
                } else if (data.type === 'new_comment' && data.postId === params.id) {
                    setComments(prev => {
                        if (prev.some(c => c.id === data.comment.id)) return prev;
                        return [...prev, data.comment];
                    });
                    setPost(prev => prev ? { ...prev, comment_count: prev.comment_count + 1 } : null);
                } else if (data.type === 'post_expired' && data.postId === params.id) {
                    setPost(null);
                }
            } catch { }
        };
        return () => es.close();
    }, [params.id]);

    const handleVote = async (postId, direction) => {
        const current = getVote(postId);
        let serverDirection;
        if (current === direction) {
            serverDirection = direction === 'up' ? 'undo_up' : 'undo_down';
            setVote(postId, null);
            setPost(prev => prev ? (direction === 'up' ? { ...prev, upvotes: Math.max(0, prev.upvotes - 1) } : { ...prev, downvotes: Math.max(0, prev.downvotes - 1) }) : null);
        } else if (current && current !== direction) {
            const undoDir = current === 'up' ? 'undo_up' : 'undo_down';
            setVote(postId, direction);
            setPost(prev => {
                if (!prev) return null;
                let u = { ...prev };
                if (current === 'up') u.upvotes = Math.max(0, u.upvotes - 1); else u.downvotes = Math.max(0, u.downvotes - 1);
                if (direction === 'up') u.upvotes += 1; else u.downvotes += 1;
                return u;
            });
            await fetch(`/api/posts/${postId}/vote`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ direction: undoDir }) }).catch(() => { });
            serverDirection = direction;
        } else {
            setVote(postId, direction);
            setPost(prev => prev ? (direction === 'up' ? { ...prev, upvotes: prev.upvotes + 1 } : { ...prev, downvotes: prev.downvotes + 1 }) : null);
            serverDirection = direction;
        }
        try { await fetch(`/api/posts/${postId}/vote`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ direction: serverDirection }) }); } catch { }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || submitting) return;
        setSubmitting(true);
        try {
            const res = await fetch(`/api/posts/${params.id}/comments`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ body: commentText.trim(), author_name: name }) });
            const data = await res.json();
            if (data.comment) {
                setComments(prev => [...prev, data.comment]);
                setPost(prev => prev ? { ...prev, comment_count: prev.comment_count + 1 } : null);
                setCommentText('');
            }
        } catch { }
        setSubmitting(false);
    };

    const handleCommentVote = async (commentId, direction) => {
        const votes = JSON.parse(sessionStorage.getItem('comment_votes') || '{}');
        const current = votes[commentId];
        let serverDirection = direction;

        try {
            if (current === direction) {
                serverDirection = direction === 'up' ? 'undo_up' : 'undo_down';
                delete votes[commentId];
            } else if (current && current !== direction) {
                const undoDir = current === 'up' ? 'undo_up' : 'undo_down';
                await fetch(`/api/comments/${commentId}/vote`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ direction: undoDir })
                });
                votes[commentId] = direction;
            } else {
                votes[commentId] = direction;
            }

            sessionStorage.setItem('comment_votes', JSON.stringify(votes));

            const res = await fetch(`/api/comments/${commentId}/vote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ direction: serverDirection })
            });

            if (res.ok) {
                const cRes = await fetch(`/api/posts/${params.id}/comments`);
                const cData = await cRes.json();
                if (cData.comments) setComments(cData.comments);
            }
        } catch (err) {
            console.error('Failed to vote on comment', err);
        }
    };

    const handleReply = async (commentId, body) => {
        try {
            const res = await fetch(`/api/comments/${commentId}/reply`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-session-id': sessionStorage.getItem('session_id') || 'anonymous'
                },
                body: JSON.stringify({ body, author_name: name })
            });
            if (res.ok) {
                const cRes = await fetch(`/api/posts/${params.id}/comments`);
                const cData = await cRes.json();
                if (cData.comments) setComments(cData.comments);
                setToast('Reply posted!');
                setTimeout(() => setToast(null), 3000);
            } else {
                const errData = await res.json();
                setToast(errData.error || 'Failed to reply');
                setTimeout(() => setToast(null), 3000);
            }
        } catch (err) {
            console.error('Failed to reply', err);
        }
    };

    const handleFlag = async (postId) => {
        if (hasFlagged(postId)) return;
        setFlagged(postId);
        try {
            const sessionId = sessionStorage.getItem('session_id') || '';
            await fetch(`/api/posts/${postId}/flag`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ session_hash: sessionId }) });
        } catch { }
    };

    if (loading || !ready) {
        return <div className="fixed inset-0 flex items-center justify-center bg-[#0A0E1A]"><div className="w-8 h-8 border-2 border-crimson border-t-transparent rounded-full animate-spin" /></div>;
    }

    if (!post) {
        return (
            <div className="min-h-screen bg-[#0A0E1A] flex items-center justify-center px-4">
                <div className="text-center p-8 glass-card max-w-sm">
                    <p className="text-4xl mb-4">💨</p>
                    <p className="text-[#8888AA] text-[15px] mb-6 font-medium">This confession has vanished into the void.</p>
                    <button onClick={() => router.push('/feed')} className="btn-primary w-full text-sm uppercase tracking-wider font-bold">Back to feed</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0E1A] overflow-x-hidden">
            {toast && <Toast message={toast} />}

            <div className="max-w-[1440px] mx-auto lg:grid lg:grid-cols-[240px_1fr_340px] lg:gap-0 min-h-screen">
                {/* Left sidebar — desktop only */}
                <DesktopSidebar onCompose={() => setComposeOpen(true)} />

                {/* Center column */}
                <div className="flex flex-col min-h-screen lg:border-x lg:border-divider relative bg-[#0A0E1A] overflow-visible center-col">
                    {/* Header bar */}
                    <div className="post-detail-header">
                          <button onClick={() => router.back()} className="text-[14px] text-[#8888AA] font-medium hover:text-white transition-colors cursor-pointer flex items-center gap-2">
                            <span>←</span><span>Back</span>
                        </button>
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-[#8888AA] tracking-wider uppercase">Vanish In:</span>
                            <CountdownTimer expiresAt={post.expires_at} large />
                        </div>
                    </div>

                    <main className="flex-1 pb-[120px] px-4 md:px-8 py-6 overflow-visible">
                        <PostCard
                            post={post}
                            currentVote={getVote(post.id)}
                            onVote={handleVote}
                            onHashtagClick={(tag) => router.push(`/search?q=${encodeURIComponent(tag)}`)}
                            onFlag={handleFlag}
                            isFlagged={hasFlagged(post.id)}
                            fullContent={true}
                        />

                        {/* Comments Section */}
                        <div style={{ marginTop: 28 }}>
                            <h2 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8888AA', padding: '0 4px', marginBottom: 16 }}>
                                Comments ({comments.length})
                            </h2>

                            {comments.length === 0 ? (
                                <div style={{ padding: '48px 0', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px dashed rgba(255,255,255,0.08)' }}>
                                    <p style={{ fontSize: 14, color: '#55556A' }}>No comments yet. Be the first to respond.</p>
                                </div>
                            ) : (
                                <div style={{ paddingBottom: 100 }}>
                                    {comments.map(c => (
                                        <CommentCard 
                                            key={c.id} 
                                            comment={c} 
                                            onVote={handleCommentVote}
                                            onReply={handleReply}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </main>

                    {/* Sticky Comment Composer */}
                    <div className="comment-bar-outer">
                        <div className="comment-bar-inner">
                            <div className="comment-avatar">
                                {name?.charAt(0).toUpperCase()}
                            </div>
                            <form onSubmit={handleComment} className="comment-input-wrap" style={{ flex: 1 }}>
                                <input
                                    ref={commentInputRef}
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value.slice(0, 300))}
                                    placeholder="Write a comment..."
                                    maxLength={300}
                                    className="comment-input-field"
                                    style={{ outline: 'none' }}
                                />
                                <button
                                    type="submit"
                                    disabled={!commentText.trim() || submitting}
                                    className="comment-send-btn"
                                >
                                    {submitting ? '...' : 'Send'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Right sidebar — desktop only */}
                <TrendingSidebar onCompose={() => setComposeOpen(true)} />
            </div>

            <ComposeSheet
                isOpen={composeOpen}
                onClose={() => setComposeOpen(false)}
                onSubmit={async (p) => {
                    const res = await fetch('/api/posts', { method: 'POST', headers: getHeaders(), body: JSON.stringify({ ...p, author_name: name }) });
                    const data = await res.json();
                    if (data.post) {
                        setComposeOpen(false);
                        setToast('Posted. It vanishes in 7 days.');
                        setTimeout(() => setToast(null), 3000);
                        router.push('/feed');
                    }
                }}
                sessionName={name}
                onChangeName={() => { setShowNamePrompt(true); setComposeOpen(false); }}
            />
            {showNamePrompt && <div className="fixed inset-0 z-[110]"><NameEntry onSubmit={(n) => { setName(n); setShowNamePrompt(false); }} /></div>}
        </div>
    );
}
