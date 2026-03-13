'use client';
import { useState } from 'react';

export default function VoteControls({ postId, upvotes, downvotes, currentVote, onVote, pilledStyle = false }) {
    const [bouncing, setBouncing] = useState(null);

    const handleVote = async (direction) => {
        setBouncing(direction);
        setTimeout(() => setBouncing(null), 150);
        onVote(postId, direction);
    };

    // Pilled style for post detail page
    if (pilledStyle) {
        return (
            <div className="flex items-center gap-3">
                <button
                    onClick={e => { e.stopPropagation(); handleVote('up'); }}
                    className={`vote-up-pill${currentVote === 'up' ? ' voted' : ''}`}
                    style={{ transform: bouncing === 'up' ? 'scale(0.93)' : 'scale(1)', transition: 'all 0.15s ease' }}
                >
                    ↑&nbsp;{upvotes}
                </button>
                <button
                    onClick={e => { e.stopPropagation(); handleVote('down'); }}
                    className={`vote-down-pill${currentVote === 'down' ? ' voted' : ''}`}
                    style={{ transform: bouncing === 'down' ? 'scale(0.93)' : 'scale(1)', transition: 'all 0.15s ease' }}
                >
                    ↓&nbsp;{downvotes}
                </button>
            </div>
        );
    }

    // Inline style for feed cards
    return (
        <div className="flex items-center gap-2">
            <button
                onClick={e => { e.stopPropagation(); handleVote('up'); }}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '4px 8px',
                    borderRadius: 6,
                    fontSize: 13,
                    color: currentVote === 'up' ? 'var(--success)' : 'var(--text-3)',
                    background: currentVote === 'up' ? 'rgba(39,174,96,0.1)' : 'transparent',
                    transform: bouncing === 'up' ? 'scale(0.9)' : 'scale(1)',
                    transition: 'all 0.15s ease',
                    cursor: 'pointer',
                }}
            >
                ↑ <strong>{upvotes}</strong>
            </button>

            <button
                onClick={e => { e.stopPropagation(); handleVote('down'); }}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '4px 8px',
                    borderRadius: 6,
                    fontSize: 13,
                    color: currentVote === 'down' ? 'var(--danger)' : 'var(--text-3)',
                    background: currentVote === 'down' ? 'rgba(231,76,60,0.1)' : 'transparent',
                    transform: bouncing === 'down' ? 'scale(0.9)' : 'scale(1)',
                    transition: 'all 0.15s ease',
                    cursor: 'pointer',
                    opacity: 0.7,
                }}
            >
                ↓ {downvotes}
            </button>
        </div>
    );
}
