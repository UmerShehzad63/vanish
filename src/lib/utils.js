export const FLAIRS = ['confession', 'relationship', 'work', 'mentalhealth', 'random'];

export const FLAIR_COLORS = {
    confession: { bg: 'rgba(233, 69, 96, 0.15)', text: '#E94560', label: 'Confession', border: 'rgba(233,69,96,0.25)' },
    relationship: { bg: 'rgba(155, 89, 182, 0.15)', text: '#9B59B6', label: 'Relationship', border: 'rgba(155,89,182,0.25)' },
    work: { bg: 'rgba(52, 152, 219, 0.15)', text: '#3498DB', label: 'Work', border: 'rgba(52,152,219,0.25)' },
    mentalhealth: { bg: 'rgba(26, 188, 156, 0.15)', text: '#1ABC9C', label: 'Mental Health', border: 'rgba(26,188,156,0.25)' },
    random: { bg: 'rgba(255, 255, 255, 0.06)', text: '#8888AA', label: 'Random', border: 'rgba(255,255,255,0.1)' },
};


export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

export function timeAgo(dateString) {
    const now = Date.now();
    const then = new Date(dateString).getTime();
    const diff = now - then;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

export function timeRemaining(expiresAtString) {
    const now = Date.now();
    const exp = new Date(expiresAtString).getTime();
    const diff = exp - now;
    if (diff <= 0) return 'Expired';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (diff < 3600000) {
        // under 1h — show MM:SS feeling
        return `${minutes}m remaining`;
    }
    if (diff < 24 * 3600000) {
        return `${hours}h ${minutes}m remaining`;
    }
    if (hours > 0) return `${days}d ${hours}h remaining`;
    return `${days}d remaining`;
}
