import { WOMPlayer, WOMMembership, WOMCompetitionDetails, WOMGroupEvent } from '../types';

const WOM_API_URL = process.env.NEXT_PUBLIC_WOM_API || 'https://api.wiseoldman.net/v2';

export const cache = new Map<string, { data: any; timestamp: number }>();

const defaultTTL = {
  clanMembers: 5 * 60 * 1000,       // 5 minutes
  playerProfile: 60 * 60 * 1000,    // 1 hour
  competitionData: 10 * 60 * 1000,  // 10 minutes
  groupEvents: 15 * 60 * 1000       // 15 minutes
};

const fetchWOM = async <T>(endpoint: string, ttl: number, retries = 3, backoff = 300): Promise<T> => {
    const cached = cache.get(endpoint);
    if (cached && (Date.now() - cached.timestamp < ttl)) {
        return cached.data as T;
    }

    let error: any;

    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(`${WOM_API_URL}${endpoint}`);

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Player not found.');
                }
                if (response.status === 429) {
                    throw new Error('Rate limited. Please try again later.');
                }
                if (response.status >= 500) {
                    throw new Error('Wise Old Man API is currently unavailable.');
                }
                const errorBody = await response.json();
                throw new Error(errorBody.message || `API request failed with status: ${response.status}`);
            }

            const data = await response.json() as T;
            cache.set(endpoint, { data, timestamp: Date.now() });
            return data;
        } catch (e: any) {
            error = e;
            if (e.message === 'Player not found.') {
                throw error;
            }
            if (i < retries - 1) {
                await new Promise(res => setTimeout(res, backoff * (i + 1)));
            }
        }
    }
    throw error;
};

export const getClanMembers = async (groupId: number): Promise<WOMMembership[]> => {
    return fetchWOM<WOMMembership[]>(`/groups/${groupId}/members`, defaultTTL.clanMembers);
};

export const getPlayerProfile = async (username: string): Promise<WOMPlayer> => {
    return fetchWOM<WOMPlayer>(`/players/${username}`, defaultTTL.playerProfile);
};

export const getCompetitionData = async (compId: number): Promise<WOMCompetitionDetails> => {
    return fetchWOM<WOMCompetitionDetails>(`/competitions/${compId}`, defaultTTL.competitionData);
};

export const getGroupEvents = async (groupId: number): Promise<WOMGroupEvent[]> => {
    return fetchWOM<WOMGroupEvent[]>(`/groups/${groupId}/events`, defaultTTL.groupEvents);
};
