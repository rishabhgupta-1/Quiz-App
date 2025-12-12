import React, { useState, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { Quiz, Question } from '../../types';
import { Plus, Trash2, Save, Upload, Play, BookOpen, Check } from 'lucide-react';

export const HostDashboard: React.FC = () => {
  const { hostActions } = useGame();
  
  // Quiz Builder State
  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // New Question Form State
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState(['', '', '', '']);
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qTime, setQTime] = useState(20);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddQuestion = () => {
    if (!qText || qOptions.some(opt => !opt)) return;

    const newQuestion: Question = {
      id: crypto.randomUUID(),
      text: qText,
      options: [...qOptions],
      correctAnswerIndex: qCorrectIdx,
      timeLimit: qTime
    };

    setQuestions([...questions, newQuestion]);
    
    // Reset form
    setQText('');
    setQOptions(['', '', '', '']);
    setQCorrectIdx(0);
    setQTime(20);
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...qOptions];
    newOptions[index] = value;
    setQOptions(newOptions);
  };

  const handleStartCustomGame = () => {
    if (!quizTitle || questions.length === 0) return;
    
    const newQuiz: Quiz = {
      id: crypto.randomUUID(),
      title: quizTitle,
      questions: questions
    };
    
    hostActions.createLobby(newQuiz);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.title && Array.isArray(json.questions)) {
            // Basic validation
            setQuizTitle(json.title);
            // Ensure IDs exist
            const loadedQuestions = json.questions.map((q: any) => ({
                ...q,
                id: q.id || crypto.randomUUID(),
                timeLimit: q.timeLimit || 20
            }));
            setQuestions(loadedQuestions);
        } else {
            alert("Invalid JSON format. Needs 'title' and 'questions' array.");
        }
      } catch (err) {
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handleQuickStart = () => {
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
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Quiz Creator</h1>
            <p className="text-slate-500">Build your quiz or upload a JSON file.</p>
          </div>
          <div className="flex gap-3">
             <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".json"
                className="hidden"
             />
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition"
             >
                <Upload className="w-4 h-4" /> Import JSON
             </button>
             <button
                onClick={handleQuickStart}
                className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition"
             >
                <BookOpen className="w-4 h-4" /> Load Demo
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Form */}
            <div className="lg:col-span-2 space-y-6">
                
                {/* Quiz Title */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Quiz Title</label>
                    <input
                        type="text"
                        value={quizTitle}
                        onChange={(e) => setQuizTitle(e.target.value)}
                        placeholder="e.g. Science Class 101"
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition text-lg font-semibold"
                    />
                </div>

                {/* Add Question Form */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-slate-800">Add Question</h2>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Question Text</label>
                            <input
                                type="text"
                                value={qText}
                                onChange={(e) => setQText(e.target.value)}
                                placeholder="What is 2 + 2?"
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {qOptions.map((opt, idx) => (
                                <div key={idx} className="relative">
                                    <div className={`absolute left-3 top-3 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white
                                        ${idx === 0 ? 'bg-red-500' : idx === 1 ? 'bg-blue-500' : idx === 2 ? 'bg-yellow-500' : 'bg-green-500'}`}>
                                        {['A','B','C','D'][idx]}
                                    </div>
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                                        placeholder={`Option ${idx + 1}`}
                                        className={`w-full pl-12 pr-4 py-3 rounded-lg border focus:ring-2 outline-none
                                            ${qCorrectIdx === idx ? 'border-green-500 ring-1 ring-green-500 bg-green-50' : 'border-slate-300 focus:ring-indigo-500'}
                                        `}
                                    />
                                    <button 
                                        onClick={() => setQCorrectIdx(idx)}
                                        className={`absolute right-3 top-3 p-1 rounded-full transition-colors ${qCorrectIdx === idx ? 'text-green-600' : 'text-slate-300 hover:text-slate-500'}`}
                                        title="Mark as correct"
                                    >
                                        <Check className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center gap-4 pt-2">
                             <div className="w-32">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time (sec)</label>
                                <input
                                    type="number"
                                    value={qTime}
                                    onChange={(e) => setQTime(Number(e.target.value))}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                                    min="5"
                                    max="300"
                                />
                             </div>
                             <div className="flex-1 flex justify-end">
                                <button
                                    onClick={handleAddQuestion}
                                    disabled={!qText || qOptions.some(o => !o)}
                                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition shadow-md"
                                >
                                    <Plus className="w-5 h-5" /> Add to Quiz
                                </button>
                             </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Right Column: Preview & Action */}
            <div className="space-y-6">
                
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-indigo-100">
                    <h3 className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-4">Quiz Summary</h3>
                    
                    <div className="space-y-3 mb-6 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                        {questions.length === 0 ? (
                            <div className="text-center py-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                                No questions yet
                            </div>
                        ) : (
                            questions.map((q, idx) => (
                                <div key={q.id} className="group bg-slate-50 p-3 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors relative">
                                    <div className="flex justify-between items-start">
                                        <div className="flex gap-3">
                                            <span className="font-bold text-slate-400 text-sm">#{idx + 1}</span>
                                            <p className="text-sm font-semibold text-slate-800 line-clamp-2">{q.text}</p>
                                        </div>
                                        <button 
                                            onClick={() => removeQuestion(q.id)}
                                            className="text-slate-300 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="mt-2 flex gap-2">
                                        <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">{q.timeLimit}s</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                        <div className="flex justify-between text-sm text-slate-600 mb-4">
                            <span>Total Questions:</span>
                            <span className="font-bold">{questions.length}</span>
                        </div>
                        <button 
                            onClick={handleStartCustomGame}
                            disabled={!quizTitle || questions.length === 0}
                            className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold shadow-lg shadow-green-500/20 transition-all flex items-center justify-center gap-2 transform active:scale-95"
                        >
                            <Play className="fill-current w-5 h-5" /> Start Hosting
                        </button>
                    </div>
                </div>

            </div>

        </div>
      </div>
    </div>
  );
};