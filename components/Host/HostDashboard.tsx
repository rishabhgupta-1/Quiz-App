import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { generateQuiz } from '../../services/geminiService';
import { Loader2, Sparkles, Play, BookOpen } from 'lucide-react';
import { Quiz } from '../../types';

export const HostDashboard: React.FC = () => {
  const { hostActions } = useGame();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');
    try {
      // Generate a quick 5-question quiz for demo purposes
      const quiz = await generateQuiz(topic, 'medium', 5);
      hostActions.createLobby(quiz);
    } catch (err) {
      setError("Failed to generate quiz. Please check API Key.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickStart = () => {
      // Mock Quiz for immediate testing without API key
      const mockQuiz: Quiz = {
          id: 'mock-1',
          title: 'General Knowledge Demo',
          questions: [
              {
                  id: 'q1',
                  text: 'Which planet is known as the Red Planet?',
                  options: ['Earth', 'Mars', 'Jupiter', 'Venus'],
                  correctAnswerIndex: 1,
                  timeLimit: 15
              },
              {
                  id: 'q2',
                  text: 'What is the largest ocean on Earth?',
                  options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
                  correctAnswerIndex: 3,
                  timeLimit: 15
              },
              {
                  id: 'q3',
                  text: 'Who wrote "Romeo and Juliet"?',
                  options: ['Charles Dickens', 'William Shakespeare', 'Mark Twain', 'Jane Austen'],
                  correctAnswerIndex: 1,
                  timeLimit: 15
              }
          ]
      };
      hostActions.createLobby(mockQuiz);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">QuizMind Host</h1>
          <p className="mt-2 text-lg text-slate-600">Create engaging quizzes instantly with AI.</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Generate with AI</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter a topic (e.g., 'Javascript History', '80s Movies')..."
                  className="flex-1 px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                />
                <button
                  onClick={handleGenerate}
                  disabled={loading || !topic}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
                >
                  {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                  Generate
                </button>
              </div>
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">Or start quickly</span>
              </div>
            </div>

            <button
              onClick={handleQuickStart}
              className="w-full group bg-white border-2 border-slate-200 hover:border-indigo-600 text-slate-700 hover:text-indigo-600 px-6 py-4 rounded-xl font-semibold flex items-center justify-center gap-3 transition-all"
            >
              <BookOpen className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Launch Demo Quiz (No API Key Required)
            </button>
          </div>

        </div>
        
        <div className="text-center text-slate-400 text-sm">
            <p>Opens a lobby where players can join using the generated PIN.</p>
        </div>
      </div>
    </div>
  );
};
