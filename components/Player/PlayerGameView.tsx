import React, { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import { audioService } from '../../services/audioService';
import { GameState } from '../../types';
import { CheckCircle2, XCircle, Clock, Flame } from 'lucide-react';

export const PlayerGameView: React.FC = () => {
  const { state, playerActions } = useGame();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  
  // Find self to show score/rank
  const myself = state.players.find(p => p.id === state.selfPlayerId);
  // Find my rank
  const myRank = state.players.indexOf(myself!) + 1;

  // Reset local state on new question
  useEffect(() => {
    if (state.gameState === GameState.PLAYING_QUESTION) {
      setSelectedAnswer(null);
    }
  }, [state.currentQuestionIndex, state.gameState]);

  // Effect to play result sounds
  useEffect(() => {
    if (state.gameState === GameState.QUESTION_RESULT) {
      const question = state.quiz?.questions[state.currentQuestionIndex];
      // Need selectedAnswer from state or ref if component re-mounted? 
      // Actually selectedAnswer state is preserved here.
      if (question && selectedAnswer !== null) {
        if (selectedAnswer === question.correctAnswerIndex) {
          audioService.playCorrect();
        } else {
          audioService.playIncorrect();
        }
      } else if (state.gameState === GameState.QUESTION_RESULT && selectedAnswer === null) {
          // Time ran out or didn't answer
          audioService.playIncorrect();
      }
    }
  }, [state.gameState, state.currentQuestionIndex]); // Dependency on gameState change

  const handleAnswer = (index: number) => {
    if (selectedAnswer === null && state.gameState === GameState.PLAYING_QUESTION) {
      audioService.playSubmit();
      setSelectedAnswer(index);
      playerActions.submitAnswer(index);
    }
  };

  const getButtonColor = (index: number) => {
    const colors = [
      'bg-red-500 hover:bg-red-600',
      'bg-blue-500 hover:bg-blue-600',
      'bg-yellow-500 hover:bg-yellow-600',
      'bg-green-500 hover:bg-green-600'
    ];
    return colors[index];
  };

  const getIcon = (index: number) => {
      const icons = ['A', 'B', 'C', 'D']; 
      return icons[index];
  };

  if (state.gameState === GameState.LOBBY) {
    return (
      <div className="min-h-screen bg-indigo-600 flex flex-col items-center justify-center text-white p-6 text-center">
        <div className="animate-pulse flex flex-col items-center">
            {myself && (
                <img 
                    src={myself.avatarUrl} 
                    alt="Me" 
                    className="w-24 h-24 rounded-full border-4 border-white/20 mb-6 bg-indigo-500"
                />
            )}
            <h2 className="text-3xl font-bold mb-4">You're in!</h2>
            <p className="text-xl opacity-90">See your nickname on screen?</p>
        </div>
        <div className="mt-12 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
            <p className="font-mono text-sm opacity-70">Waiting for host to start...</p>
        </div>
      </div>
    );
  }

  if (state.gameState === GameState.QUESTION_RESULT) {
    // Determine if correct
    const question = state.quiz?.questions[state.currentQuestionIndex];
    const isCorrect = question && selectedAnswer === question.correctAnswerIndex;
    
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 text-white transition-colors duration-500 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
        <div className="text-center space-y-6 flex flex-col items-center">
          {isCorrect ? (
            <CheckCircle2 className="w-24 h-24 mx-auto text-white drop-shadow-lg" />
          ) : (
            <XCircle className="w-24 h-24 mx-auto text-white drop-shadow-lg" />
          )}
          
          <div>
            <h2 className="text-4xl font-black uppercase tracking-wide">
                {isCorrect ? 'Correct!' : 'Incorrect'}
            </h2>
            {isCorrect && (
              <>
                <p className="text-2xl mt-2 font-bold opacity-90">+ Points</p>
                {myself && myself.streak > 1 && (
                   <div className="mt-4 flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full animate-bounce">
                      <Flame className="w-5 h-5 text-orange-300 fill-orange-300" />
                      <span className="font-bold text-orange-100">Streak x{myself.streak}</span>
                   </div>
                )}
              </>
            )}
          </div>

          <div className="bg-black/20 rounded-xl p-6 min-w-[200px] mt-8">
            <p className="text-sm uppercase tracking-wider opacity-75 mb-1">Current Score</p>
            <p className="text-3xl font-mono font-bold">{myself?.score || 0}</p>
            <p className="text-sm mt-2 opacity-75">Rank: #{myRank}</p>
          </div>

          <div className="text-sm opacity-75 animate-pulse pt-12">
            Waiting for next question...
          </div>
        </div>
      </div>
    );
  }

  if (state.gameState === GameState.GAME_OVER) {
      return (
          <div className="min-h-screen bg-indigo-900 flex items-center justify-center text-white p-6">
              <div className="text-center space-y-6">
                  <h1 className="text-4xl font-bold">Game Over</h1>
                  {myself && (
                    <img 
                        src={myself.avatarUrl} 
                        alt="Me" 
                        className="w-32 h-32 rounded-full border-4 border-white/20 mx-auto bg-indigo-800"
                    />
                  )}
                  <div className="text-6xl">🏆</div>
                  <p className="text-2xl">You finished #{myRank}</p>
                  <p className="text-xl">Final Score: {myself?.score}</p>
              </div>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white p-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3 font-bold text-slate-700">
            {myself && (
                <img 
                    src={myself.avatarUrl} 
                    alt="Me" 
                    className="w-10 h-10 rounded-full border border-slate-200 bg-slate-50"
                />
            )}
            <div>
                <div className="text-xs text-slate-400 font-normal">Player</div>
                <span>{myself?.nickname}</span>
            </div>
        </div>
        <div className="flex items-center gap-2">
            {myself && myself.streak > 1 && (
                <div className="hidden sm:flex items-center gap-1 bg-orange-100 px-2 py-1 rounded-full text-orange-600 font-bold text-xs mr-2">
                    <Flame className="w-3 h-3 fill-current" />
                    {myself.streak}
                </div>
            )}
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                #{myRank}
            </div>
            <div className="bg-indigo-50 px-3 py-1 rounded-full text-indigo-600 font-bold text-sm">
                {myself?.score} pts
            </div>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="h-2 bg-gray-200 w-full">
          <div 
             className="h-full bg-indigo-500 transition-all duration-1000 linear"
             style={{ width: `${(state.timer / (state.quiz?.questions[state.currentQuestionIndex].timeLimit || 20)) * 100}%` }}
          />
      </div>

      {/* Question Info */}
      <div className="p-6 text-center">
         <p className="text-slate-500 font-medium">Question {state.currentQuestionIndex + 1}</p>
      </div>

      {/* Answer Buttons */}
      <div className="flex-1 p-4 grid grid-cols-2 gap-4 pb-8">
        {[0, 1, 2, 3].map((index) => (
          <button
            key={index}
            disabled={selectedAnswer !== null}
            onClick={() => handleAnswer(index)}
            className={`
              rounded-2xl shadow-lg flex flex-col items-center justify-center gap-2 transition-all transform active:scale-95
              ${getButtonColor(index)}
              ${selectedAnswer !== null && selectedAnswer !== index ? 'opacity-30 grayscale' : 'opacity-100'}
              text-white
            `}
          >
            <span className="text-4xl font-black opacity-50">{getIcon(index)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};