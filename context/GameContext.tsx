import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { GameState, Player, Quiz, Question, SocketEvent } from '../types';
import { socketService } from '../services/socketService';
import { audioService } from '../services/audioService';

interface GameContextState {
  role: 'HOST' | 'PLAYER' | 'NONE';
  gameState: GameState;
  gamePin: string;
  quiz: Quiz | null;
  currentQuestionIndex: number;
  players: Player[];
  timer: number;
  selfPlayerId: string | null;
  answersMap: Record<string, number>; // playerId -> answerIndex
  scores: Player[]; // Leaderboard
}

type Action =
  | { type: 'SET_ROLE'; payload: 'HOST' | 'PLAYER' }
  | { type: 'SET_GAME_STATE'; payload: GameState }
  | { type: 'SET_QUIZ'; payload: Quiz }
  | { type: 'SET_PIN'; payload: string }
  | { type: 'ADD_PLAYER'; payload: Player }
  | { type: 'UPDATE_PLAYERS'; payload: Player[] }
  | { type: 'SET_TIMER'; payload: number }
  | { type: 'NEXT_QUESTION' }
  | { type: 'RECORD_ANSWER'; payload: { playerId: string; answerIndex: number } }
  | { type: 'CALCULATE_SCORES' }
  | { type: 'RESET_GAME' }
  | { type: 'SET_SELF_ID'; payload: string };

const initialState: GameContextState = {
  role: 'NONE',
  gameState: GameState.IDLE,
  gamePin: '',
  quiz: null,
  currentQuestionIndex: 0,
  players: [],
  timer: 0,
  selfPlayerId: null,
  answersMap: {},
  scores: [],
};

const GameContext = createContext<{
  state: GameContextState;
  dispatch: React.Dispatch<Action>;
  hostActions: {
    createLobby: (quiz: Quiz) => void;
    startGame: () => void;
    nextQuestion: () => void;
    endGame: () => void;
  };
  playerActions: {
    joinGame: (nickname: string, avatarUrl: string) => void;
    submitAnswer: (answerIndex: number) => void;
  };
} | undefined>(undefined);

