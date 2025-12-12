import React, { useMemo } from 'react';
import { useGame } from '../../context/GameContext';
import { ResultsChart } from '../Shared/ResultsChart';
import { Leaderboard } from '../Shared/Leaderboard';
import { GameState } from '../../types';
import { ArrowRight, Clock } from 'lucide-react';

export const HostGameView: React.FC = () => {
  const { state, hostActions } = useGame();
  const question = state.quiz?.questions[state.currentQuestionIndex];

  // Calculate chart data based on players' answers
  const chartData = useMemo(() => {
    if (!question) return [];
    
    // Initialize counts
    const counts = question.options.map((opt) => ({
      option: opt.substring(0, 15) + (opt.length > 15 ? '...' : ''), // Truncate for label
      count: 0,
      isCorrect: false
    }));

    // Mark correct option
    counts[question.correctAnswerIndex].isCorrect = true;

    // Tally votes
    Object.values(state.answersMap).forEach(answerIndex => {
      if (counts[answerIndex]) {
        counts[answerIndex].count++;
      }
    });

    return counts;
  }, [state.answersMap, question]);

  const answeredCount = Object.keys(state.answersMap).length;

  if (!question) return <div>Loading...</div>;

  const isResultPhase = state.gameState === GameState.QUESTION_RESULT;

  return (
    <div className="min-h-screen bg-slate-100 p-6 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl font-bold text-slate-700">Question {state.currentQuestionIndex + 1} / {state.quiz?.questions.length}</h2>
        <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-lg shadow-sm font-semibold text-slate-600">
                {answeredCount} Answers
            </div>
            <button 
                onClick={hostActions.endGame}
                className="text-red-500 hover:text-red-700 text-sm font-medium"
            >
                End Game
            </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto w-full">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Question Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center min-h-[200px] flex items-center justify-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-2 bg-indigo-100">
                <div 
                    className="h-full bg-indigo-600 transition-all duration-1000 ease-linear"
                    style={{ width: `${(state.timer / question.timeLimit) * 100}%` }}
                />
             </div>
             
             <h1 className="text-3xl font-bold text-slate-800">{question.text}</h1>
             
             {!isResultPhase && (
                 <div className="absolute top-6 right-6 flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full font-bold">
                     <Clock className="w-5 h-5" />
                     {state.timer}
                 </div>
             )}
          </div>

          {/* Visualization Switcher */}
          {isResultPhase ? (
             <ResultsChart data={chartData} />
          ) : (
             <div className="grid grid-cols-2 gap-4">
                {question.options.map((opt, idx) => (
                    <div 
                        key={idx} 
                        className={`p-6 rounded-xl border-2 flex items-center gap-4 text-left transition-all
                        ${idx === 0 ? 'border-red-200 bg-red-50 text-red-800' : 
                          idx === 1 ? 'border-blue-200 bg-blue-50 text-blue-800' :
                          idx === 2 ? 'border-yellow-200 bg-yellow-50 text-yellow-800' :
                          'border-green-200 bg-green-50 text-green-800'}
                        `}
                    >
                        <span className="font-bold text-lg opacity-50">
                            {['A', 'B', 'C', 'D'][idx]}
                        </span>
                        <span className="font-medium text-lg">{opt}</span>
                    </div>
                ))}
             </div>
          )}

        </div>

        {/* Sidebar / Leaderboard */}
        <div className="lg:col-span-1 flex flex-col gap-6">
            <Leaderboard players={state.players} />
            
            {isResultPhase && (
                <button
                    onClick={() => hostActions.nextQuestion()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
                >
                    Next Question <ArrowRight className="w-5 h-5" />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};
