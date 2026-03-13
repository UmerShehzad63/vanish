'use client';
import { useCountdown } from '@/hooks/useCountdown';

export default function CountdownTimer({ expiresAt, large = false }) {
    const { formatted, isDying, isUrgent, isExpired } = useCountdown(expiresAt);

    if (isExpired) {
        return (
            <span className="font-mono" style={{ color: 'var(--danger)', fontSize: large ? 15 : 12, fontWeight: 700 }}>
                Expired
            </span>
        );
    }

    const color = isUrgent ? 'var(--danger)' : isDying ? 'var(--amber)' : 'var(--text-4)';
    const weight = (isDying || isUrgent) ? 700 : 500;

    return (
        <span
            className="font-mono"
            style={{
                fontSize: large ? 14 : 12,
                color,
                fontWeight: weight,
            }}
        >
            {formatted}
        </span>
    );
}
