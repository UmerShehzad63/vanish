'use client';

const FLAIR_MAP = {
    confession: { className: 'flair-confession', label: 'Confession' },
    relationship: { className: 'flair-relationship', label: 'Relationship' },
    work: { className: 'flair-work', label: 'Work' },
    mentalhealth: { className: 'flair-mentalhealth', label: 'Mental Health' },
    random: { className: 'flair-random', label: 'Random' },
};

export default function FlairBadge({ flair }) {
    if (!flair || !FLAIR_MAP[flair]) return null;
    const { className, label } = FLAIR_MAP[flair];

    return (
        <span
            className={className}
            style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.06em',
                padding: '3px 8px',
                borderRadius: 4,
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
            }}
        >
            {label}
        </span>
    );
}
