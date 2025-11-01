import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getClanMembers, getPlayerProfile, getCompetitionData, getGroupEvents, cache } from './womService';

// Mock the fetch function
global.fetch = vi.fn();

describe('WOM Service', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        (global.fetch as any).mockClear();
        cache.clear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    const mockResponse = (data: any, status = 200) => {
        return {
            ok: status >= 200 && status < 300,
            status,
            json: async () => data,
        };
    };

    describe('getClanMembers', () => {
        it('should fetch and return clan members', async () => {
            const mockData = [{ playerId: 1, groupId: 1234, role: 'member' }];
            (global.fetch as any).mockResolvedValue(mockResponse(mockData));

            const data = await getClanMembers(1234);
            expect(data).toEqual(mockData);
            expect(global.fetch).toHaveBeenCalledWith('https://api.wiseoldman.net/v2/groups/1234/members');
        });
    });

    describe('getPlayerProfile', () => {
        it('should fetch and return a player profile', async () => {
            const mockData = { id: 1, username: 'OldPb' };
            (global.fetch as any).mockResolvedValue(mockResponse(mockData));

            const data = await getPlayerProfile('OldPb');
            expect(data).toEqual(mockData);
            expect(global.fetch).toHaveBeenCalledWith('https://api.wiseoldman.net/v2/players/OldPb');
        });

        it('should handle a 404 error', async () => {
            (global.fetch as any).mockResolvedValue(mockResponse({ message: 'Player not found.' }, 404));
            await expect(getPlayerProfile('NonExistentPlayer')).rejects.toThrow('Player not found.');
        });
    });

    describe('getCompetitionData', () => {
        it('should fetch and return competition data', async () => {
            const mockData = { id: 12238, title: 'Test Competition' };
            (global.fetch as any).mockResolvedValue(mockResponse(mockData));

            const data = await getCompetitionData(12238);
            expect(data).toEqual(mockData);
            expect(global.fetch).toHaveBeenCalledWith('https://api.wiseoldman.net/v2/competitions/12238');
        });
    });

    describe('getGroupEvents', () => {
        it('should fetch and return group events', async () => {
            const mockData = [{ id: 1, groupId: 1234, name: 'Test Event' }];
            (global.fetch as any).mockResolvedValue(mockResponse(mockData));

            const data = await getGroupEvents(1234);
            expect(data).toEqual(mockData);
            expect(global.fetch).toHaveBeenCalledWith('https://api.wiseoldman.net/v2/groups/1234/events');
        });
    });

    describe('Caching', () => {
        it('should cache responses', async () => {
            const mockData = { id: 1, username: 'OldPb' };
            (global.fetch as any).mockResolvedValue(mockResponse(mockData));

            await getPlayerProfile('OldPb');
            await getPlayerProfile('OldPb');

            expect(global.fetch).toHaveBeenCalledTimes(1);
        });

        it('should not use cache if TTL has expired', async () => {
            const mockData = { id: 1, username: 'OldPb' };
            (global.fetch as any).mockResolvedValue(mockResponse(mockData));

            await getPlayerProfile('OldPb');

            // Advance time past the TTL
            vi.advanceTimersByTime(60 * 60 * 1000 + 1);

            await getPlayerProfile('OldPb');

            expect(global.fetch).toHaveBeenCalledTimes(2);
        });
    });

    describe('Error Handling and Retries', () => {
        beforeEach(() => {
            vi.useRealTimers();
        });

        it('should retry on failure', async () => {
            (global.fetch as any)
                .mockResolvedValueOnce(mockResponse({ message: 'Server Error' }, 500))
                .mockResolvedValueOnce(mockResponse({ id: 1, username: 'OldPb' }));

            const data = await getPlayerProfile('OldPb');
            expect(data).toEqual({ id: 1, username: 'OldPb' });
            expect(global.fetch).toHaveBeenCalledTimes(2);
        });

        it('should throw an error after all retries fail', async () => {
            (global.fetch as any).mockResolvedValue(mockResponse({ message: 'Server Error' }, 500));

            await expect(getPlayerProfile('OldPb')).rejects.toThrow('Wise Old Man API is currently unavailable.');
            expect(global.fetch).toHaveBeenCalledTimes(3);
        });
    });
});
