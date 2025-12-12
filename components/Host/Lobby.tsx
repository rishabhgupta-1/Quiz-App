import React from 'react';
import { useGame } from '../../context/GameContext';
import { Users, Play, Copy } from 'lucide-react';

export const Lobby: React.FC = () => {
  const { state, hostActions } = useGame();

  const copyPin = () => {
    navigator.clipboard.writeText(state.gamePin);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-indigo-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl"></div>
      </div>

      <div className="z-10 w-full max-w-4xl flex flex-col items-center gap-12">
        
        <div className="text-center space-y-4">
          <h2 className="text-slate-400 uppercase tracking-widest font-semibold text-lg">Join at <span className="text-white">quizmind.app</span> with PIN:</h2>
          <div 
            onClick={copyPin}
            className="text-8xl md:text-9xl font-black text-white cursor-pointer hover:text-indigo-400 transition-colors tracking-tighter"
          >
            {state.gamePin}
          </div>
        </div>

        <div className="w-full bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 border border-slate-700">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3 text-white">
              <Users className="w-6 h-6" />
              <span className="font-semibold text-xl">{state.players.length} Players</span>
            </div>
            <button
              onClick={() => hostActions.startGame()}
              disabled={state.players.length === 0}
              className="bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:shadow-green-500/25 transition-all flex items-center gap-2"
            >
              <Play className="fill-current w-5 h-5" />
              Start Game
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {state.players.map((player) => (
              <div 
                key={player.id} 
                className="bg-slate-700 p-2 rounded-lg flex items-center gap-3 animate-in fade-in zoom-in duration-300"
              >
                <img 
                    src={player.avatarUrl} 
                    alt={player.nickname} 
                    className="w-10 h-10 rounded-full bg-slate-600 border border-slate-500"
                />
                <span className="text-white font-medium truncate">{player.nickname}</span>
              </div>
            ))}
            {state.players.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-500 italic">
                    Waiting for players to join...
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};