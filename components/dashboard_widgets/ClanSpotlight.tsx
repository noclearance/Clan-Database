import React, { useState, useEffect } from 'react';
import { getClanMembers } from '../../services/womService';
import { WOMMembership } from '../../types';
import { WOM_CLAN_ID } from '../../constants';
import Spinner from '../Spinner';

const ClanSpotlight: React.FC = () => {
    const [spotlightMember, setSpotlightMember] = useState<WOMMembership | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchSpotlightMember = async () => {
            try {
                const members = await getClanMembers(WOM_CLAN_ID);
                // For this example, let's just pick a random member.
                // A real implementation might have more complex logic,
                // like picking the member with the most XP gained this week.
                const randomIndex = Math.floor(Math.random() * members.length);
                setSpotlightMember(members[randomIndex]);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSpotlightMember();
    }, []);

    if (loading) {
        return <Spinner />;
    }

    if (error) {
        return <p className="text-red-500">{error}</p>;
    }

    if (!spotlightMember) {
        return <p>No clan member to display.</p>;
    }

    return (
        <div className="flex flex-col items-center text-center">
            {/* Using a generic icon for now, as WOM API doesn't provide images */}
            <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mb-3">
                <i className="fa-solid fa-user-astronaut text-4xl text-gray-400"></i>
            </div>
            <h4 className="text-lg font-bold text-white mb-1">Clan Spotlight</h4>
            <p className="text-sm text-gray-300">
                <span className="font-bold text-[color:var(--color-gold)]">{spotlightMember.player.displayName}</span>
            </p>
             <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Welcome to the clan!
             </p>
        </div>
    );
};

export default ClanSpotlight;
