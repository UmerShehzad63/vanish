'use client';
import { useRouter, usePathname } from 'next/navigation';

export default function DesktopSidebar({ onCompose }) {
    const router = useRouter();
    const pathname = usePathname();

    const navItems = [
        { icon: '🏠', label: 'Home', path: '/feed' },
        { icon: '🔍', label: 'Search', path: '/search' },
        { icon: '🆕', label: 'Latest', path: '/latest' },
        { icon: '⏳', label: 'Dying Soon', path: '/dying' },
    ];

    return (
        <aside
            className="hidden lg:flex flex-col"
            style={{
                background: '#0A0A14',
                borderRight: '1px solid var(--border)',
                minHeight: '100vh',
                position: 'sticky',
                top: 0,
                width: 220,
                paddingBottom: 24,
                overflowY: 'auto'
            }}
        >
            {/* Logo */}
            <div
                style={{
                    padding: '24px 20px',
                    borderBottom: '1px solid var(--border)',
                }}
            >
                <span
                    className="font-bebas"
                    style={{
                        fontSize: 28,
                        letterSpacing: '0.15em',
                        color: '#E94560',
                        textShadow: '0 0 20px rgba(233,69,96,0.3)',
                        cursor: 'pointer',
                        display: 'block',
                    }}
                    onClick={() => router.push('/feed')}
                >
                    VANISH
                </span>
            </div>

            {/* Nav */}
            <nav style={{ paddingTop: 16, flex: 1 }}>
                {navItems.map(({ icon, label, path }) => {
                    const isActive = pathname === path || (path === '/feed' && pathname === '/');
                    return (
                        <button
                            key={path}
                            onClick={() => router.push(path)}
                            className={`w-full flex items-center gap-3 text-left${isActive ? ' nav-active' : ''}`}
                            style={{
                                padding: '12px 20px',
                                fontSize: 14,
                                color: isActive ? 'var(--text-1)' : 'var(--text-3)',
                                transition: 'all 0.15s ease',
                                borderRight: isActive ? '2px solid var(--crimson)' : '2px solid transparent',
                                background: isActive ? 'rgba(233,69,96,0.08)' : 'transparent',
                            }}
                            onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = 'var(--text-1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; } }}
                            onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'transparent'; } }}
                        >
                            <span style={{ width: 18, textAlign: 'center', fontSize: 16 }}>{icon}</span>
                            {label}
                        </button>
                    );
                })}
            </nav>

        </aside>
    );
}
