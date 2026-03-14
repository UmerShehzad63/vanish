'use client';

export default function TabBar({ activeTab, onTabChange }) {
    const tabs = [
        { id: 'all', label: 'All' },
        { id: 'latest', label: '🆕 Latest' },
        { id: 'dying', label: '⏳ Dying Soon' },
    ];

    return (
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: '#0D0D1A' }}>
            {tabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        style={{
                            padding: '16px 24px',
                            fontSize: 14,
                            fontWeight: 500,
                            color: isActive ? 'var(--text-1)' : 'var(--text-3)',
                            borderBottom: isActive ? '2px solid var(--crimson)' : '2px solid transparent',
                            marginBottom: -1,
                            transition: 'all 0.15s ease',
                            cursor: 'pointer',
                        }}
                        onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'var(--text-1)'; }}
                        onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'var(--text-3)'; }}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
