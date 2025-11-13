import React, { useState, useEffect } from 'react';
import { getCompetitionData } from '../../services/supabaseService';
import { WOMCompetitionDetails } from '../../types';
import Spinner from '../Spinner';

// Placeholder for a real competition ID
const RAFFLE_COMPETITION_ID = 12238;

const ActiveRaffle: React.FC = () => {
    const [competition, setCompetition] = useState<WOMCompetitionDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchCompetition = async () => {
            try {
                const data = await getCompetitionData(RAFFLE_COMPETITION_ID);
                setCompetition(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCompetition();
    }, []);

    if (loading) {
        return <Spinner />;
    }

    if (error) {
        return <p className="text-red-500">{error}</p>;
    }

    if (!competition) {
        return <p>No active raffle.</p>;
    }

    const { title, participantCount } = competition;
    // WOM API doesn't provide total entries, so we'll just use participant count for now
    const totalEntries = participantCount > 0 ? participantCount * 2 : 25; // Example logic
    const progress = (participantCount / totalEntries) * 100;

    // As WOM API doesn't give us item images, we use a generic icon
    return (
        <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-gray-700 rounded-lg flex items-center justify-center mb-3">
                 <i className="fa-solid fa-trophy text-4xl text-[color:var(--color-gold)]"></i>
            </div>

            <h4 className="text-base font-bold text-white mb-2">{title}</h4>
            
            <div className="w-full bg-black/40 rounded-full h-4 border-2 border-gray-800 my-1">
                <div 
                    className="bg-gradient-to-r from-yellow-600 to-[var(--color-gold)] h-full rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            
            <p className="text-sm font-bold text-[color:var(--color-gold)]">
                {participantCount} / {totalEntries} participants
            </p>
        </div>
    );
};

export default ActiveRaffle;
