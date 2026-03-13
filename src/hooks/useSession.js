'use client';
import { useState, useEffect, useCallback } from 'react';

export function useSession() {
    const [name, setNameState] = useState('');
    const [sessionId, setSessionIdState] = useState('');
    const [votes, setVotesState] = useState({});
    const [flags, setFlagsState] = useState({});
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const storedName = sessionStorage.getItem('session_name') || '';
        const storedId = sessionStorage.getItem('session_id') || '';
        const storedVotes = JSON.parse(sessionStorage.getItem('votes') || '{}');
        const storedFlags = JSON.parse(sessionStorage.getItem('flags') || '{}');
        setNameState(storedName);
        setSessionIdState(storedId);
        setVotesState(storedVotes);
        setFlagsState(storedFlags);
        setReady(true);
    }, []);

    const setName = useCallback((newName) => {
        sessionStorage.setItem('session_name', newName);
        const id = crypto.randomUUID ? crypto.randomUUID() :
            'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
                const r = Math.random() * 16 | 0;
                return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
            });
        sessionStorage.setItem('session_id', id);
        setNameState(newName);
        setSessionIdState(id);
    }, []);

    const getVote = useCallback((postId) => {
        return votes[postId] || null;
    }, [votes]);

    const setVote = useCallback((postId, direction) => {
        const newVotes = { ...votes };
        if (direction === null) {
            delete newVotes[postId];
        } else {
            newVotes[postId] = direction;
        }
        sessionStorage.setItem('votes', JSON.stringify(newVotes));
        setVotesState(newVotes);
    }, [votes]);

    const hasVoted = useCallback((postId) => {
        return !!votes[postId];
    }, [votes]);

    const hasFlagged = useCallback((postId) => {
        return !!flags[postId];
    }, [flags]);

    const setFlagged = useCallback((postId) => {
        const newFlags = { ...flags, [postId]: true };
        sessionStorage.setItem('flags', JSON.stringify(newFlags));
        setFlagsState(newFlags);
    }, [flags]);

    // Helper to get session headers for API calls
    const getHeaders = useCallback(() => {
        return {
            'Content-Type': 'application/json',
            'X-Session-Id': sessionId || sessionStorage.getItem('session_id') || '',
        };
    }, [sessionId]);

    return { name, sessionId, votes, ready, setName, getVote, setVote, hasVoted, hasFlagged, setFlagged, getHeaders };
}
