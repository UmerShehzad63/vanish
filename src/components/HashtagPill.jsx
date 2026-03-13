'use client';

export default function HashtagPill({ tag, onClick }) {
    return (
        <button
            onClick={() => onClick && onClick(tag)}
            className="inline-flex items-center px-2.5 py-1 rounded-sm text-[12px] font-medium transition-colors hover:opacity-80 cursor-pointer"
            style={{ backgroundColor: '#E945601A', color: '#E94560' }}
        >
            #{tag}
        </button>
    );
}
