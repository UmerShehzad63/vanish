'use client';
import { useState, useEffect } from 'react';
import { timeAgo } from '@/lib/utils';
import { useSession } from '@/hooks/useSession';

export default function CommentCard({ comment, onVote, onReply, isReply = false }) {
    const { session } = useSession();
    const [isReplying, setIsReplying] = useState(false);
    const [replyBody, setReplyBody] = useState('');
    const [showReplies, setShowReplies] = useState(false);
    const [votes, setVotes] = useState({});

    useEffect(() => {
        const saved = sessionStorage.getItem('comment_votes');
        if (saved) setVotes(JSON.parse(saved));
    }, []);

    const userVote = votes[comment.id] || null;

    const handleVote = async (direction) => {
        if (!onVote) return;
        await onVote(comment.id, direction);
        const saved = sessionStorage.getItem('comment_votes');
        if (saved) setVotes(JSON.parse(saved));
    };

    const handleReplySubmit = async () => {
        if (!replyBody.trim()) return;
        if (onReply) {
            await onReply(comment.id, replyBody.trim());
            setReplyBody('');
            setIsReplying(false);
            setShowReplies(true);
        }
    };

    return (
        <div className="flex flex-col">
            <div className="comment-card" style={{ marginBottom: isReply ? 8 : 10 }}>
                {/* Meta row */}
                <div className="comment-header">
                    <span className="comment-author">{comment.author_name}</span>
                    <span className="comment-time">{timeAgo(comment.created_at)}</span>
                </div>

                {/* Body */}
                <p className="comment-body">{comment.body}</p>

                {/* Action Bar */}
                <div className="comment-actions">
                    {/* Upvote */}
                    <button
                        onClick={() => handleVote('up')}
                        className={`comment-vote-btn up ${userVote === 'up' ? 'voted' : ''}`}
                    >
                        <span>↑</span>
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{comment.upvotes}</span>
                    </button>

                    {/* Downvote */}
                    <button
                        onClick={() => handleVote('down')}
                        className={`comment-vote-btn down ${userVote === 'down' ? 'voted' : ''}`}
                    >
                        <span>↓</span>
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{comment.downvotes || 0}</span>
                    </button>

                    {/* Reply */}
                    {!isReply && (
                        <button
                            onClick={() => setIsReplying(!isReplying)}
                            className="comment-reply-btn"
                        >
                            <span>💬</span>
                            <span>Reply</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Inline Reply Input */}
            {isReplying && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0 10px 32px' }}>
                    <div className="comment-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                        {session?.name?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="comment-input-wrap" style={{ flex: 1, height: 38 }}>
                        <input
                            autoFocus
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder={`Reply to ${comment.author_name}...`}
                            className="comment-input-field"
                            style={{ outline: 'none', fontSize: 13 }}
                            onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit()}
                        />
                        <button
                            disabled={!replyBody.trim()}
                            onClick={handleReplySubmit}
                            className="comment-send-btn"
                            style={{ height: 32, padding: '0 14px', borderRadius: 16, fontSize: 12 }}
                        >
                            Send
                        </button>
                    </div>
                    <button onClick={() => setIsReplying(false)} style={{ fontSize: 12, color: '#8888AA', cursor: 'pointer' }}>
                        cancel
                    </button>
                </div>
            )}

            {/* View Replies Link */}
            {comment.replies && comment.replies.length > 0 && (
                <button
                    onClick={() => setShowReplies(!showReplies)}
                    style={{ fontSize: 13, color: '#E94560', textAlign: 'left', padding: '4px 0 8px 18px', marginBottom: 4, cursor: 'pointer' }}
                >
                    {showReplies ? 'Hide replies' : `View ${comment.replies.length} ${comment.replies.length === 1 ? 'reply' : 'replies'}`}
                </button>
            )}

            {/* Nested Replies Rendering */}
            {showReplies && comment.replies && comment.replies.length > 0 && (
                <div className="comment-replies">
                    {comment.replies.map(reply => (
                        <CommentCard 
                            key={reply.id} 
                            comment={reply} 
                            isReply={true} 
                            onVote={onVote}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}


