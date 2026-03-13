'use client';
import { useState, useEffect, useCallback } from 'react';

export function useCountdown(expiresAt) {
    const calculate = useCallback(() => {
        const now = Date.now();
        const exp = new Date(expiresAt).getTime();
        const diff = exp - now;
        if (diff <= 0) {
            return { days: 0, hours: 0, minutes: 0, seconds: 0, isDying: true, isUrgent: true, isExpired: true, formatted: 'Expired', totalMs: 0 };
        }
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff % 86400000) / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        const isDying = diff < 24 * 3600000;
        const isUrgent = diff < 3600000;
        let formatted;
        if (isUrgent) {
            // Under 1 hour: MM:SS
            formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        } else if (isDying) {
            // Under 24h: Xh Ym remaining
            formatted = `${hours}h ${minutes}m remaining`;
        } else if (days >= 1) {
            // 1+ days: Xd Yh remaining
            formatted = hours > 0 ? `${days}d ${hours}h remaining` : `${days}d remaining`;
        } else {
            // Under a day but not dying (edge case)
            formatted = `${hours}h ${minutes}m remaining`;
        }
        return { days, hours, minutes, seconds, isDying, isUrgent, isExpired: false, formatted, totalMs: diff };
    }, [expiresAt]);

    const [state, setState] = useState(calculate);

    useEffect(() => {
        setState(calculate());
        const timer = setInterval(() => {
            const newState = calculate();
            setState(newState);
            if (newState.isExpired) {
                clearInterval(timer);
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('post-expired', { detail: { expiresAt } }));
                }
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [calculate, expiresAt]);

    return state;
}
