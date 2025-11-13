import { WOMMembership, WOMPlayer, WOMCompetitionDetails, WOMGroupEvent } from '../types';

const SUPABASE_FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;

const fetchSupabase = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const response = await fetch(`${SUPABASE_FUNCTIONS_URL}${endpoint}`, options);

    if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.error || `Supabase function request failed with status: ${response.status}`);
    }

    return response.json() as Promise<T>;
};

export const getClanMembers = async (): Promise<WOMMembership[]> => {
    return fetchSupabase<WOMMembership[]>('/get-clan-members');
};

export const getPlayerProfile = async (username: string): Promise<WOMPlayer> => {
    return fetchSupabase<WOMPlayer>('/get-player-profile', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
    });
};

export const getCompetitionData = async (compId: number): Promise<WOMCompetitionDetails> => {
    return fetchSupabase<WOMCompetitionDetails>('/get-competition-data', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ compId }),
    });
};

export const getGroupEvents = async (): Promise<WOMGroupEvent[]> => {
    return fetchSupabase<WOMGroupEvent[]>('/get-group-events');
};
