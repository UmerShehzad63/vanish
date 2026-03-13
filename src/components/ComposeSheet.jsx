'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FLAIR_COLORS } from '@/lib/utils';

export default function ComposeSheet({ isOpen, onClose, onSubmit, sessionName, onChangeName }) {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [hashtags, setHashtags] = useState([]);
    const [hashtagInput, setHashtagInput] = useState('');
    const [flair, setFlair] = useState(null);
    const [location, setLocation] = useState('');
    const [showFlairPicker, setShowFlairPicker] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const titleRef = useRef(null);

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth < 1024);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    useEffect(() => {
        if (isOpen && typeof window !== 'undefined') {
            const name = sessionStorage.getItem('session_name');
            if (!name) { onClose(); router.replace('/'); }
        }
    }, [isOpen, onClose, router]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => titleRef.current?.focus(), 100);
        } else {
            setTitle(''); setBody(''); setHashtags([]); setHashtagInput('');
            setFlair(null); setLocation(''); setShowFlairPicker(false);
        }
    }, [isOpen]);

    const handleHashtagKeyDown = (e) => {
        if ((e.key === ' ' || e.key === ',' || e.key === 'Enter') && hashtagInput.trim()) {
            e.preventDefault();
            if (hashtags.length >= 5) return;
            const tag = hashtagInput.trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9]/g, '');
            if (tag && !hashtags.includes(tag)) setHashtags([...hashtags, tag]);
            setHashtagInput('');
        }
    };

    const handleSubmit = async () => {
        if (!title.trim() || submitting) return;
        setSubmitting(true);
        await onSubmit({ title: title.trim(), body: body.trim() || null, hashtags, flair, location: location || null });
        setSubmitting(false);
    };

    if (!isOpen) return null;

    const inputStyle = {
        width: '100%',
        height: 48,
        background: 'rgba(255,255,255,0.05)',
        border: '1.5px solid rgba(255,255,255,0.1)',
        borderRadius: 12,
        padding: '0 16px',
        fontSize: 15,
        color: 'var(--text-1)',
    };

    const labelStyle = {
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-3)',
        marginBottom: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    };

    return (
        <>
            {/* Backdrop */}
            <div
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', zIndex: 999 }}
                onClick={onClose}
            />

            {/* Modal */}
            <div
                style={isMobile ? {
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    top: 'auto',
                    transform: 'none',
                    zIndex: 1000,
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    background: '#0F0F1E',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '20px 20px 0 0',
                    overflow: 'hidden',
                    boxShadow: '0 -20px 80px rgba(0,0,0,0.9)',
                    maxHeight: '92vh',
                    overflowY: 'auto',
                } : {
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 1000,
                    display: 'flex',
                    flexDirection: 'column',
                    width: 'min(540px, 92vw)',
                    background: '#0F0F1E',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 20,
                    overflow: 'hidden',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.05)',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    animation: 'modalIn 220ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
                }}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{ height: 60, display: 'grid', gridTemplateColumns: '60px 1fr 60px', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 12px', flexShrink: 0 }}>
                    <button onClick={onClose} className="btn-icon-circle">✕</button>
                    <h2 style={{ textAlign: 'center', fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>New Post</h2>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            onClick={handleSubmit}
                            disabled={!title.trim() || submitting}
                            className="btn-small-crimson"
                        >
                            {submitting ? '...' : 'Post'}
                        </button>
                    </div>
                </div>

                {/* Posting as */}
                <div style={{ display: 'flex', alignItems: 'center', padding: '12px 24px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Posting as</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-1)', margin: '0 8px' }}>{sessionName}</span>
                    <button
                        onClick={onChangeName}
                        style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--crimson)', padding: '4px 10px', borderRadius: 6, background: 'rgba(233,69,96,0.1)', cursor: 'pointer' }}
                    >
                        Change
                    </button>
                </div>

                {/* Body */}
                <div style={{ overflowY: 'auto', flex: 1 }}>
                    <div style={{ padding: '0 24px' }}>
                        {/* Title */}
                        <div style={{ paddingTop: 20 }}>
                            <div style={labelStyle}>
                                Title <span style={{ color: 'var(--crimson)', fontSize: 10 }}>*required</span>
                            </div>
                            <input
                                ref={titleRef}
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value.slice(0, 150))}
                                placeholder="The headline (required)"
                                style={inputStyle}
                                onFocus={e => { e.target.style.borderColor = 'var(--crimson)'; e.target.style.boxShadow = '0 0 0 3px rgba(233,69,96,0.15)'; }}
                                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                                maxLength={150}
                            />
                            <div className="font-mono" style={{ textAlign: 'right', fontSize: 11, color: 'var(--text-4)', marginTop: 6 }}>{title.length} / 150</div>
                        </div>

                        {/* Details */}
                        <div style={{ paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 4 }}>
                            <div style={labelStyle}>
                                Details <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.06)', borderRadius: 4, padding: '2px 6px', color: 'var(--text-4)', textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>optional</span>
                            </div>
                            <textarea
                                value={body}
                                onChange={e => setBody(e.target.value.slice(0, 500))}
                                placeholder="Add more context..."
                                style={{ ...inputStyle, height: 'auto', minHeight: 90, padding: '14px 16px', lineHeight: 1.6, fontSize: 14, color: 'var(--text-2)', resize: 'none' }}
                                onFocus={e => { e.target.style.borderColor = 'var(--crimson)'; e.target.style.boxShadow = '0 0 0 3px rgba(233,69,96,0.15)'; }}
                                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                                onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px'; }}
                                maxLength={500}
                            />
                            <div className="font-mono" style={{ textAlign: 'right', fontSize: 11, color: 'var(--text-4)', marginTop: 6 }}>{body.length} / 500</div>
                        </div>

                        {/* Hashtags */}
                        <div style={{ paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 4 }}>
                            <div style={labelStyle}>
                                Hashtags <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.06)', borderRadius: 4, padding: '2px 6px', color: 'var(--text-4)', textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>optional</span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, padding: '8px 12px', minHeight: 48, background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.1)', borderRadius: 12 }}>
                                {hashtags.map(tag => (
                                    <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(233,69,96,0.15)', border: '1px solid rgba(233,69,96,0.3)', borderRadius: 999, padding: '3px 10px', fontSize: 12, color: 'var(--crimson)' }}>
                                        #{tag}
                                        <button onClick={() => setHashtags(hashtags.filter(h => h !== tag))} style={{ fontSize: 11, color: 'rgba(233,69,96,0.6)', cursor: 'pointer', lineHeight: 1 }}>×</button>
                                    </span>
                                ))}
                                {hashtags.length < 5 && (
                                    <input
                                        value={hashtagInput}
                                        onChange={e => setHashtagInput(e.target.value)}
                                        onKeyDown={handleHashtagKeyDown}
                                        placeholder={hashtags.length === 0 ? 'type + space...' : ''}
                                        style={{ flex: 1, minWidth: 100, background: 'transparent', fontSize: 14, color: 'var(--text-1)', outline: 'none' }}
                                    />
                                )}
                            </div>
                        </div>

                        {/* Flair + Location */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '16px 0', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 4 }}>
                            {/* Flair */}
                            <div style={{ position: 'relative' }}>
                                <button
                                    onClick={() => setShowFlairPicker(!showFlairPicker)}
                                    style={{ width: '100%', height: 44, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 13, color: flair ? 'var(--text-1)' : 'var(--text-2)', cursor: 'pointer' }}
                                >
                                    <span>🏷️</span>
                                    <span style={{ fontWeight: flair ? 700 : 400 }}>{flair ? FLAIR_COLORS[flair]?.label : 'Topic Flair'}</span>
                                </button>
                                {showFlairPicker && (
                                    <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: 8, padding: 8, background: '#0F0F1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, zIndex: 10, boxShadow: '0 24px 64px rgba(0,0,0,0.8)' }}>
                                        {Object.entries(FLAIR_COLORS).map(([key, { text, label }]) => (
                                            <button
                                                key={key}
                                                onClick={() => { setFlair(key); setShowFlairPicker(false); }}
                                                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, textAlign: 'left', fontSize: 13, fontWeight: 700, color: text, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                {label}
                                                {flair === key && <span style={{ color: 'white' }}>✓</span>}
                                            </button>
                                        ))}
                                        {flair && (
                                            <button onClick={() => { setFlair(null); setShowFlairPicker(false); }} style={{ width: '100%', padding: '8px 12px', fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', fontWeight: 700, cursor: 'pointer', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 4 }}>
                                                Remove Flair
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Location */}
                            <div style={{ height: 44, display: 'flex', alignItems: 'center', padding: '0 16px', background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.08)', borderRadius: 12 }}>
                                <span style={{ marginRight: 10 }}>📍</span>
                                <input
                                    value={location}
                                    onChange={e => setLocation(e.target.value.slice(0, 100))}
                                    placeholder="Location"
                                    style={{ flex: 1, background: 'transparent', fontSize: 13, color: 'var(--text-1)', outline: 'none' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 24px', background: 'rgba(233,69,96,0.07)', borderTop: '1px solid rgba(233,69,96,0.2)', fontSize: 13, color: 'var(--crimson)', fontWeight: 500, flexShrink: 0, borderRadius: '0 0 20px 20px' }}>
                    <span>⏳</span>
                    <span>Your post vanishes in exactly 7 days</span>
                </div>
            </div>
        </>
    );
}
