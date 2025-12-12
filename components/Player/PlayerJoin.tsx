import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { audioService } from '../../services/audioService';
import { Gamepad2 } from 'lucide-react';

export const PlayerJoin: React.FC = () => {
  const { playerActions } = useGame();
  const [nickname, setNickname] = useState('');
  const [pin, setPin] = useState(''); 

  const getAvatarUrl = (seed: string) => `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}`;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim()) {
      audioService.playJoin();
      // Generate a random seed for the avatar
      const randomSeed = Math.random().toString(36).substring(7) + Date.now().toString();
      const avatarUrl = getAvatarUrl(randomSeed);
      playerActions.joinGame(nickname, avatarUrl);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-indigo-600 p-8 text-center">
            <Gamepad2 className="w-16 h-16 text-white/90 mx-auto mb-4" />
            <h1 className="text-3xl font-extrabold text-white">QuizMind</h1>
            <p className="text-indigo-200 mt-2">Enter the arena</p>
        </div>
        
        <form onSubmit={handleJoin} className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Game PIN</label>
            <input
              type="text"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="123456"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition font-mono text-center text-lg tracking-widest"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nickname</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="SuperStar"
              maxLength={15}
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition text-center text-lg"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transform active:scale-95 transition-all"
          >
            Enter Game
          </button>
        </form>
      </div>
    </div>
  );
};