export enum GameState {
  IDLE = 'IDLE',
  LOBBY = 'LOBBY',
  PLAYING_QUESTION = 'PLAYING_QUESTION',
  QUESTION_RESULT = 'QUESTION_RESULT',
  GAME_OVER = 'GAME_OVER',
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  timeLimit: number; // in seconds
}

export interface Player {
  id: string;
  nickname: string;
  score: number;
  lastAnswerTime?: number; // Used for tie-breaking based on speed
  streak: number;
  avatarId?: number; // Deprecated in favor of avatarUrl
  avatarUrl: string;
}

export interface Quiz {
  id: string;
  title: string;
  questions: Question[];
}

// Events for the Mock Socket Protocol
export enum SocketEvent {
  // Client -> Host
  JOIN_ROOM = 'JOIN_ROOM',
  SUBMIT_ANSWER = 'SUBMIT_ANSWER',
  
  // Host -> Client (Broadcast)
  ROOM_UPDATED = 'ROOM_UPDATED', // Updates player list in lobby
  GAME_STARTED = 'GAME_STARTED',
  NEW_QUESTION = 'NEW_QUESTION',
  TIMER_TICK = 'TIMER_TICK',
  SHOW_RESULT = 'SHOW_RESULT', // Show correct answer for current question
  GAME_ENDED = 'GAME_ENDED',
}

export interface SocketMessage {
  type: SocketEvent;
  payload: any;
  senderId?: string; // To identify who sent the message (Player ID or Host)
}