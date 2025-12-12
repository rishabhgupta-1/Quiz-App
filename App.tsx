import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { HostDashboard } from './components/Host/HostDashboard';
import { Lobby } from './components/Host/Lobby';
import { HostGameView } from './components/Host/HostGameView';
import { PlayerJoin } from './components/Player/PlayerJoin';
import { PlayerGameView } from './components/Player/PlayerGameView';
import { GameState } from './types';
import { Monitor, Smartphone } from 'lucide-react';

const GameRouter: React.FC = () => {
  const { state, dispatch } = useGame();

  // Simple Role Selection for Demo Purpose
  // In a real app, this would be separate routes like /host and /play
  if (state.role === 'NONE') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8">
          
          {/* Host Card */}
          <div 
            onClick={() => dispatch({ type: 'SET_ROLE', payload: 'HOST' })}
            className="group cursor-pointer bg-white p-8 rounded-3xl shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all border border-slate-100 flex flex-col items-center text-center space-y-6"
          >
            <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
              <Monitor className="w-10 h-10 text-indigo-600 group-hover:text-white transition-colors" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Host a Game</h2>
              <p className="text-slate-500 mt-2">Create a quiz, manage the lobby, and present the game on the big screen.</p>
            </div>
            <span className="text-indigo-600 font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center">
              Start Hosting &rarr;
            </span>
          </div>

          {/* Player Card */}
          <div 
            onClick={() => dispatch({ type: 'SET_ROLE', payload: 'PLAYER' })}
            className="group cursor-pointer bg-slate-900 p-8 rounded-3xl shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all flex flex-col items-center text-center space-y-6"
          >
            <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center group-hover:bg-indigo-500 transition-colors">
              <Smartphone className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Join a Game</h2>
              <p className="text-slate-400 mt-2">Enter a PIN code to join a live game using your phone.</p>
            </div>
            <span className="text-white font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center">
              Join Now &rarr;
            </span>
          </div>

        </div>
        
        <div className="absolute bottom-8 text-center text-slate-400 text-sm max-w-md">
            <p><strong>Demo Mode:</strong> Open this page in two separate tabs/windows to simulate Host and Player interaction simultaneously.</p>
        </div>
      </div>
    );
  }

  // HOST ROUTES
  if (state.role === 'HOST') {
    if (state.gameState === GameState.IDLE) return <HostDashboard />;
    if (state.gameState === GameState.LOBBY) return <Lobby />;
    return <HostGameView />;
  }

  // PLAYER ROUTES
  if (state.role === 'PLAYER') {
    if (state.gameState === GameState.IDLE) return <PlayerJoin />;
    return <PlayerGameView />;
  }

  return null;
};

const App: React.FC = () => {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
};

export default App;
