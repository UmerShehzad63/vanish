'use client';
import { useState } from 'react';

export default function NameEntry({ onSubmit }) {
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError('You need a name, even a fake one.');
            return;
        }
        setError('');
        onSubmit(trimmed);
    };

    const hasValue = name.trim().length > 0;

    return (
        <div
            className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
            style={{
                background: `
                    radial-gradient(ellipse 70% 60% at 25% 40%, rgba(233,69,96,0.18) 0%, transparent 55%),
                    radial-gradient(ellipse 50% 70% at 80% 65%, rgba(120,50,200,0.12) 0%, transparent 55%),
                    radial-gradient(ellipse 40% 40% at 60% 20%, rgba(233,69,96,0.08) 0%, transparent 50%),
                    #0A0A14`
            }}
        >
            {/* Floating blobs */}
            <div
                className="absolute rounded-full pointer-events-none"
                style={{
                    width: 320, height: 320,
                    top: '8%', left: '12%',
                    background: 'rgba(233,69,96,0.12)',
                    filter: 'blur(80px)',
                    animation: 'blobDrift 18s ease-in-out infinite alternate'
                }}
            />
            <div
                className="absolute rounded-full pointer-events-none"
                style={{
                    width: 400, height: 400,
                    bottom: '8%', right: '10%',
                    background: 'rgba(120,50,200,0.1)',
                    filter: 'blur(100px)',
                    animation: 'blobDrift 22s ease-in-out infinite alternate-reverse'
                }}
            />

            <div className="relative z-10 flex flex-col items-center w-full px-6">
                {/* Logo */}
                <div className="text-center">
                    <h1
                        className="font-bebas leading-none"
                        style={{
                            fontSize: 'clamp(56px, 10vw, 80px)',
                            letterSpacing: '0.2em',
                            color: '#E94560',
                            textShadow: '0 0 80px rgba(233,69,96,0.5)'
                        }}
                    >
                        VANISH
                    </h1>
                    <p style={{ fontSize: 15, color: 'var(--text-3)', fontStyle: 'italic', marginTop: 8 }}>
                        say it. 7 days. gone.
                    </p>
                </div>

                {/* Glass card */}
                <div
                    className="glass-card animate-fade-in-up"
                    style={{ width: 'min(420px, 90vw)', padding: 36, marginTop: 36 }}
                >
                    <form onSubmit={handleSubmit} className="flex flex-col">
                        <label style={{ fontSize: 13, color: 'var(--text-3)', fontWeight: 500, marginBottom: 12 }}>
                            What should we call you?
                        </label>

                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => { setName(e.target.value.slice(0, 30)); setError(''); }}
                                placeholder="Enter a name..."
                                maxLength={30}
                                autoFocus
                                className="input-name"
                            />
                            {name.length > 0 && (
                                <span
                                    className="absolute right-4 top-1/2 -translate-y-1/2 font-mono"
                                    style={{ fontSize: 11, color: 'var(--text-4)' }}
                                >
                                    {name.length}/30
                                </span>
                            )}
                        </div>

                        {error && (
                            <p style={{ color: 'var(--crimson)', fontSize: 12, marginTop: 8 }}>
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={!hasValue}
                            className="btn-primary"
                            style={{ marginTop: 14 }}
                        >
                            Enter the Void
                        </button>

                        {/* Divider */}
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '20px 0' }} />

                        <p style={{ fontSize: 11, color: 'var(--text-4)', textAlign: 'center', lineHeight: 1.6 }}>
                            Your name exists for this session only.<br />
                            Close the tab — it disappears.
                        </p>
                    </form>
                </div>

                {/* Footer */}
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginTop: 20, textAlign: 'center' }}>
                    No account. No trace. No memory.
                </p>
            </div>
        </div>
    );
}
