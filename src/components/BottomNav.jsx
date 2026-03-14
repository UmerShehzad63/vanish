'use client';
import { usePathname, useRouter } from 'next/navigation';

export default function BottomNav({ onCompose }) {
    const pathname = usePathname();
    const router = useRouter();

    const navItems = [
        { href: '/feed', label: 'Home', icon: '🏠' },
        { href: '/latest', label: 'Latest', icon: '🆕' },
        { action: 'compose', label: 'Post', isCompose: true, icon: '＋' },
        { href: '/search', label: 'Search', icon: '🔍' },
        { href: '/dying', label: 'Dying', icon: '⏳' },
    ];

    return (
        <nav
            id="bottom-nav"
            style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 100,
                height: 60,
                background: '#0A0A14',
                borderTop: '1px solid var(--border)',
                backdropFilter: 'blur(12px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                overflow: 'visible'
            }}
        >
            {navItems.map((item, i) => {
                if (item.isCompose) {
                    return (
                        <button
                            key={i}
                            onClick={onCompose}
                            style={{
                                width: 56,
                                height: 56,
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #E94560, #C73652)',
                                color: 'white',
                                fontSize: 28,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 25px rgba(233,69,96,0.5)',
                                transform: 'translateY(-30px)',
                                cursor: 'pointer',
                                transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                border: '3px solid #0A0A14',
                                position: 'relative',
                                zIndex: 110
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-34px) scale(1.1)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(-30px) scale(1)'}
                        >
                            {item.icon}
                        </button>
                    );
                }

                const isActive = pathname === item.href;
                return (
                    <button
                        key={i}
                        onClick={() => router.push(item.href)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 2,
                            padding: '6px 12px',
                            minWidth: 56,
                            color: isActive ? 'var(--crimson)' : 'var(--text-3)',
                            transition: 'color 0.15s ease',
                            cursor: 'pointer',
                        }}
                    >
                        <span style={{ fontSize: 20 }}>{item.icon}</span>
                        <span style={{ fontSize: 10, fontWeight: 500 }}>{item.label}</span>
                    </button>
                );
            })}
        </nav>
    );
}
