'use client';
import { useState } from 'react';
import { useCountdown } from '@/hooks/useCountdown';
import { timeRemaining } from '@/lib/utils';
import FlairBadge from './FlairBadge';
import HashtagPill from './HashtagPill';
import VoteControls from './VoteControls';
import CountdownTimer from './CountdownTimer';

export default function PostCard({ post, currentVote, onVote, onClick, onHashtagClick, onFlag, isFlagged, largeDying = false, fullContent = false }) {
    const { isDying, isUrgent, isExpired } = useCountdown(post.expires_at);
    const [fading, setFading] = useState(false);
    const [flagConfirm, setFlagConfirm] = useState(false);

    if (isExpired && !fading) {
        setFading(true);
        setTimeout(() => {
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('post-expired', { detail: { expiresAt: post.expires_at, postId: post.id } }));
            }
        }, 400);
    }

    if (isExpired && fading) {
        return (
            <article style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', opacity: 0, transition: 'opacity 0.4s ease' }}>
                <p style={{ color: 'var(--text-4)', fontSize: 13 }}>This confession has vanished...</p>
            </article>
        );
    }

    const handleFlag = (e) => {
        e.stopPropagation();
        if (isFlagged || flagConfirm) return;
        onFlag && onFlag(post.id);
        setFlagConfirm(true);
        setTimeout(() => setFlagConfirm(false), 3000);
    };

    // For post detail (fullContent mode) render a card style
    if (fullContent) {
        return (
            <article
                style={{
                    background: '#12121F',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 16,
                    padding: '28px 28px 24px 28px',
                    position: 'relative',
                }}
            >
                {/* Meta */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#F0F0F5' }}>{post.author_name}</span>
                    {post.flair && <FlairBadge flair={post.flair} />}
                    {post.location && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#8888AA' }}>
                            📍 {post.location}
                        </span>
                    )}
                    <span style={{ fontSize: 12, color: '#8888AA' }}>· {timeRemaining(post.expires_at)}</span>
                </div>

                {/* Hashtags */}
                {post.hashtags?.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                        {post.hashtags.map((tag, i) => <HashtagPill key={i} tag={tag} onClick={onHashtagClick} />)}
                    </div>
                )}

                {/* Title */}
                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#F0F0F5', lineHeight: 1.45, marginBottom: 14 }}>
                    {post.title}
                </h2>

                {/* Body */}
                {post.body && (
                    <p style={{ fontSize: 15, color: '#CCCCDD', lineHeight: 1.75, marginBottom: 0, whiteSpace: 'pre-wrap' }}>
                        {post.body}
                    </p>
                )}

                {/* Vote row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <VoteControls postId={post.id} upvotes={post.upvotes} downvotes={post.downvotes} currentVote={currentVote} onVote={onVote} pilledStyle />
                    <div style={{ marginLeft: 'auto', fontSize: 13, color: '#8888AA', cursor: 'pointer' }} onClick={handleFlag}>
                        {flagConfirm ? '✓ Flagged' : isFlagged ? '⚑ Flagged' : '⚑ Flag'}
                    </div>
                </div>
            </article>
        );
    }

    // Feed card
    return (
        <article
            onClick={() => onClick && onClick(post.id)}
            className={isDying ? 'post-dying' : ''}
            style={{
                padding: '20px 24px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                cursor: 'pointer',
                transition: 'background 0.15s ease',
                position: 'relative',
                borderLeft: isDying ? '3px solid var(--amber)' : isUrgent ? '3px solid var(--danger)' : undefined,
                background: isDying ? 'rgba(245,166,35,0.04)' : undefined,
            }}
            onMouseEnter={e => e.currentTarget.style.background = isDying ? 'rgba(245,166,35,0.06)' : 'rgba(255,255,255,0.02)'}
            onMouseLeave={e => e.currentTarget.style.background = isDying ? 'rgba(245,166,35,0.04)' : 'transparent'}
        >
            {/* Meta row */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6, fontSize: 13, color: 'var(--text-3)', paddingRight: 32 }}>
                <span style={{ fontWeight: 700, color: 'var(--text-1)' }}>{post.author_name}</span>
                {post.flair && <FlairBadge flair={post.flair} />}
                {post.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-4)' }}>
                        📍 {post.location}
                    </span>
                )}
                <span>· {timeRemaining(post.expires_at)}</span>
            </div>

            {/* Hashtags */}
            {post.hashtags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }} onClick={e => e.stopPropagation()}>
                    {post.hashtags.map((tag, i) => <HashtagPill key={i} tag={tag} onClick={onHashtagClick} />)}
                </div>
            )}

            {/* Title — title only, no body preview */}
            <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.5, marginBottom: 12 }}>
                {post.title}
                {post.body && (
                    <span style={{ color: 'var(--text-4)', fontSize: 11, marginLeft: 8, fontStyle: 'italic', fontWeight: 400 }}>
                        more ›
                    </span>
                )}
            </p>

            {/* Actions row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13, color: 'var(--text-3)' }} onClick={e => e.stopPropagation()}>
                <VoteControls postId={post.id} upvotes={post.upvotes} downvotes={post.downvotes} currentVote={currentVote} onVote={onVote} />

                <button
                    onClick={e => { e.stopPropagation(); onClick && onClick(post.id); }}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 8px', borderRadius: 6, color: 'var(--text-3)', transition: 'color 0.15s', cursor: 'pointer' }}
                >
                    💬 <span style={{ fontSize: 13 }}>{post.comment_count}</span>
                </button>

                {/* Spacer */}
                <div style={{ flex: 1 }} />

                <CountdownTimer expiresAt={post.expires_at} large={false} />

                <button
                    onClick={handleFlag}
                    style={{ fontSize: 13, opacity: isFlagged || flagConfirm ? 1 : 0.3, color: isFlagged || flagConfirm ? 'var(--crimson)' : 'inherit', cursor: 'pointer', marginLeft: 4 }}
                    disabled={isFlagged}
                >
                    {flagConfirm ? '✓' : '⚑'}
                </button>
            </div>
        </article>
    );
}
