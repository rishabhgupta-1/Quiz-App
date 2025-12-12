import React from 'react';
import { Player } from '../../types';
import { Trophy, Flame } from 'lucide-react';

interface LeaderboardProps {
  players: Player[];
  limit?: number;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ players, limit = 5 }) => {
  const topPlayers = players.slice(0, limit);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="bg-indigo-600 p-4 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-300" />
        <h2 className="text-white font-bold text-lg">Leaderboard</h2>
      </div>
      <div className="divide-y divide-gray-100">
        {topPlayers.map((player, index) => (
          <div key={player.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm
                ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                  index === 1 ? 'bg-gray-100 text-gray-700' :
                  index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}>
                {index + 1}
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-gray-800">{player.nickname}</span>
                <div className="flex items-center gap-1">
                   <span className={`text-xs flex items-center gap-1 ${player.streak > 2 ? 'text-orange-600 font-bold' : 'text-gray-500'}`}>
                      Streak: {player.streak} 
                      {player.streak > 1 && <Flame className={`w-3 h-3 ${player.streak > 2 ? 'fill-orange-500 text-orange-500' : 'text-gray-400'}`} />}
                   </span>
                </div>
              </div>
            </div>
            <span className="font-bold text-indigo-600">{player.score} pts</span>
          </div>
        ))}
        {topPlayers.length === 0 && (
          <div className="p-8 text-center text-gray-400">Waiting for players...</div>
        )}
      </div>
    </div>
  );
};