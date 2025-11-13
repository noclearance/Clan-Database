import React, { useState, useCallback } from 'react';
import { getPlayerProfile } from '../services/supabaseService';
import { WOMPlayer } from '../types';
import Spinner from './Spinner';

const StatBox: React.FC<{ label: string; value: string | number | null; icon: string }> = ({ label, value, icon }) => (
    <div className="card-bevel p-4 flex flex-col items-center justify-center text-center">
        <i className={`fa-solid ${icon} text-2xl text-[color:var(--color-gold)] mb-2`}></i>
        <p className="text-sm text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-white">{value ?? 'N/A'}</p>
    </div>
);

const Hiscores: React.FC = () => {
    const [rsn, setRsn] = useState<string>('');
    const [player, setPlayer] = useState<WOMPlayer | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = useCallback(async (event: React.FormEvent) => {
        event.preventDefault();
        if (!rsn.trim()) return;

        setIsLoading(true);
        setError(null);
        setPlayer(null);

        try {
            const data = await getPlayerProfile(rsn);
            setPlayer(data);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [rsn]);

    return (
        <div className="max-w-4xl mx-auto font-sans">
            <form onSubmit={handleSearch} className="flex gap-3 mb-6">
                <input
                    type="text"
                    value={rsn}
                    onChange={(e) => setRsn(e.target.value)}
                    placeholder="Enter RuneScape Name (RSN)"
                    className="flex-grow bg-gray-800 text-gray-200 placeholder-gray-500 border border-gray-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[color:var(--color-gold)] focus:border-[color:var(--color-gold)] transition-all text-sm"
                    aria-label="RuneScape Name Input"
                />
                <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-[color:var(--color-gold)] hover:bg-yellow-500 disabled:bg-yellow-800 disabled:cursor-not-allowed text-black font-bold py-2 px-6 rounded-lg transition-colors flex items-center justify-center text-sm"
                >
                    {isLoading ? <Spinner /> : <><i className="fa-solid fa-magnifying-glass mr-2"></i> Search</>}
                </button>
            </form>

            {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">{error}</div>}

            {player && (
                <div className="card-bevel p-6">
                    <div className="flex items-center mb-6">
                        <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mr-4">
                            <i className="fa-solid fa-user-shield text-4xl text-gray-400"></i>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-white">{player.displayName}</h2>
                            <p className="text-md text-gray-400 capitalize">{player.build} {player.type}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <StatBox label="EHP" value={player.ehp.toFixed(2)} icon="fa-person-running" />
                        <StatBox label="EHB" value={player.ehb.toFixed(2)} icon="fa-skull-crossbones" />
                        <StatBox label="TTM" value={`${player.ttm.toFixed(0)} hours`} icon="fa-clock" />
                        <StatBox label="Last Updated" value={new Date(player.lastUpdatedAt).toLocaleDateString()} icon="fa-calendar-check" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Hiscores;
