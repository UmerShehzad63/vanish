'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TrendingSidebar({ onCompose }) {
    const [tags, setTags] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const fetchTrending = () => {
            fetch('/api/posts/trending')
                .then(r => r.json())
                .then(d => setTags(d.tags || []))
                .catch(() => { });
        };
        fetchTrending();
        const interval = setInterval(fetchTrending, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <aside
            className="hidden lg:flex flex-col"
            style={{
                background: '#0A0A14',
                borderLeft: '1px solid var(--border)',
                minHeight: '100vh',
                position: 'sticky',
                top: 0,
                padding: '24px 20px',
                width: '100%',
                maxWidth: 340,
                overflowY: 'auto',
            }}
        >
            {/* Trending Tags */}
            <div>
                <h2
                    style={{
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--text-3)',
                        marginBottom: 16,
                    }}
                >
                    Trending Tags
                </h2>

                {tags.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--text-4)' }}>No trends yet. Start posting!</p>
                ) : (
                    <div>
                        {tags.map(({ tag, count }) => (
                            <div
                                key={tag}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '10px 0',
                                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                                    cursor: 'pointer',
                                }}
                                onClick={() => router.push(`/search?q=${encodeURIComponent(tag)}`)}
                            >
                                <span style={{ color: 'var(--crimson)', fontWeight: 500, fontSize: 13 }}>#{tag}</span>
                                <span className="font-mono" style={{ fontSize: 11, color: 'var(--text-4)' }}>{count} post{count !== 1 ? 's' : ''}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </aside>
    );
}
