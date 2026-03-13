'use client';
import { useState, useEffect } from 'react';

export default function Toast({ message, duration = 3000 }) {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setVisible(false), duration);
        return () => clearTimeout(timer);
    }, [duration]);

    if (!visible) return null;

    return (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-fade-in">
            <div className="px-5 py-3 bg-slate border border-divider rounded-md shadow-lg shadow-black/30 text-sm text-ghost flex items-center gap-2">
                <span>⏳</span>
                <span>{message}</span>
            </div>
        </div>
    );
}