const gameReducer = (state: GameContextState, action: Action): GameContextState => {
  switch (action.type) {
    case 'SET_ROLE': return { ...state, role: action.payload };
    case 'SET_GAME_STATE': return { ...state, gameState: action.payload };
    case 'SET_QUIZ': return { ...state, quiz: action.payload };
    case 'SET_PIN': return { ...state, gamePin: action.payload };
    case 'ADD_PLAYER': 
      if (state.players.find(p => p.id === action.payload.id)) return state;
      return { ...state, players: [...state.players, action.payload] };
    case 'UPDATE_PLAYERS': return { ...state, players: action.payload };
    case 'SET_TIMER': return { ...state, timer: action.payload };
    case 'NEXT_QUESTION': return { 
      ...state, 
      currentQuestionIndex: state.currentQuestionIndex + 1, 
      answersMap: {}, 
      gameState: GameState.PLAYING_QUESTION 
    };
    case 'RECORD_ANSWER':
      return {
        ...state,
        answersMap: { ...state.answersMap, [action.payload.playerId]: action.payload.answerIndex }
      };
    case 'CALCULATE_SCORES':
      // This is usually server-side, but Host handles it here
      if (!state.quiz) return state;
      const question = state.quiz.questions[state.currentQuestionIndex];
      const newPlayers = state.players.map(p => {
        const answer = state.answersMap[p.id];
        if (answer === question.correctAnswerIndex) {
          // Simple scoring: 1000 base + remaining time * 10
          // In a real app, this calculation needs precise timestamps
          const points = 600 + (Math.ceil(state.timer) * 10);
          return { ...p, score: p.score + points, streak: p.streak + 1 };
        }
        return { ...p, streak: 0 };
      });
      // Sort by score
      const sorted = [...newPlayers].sort((a, b) => b.score - a.score);
      return { ...state, players: sorted, scores: sorted };
      
    case 'RESET_GAME': return { ...initialState };
    case 'SET_SELF_ID': return { ...state, selfPlayerId: action.payload };
    default: return state;
  }
};

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // --- HOST LOGIC SIDE EFFECTS ---
  useEffect(() => {
    // Only Host manages the timer
    let interval: any;
    if (state.role === 'HOST' && state.gameState === GameState.PLAYING_QUESTION) {
      interval = setInterval(() => {
        if (state.timer > 0) {
          const newTime = state.timer - 1;
          dispatch({ type: 'SET_TIMER', payload: newTime });
          socketService.emit(SocketEvent.TIMER_TICK, newTime); // Broadcast time
        } else {
          // Time is up
          clearInterval(interval);
          dispatch({ type: 'CALCULATE_SCORES' });
          dispatch({ type: 'SET_GAME_STATE', payload: GameState.QUESTION_RESULT });
          
          // Broadcast result state
          socketService.emit(SocketEvent.SHOW_RESULT, {
            answers: state.answersMap,
            leaderboard: state.players // Send updated scores
          });
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [state.role, state.gameState, state.timer, state.answersMap, state.players]);


  // --- SOCKET LISTENERS ---
  useEffect(() => {
    // Listeners for Everyone
    const handleGameStarted = (quiz: Quiz) => {
      dispatch({ type: 'SET_QUIZ', payload: quiz });
      dispatch({ type: 'SET_GAME_STATE', payload: GameState.PLAYING_QUESTION });
      // Sync timer from quiz settings
      dispatch({ type: 'SET_TIMER', payload: quiz.questions[0].timeLimit });
      audioService.playGameStart();
    };

    const handleTimerTick = (time: number) => {
      if (state.role === 'PLAYER') {
        dispatch({ type: 'SET_TIMER', payload: time });
      }
    };

    const handleRoomUpdated = (players: Player[]) => {
      if (state.role === 'PLAYER') {
        dispatch({ type: 'UPDATE_PLAYERS', payload: players });
      }
    };

    const handleNextQuestion = (index: number) => {
      if (state.role === 'PLAYER') {
        // Find the question time limit safely
        // In a real app, server sends the specific question metadata here
        // We rely on the quiz object already being loaded
        const q = state.quiz?.questions[index];
        if (q) {
           dispatch({ type: 'SET_TIMER', payload: q.timeLimit });
        }
        dispatch({ type: 'NEXT_QUESTION' }); 
      }
    };

    const handleShowResult = (payload: { answers: any, leaderboard: Player[] }) => {
      if (state.role === 'PLAYER') {
        dispatch({ type: 'UPDATE_PLAYERS', payload: payload.leaderboard });
        dispatch({ type: 'SET_GAME_STATE', payload: GameState.QUESTION_RESULT });
      }
    };

    const handleGameEnded = () => {
      dispatch({ type: 'SET_GAME_STATE', payload: GameState.GAME_OVER });
      audioService.playGameEnd();
    };

    // Host specific listeners
    const handleJoinRoom = (player: Player) => {
      if (state.role === 'HOST' && state.gameState === GameState.LOBBY) {
        dispatch({ type: 'ADD_PLAYER', payload: player });
        audioService.playJoin(); // Host hears when players join
        // Broadcast new player list to everyone
        // Need to use a timeout or effect to get latest state, but reducer is synchronous enough here for the list
        // Actually, we need to broadcast the *updated* list. We can't access new state immediately after dispatch in the same closure.
        // Workaround: We emit a slightly delayed update or handle it in a useEffect dependent on players.
      }
    };

    const handleSubmitAnswer = (payload: { playerId: string, answerIndex: number }) => {
      if (state.role === 'HOST' && state.gameState === GameState.PLAYING_QUESTION) {
        dispatch({ type: 'RECORD_ANSWER', payload });
      }
    };

    socketService.on(SocketEvent.GAME_STARTED, handleGameStarted);
    socketService.on(SocketEvent.TIMER_TICK, handleTimerTick);
    socketService.on(SocketEvent.ROOM_UPDATED, handleRoomUpdated);
    socketService.on(SocketEvent.NEW_QUESTION, handleNextQuestion);
    socketService.on(SocketEvent.SHOW_RESULT, handleShowResult);
    socketService.on(SocketEvent.GAME_ENDED, handleGameEnded);
    socketService.on(SocketEvent.JOIN_ROOM, handleJoinRoom);
    socketService.on(SocketEvent.SUBMIT_ANSWER, handleSubmitAnswer);

    return () => {
      socketService.off(SocketEvent.GAME_STARTED, handleGameStarted);
      socketService.off(SocketEvent.TIMER_TICK, handleTimerTick);
      socketService.off(SocketEvent.ROOM_UPDATED, handleRoomUpdated);
      socketService.off(SocketEvent.NEW_QUESTION, handleNextQuestion);
      socketService.off(SocketEvent.SHOW_RESULT, handleShowResult);
      socketService.off(SocketEvent.GAME_ENDED, handleGameEnded);
      socketService.off(SocketEvent.JOIN_ROOM, handleJoinRoom);
      socketService.off(SocketEvent.SUBMIT_ANSWER, handleSubmitAnswer);
    };
  }, [state.role, state.gameState, state.quiz]);

  // Effect to broadcast room updates when player list changes (Host only)
  useEffect(() => {
    if (state.role === 'HOST' && state.gameState === GameState.LOBBY) {
      socketService.emit(SocketEvent.ROOM_UPDATED, state.players);
    }
  }, [state.players, state.role, state.gameState]);


  // Actions
  const hostActions = {
    createLobby: (quiz: Quiz) => {
      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      dispatch({ type: 'SET_ROLE', payload: 'HOST' });
      dispatch({ type: 'SET_QUIZ', payload: quiz });
      dispatch({ type: 'SET_PIN', payload: pin });
      dispatch({ type: 'SET_GAME_STATE', payload: GameState.LOBBY });
    },
    startGame: () => {
      dispatch({ type: 'SET_GAME_STATE', payload: GameState.PLAYING_QUESTION });
      if (state.quiz) {
        dispatch({ type: 'SET_TIMER', payload: state.quiz.questions[0].timeLimit });
        socketService.emit(SocketEvent.GAME_STARTED, state.quiz);
        audioService.playGameStart();
      }
    },
    nextQuestion: () => {
      if (state.quiz && state.currentQuestionIndex < state.quiz.questions.length - 1) {
        dispatch({ type: 'NEXT_QUESTION' });
        const nextQ = state.quiz.questions[state.currentQuestionIndex + 1];
        dispatch({ type: 'SET_TIMER', payload: nextQ.timeLimit });
        socketService.emit(SocketEvent.NEW_QUESTION, state.currentQuestionIndex + 1);
      } else {
        dispatch({ type: 'SET_GAME_STATE', payload: GameState.GAME_OVER });
        socketService.emit(SocketEvent.GAME_ENDED, null);
        audioService.playGameEnd();
      }
    },
    endGame: () => {
       // Reset logic
       window.location.reload();
    }
  };

  const playerActions = {
    joinGame: (nickname: string, avatarUrl: string) => {
      const newPlayer: Player = {
        id: socketService.getMyId(),
        nickname,
        score: 0,
        streak: 0,
        avatarUrl: avatarUrl
      };
      dispatch({ type: 'SET_ROLE', payload: 'PLAYER' });
      dispatch({ type: 'SET_SELF_ID', payload: newPlayer.id });
      // In a real app, we would send the PIN too
      socketService.emit(SocketEvent.JOIN_ROOM, newPlayer);
      dispatch({ type: 'SET_GAME_STATE', payload: GameState.LOBBY }); // Optimistic update
    },
    submitAnswer: (answerIndex: number) => {
      if (state.selfPlayerId) {
        socketService.emit(SocketEvent.SUBMIT_ANSWER, {
          playerId: state.selfPlayerId,
          answerIndex
        });
      }
    }
  };

  return (
    <GameContext.Provider value={{ state, dispatch, hostActions, playerActions }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within a GameProvider");
  return context;
};