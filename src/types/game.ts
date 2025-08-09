export type Player = 'X' | 'O' | null;
export type GameMode = 'pvp' | 'pve';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible';
export type GameStatus = 'playing' | 'won' | 'draw';

export interface SmallBoard {
  cells: Player[];
  winner: Player;
  winningLine: number[] | null;
  isActive: boolean;
}

export interface UltimateGameState {
  boards: SmallBoard[];
  currentPlayer: Player;
  gameStatus: GameStatus;
  winner: Player;
  winningLine: number[] | null;
  activeBoard: number | null; // null means any board can be played
  firstPlayer: Player;
  xColor: string;
  oColor: string;
  scores: {
    X: number;
    O: number;
    draws: number;
  };
  lastMove: {
    boardIndex: number;
    cellIndex: number;
  } | null;
}

export interface GameConfig {
  mode: GameMode;
  difficulty: Difficulty;
  playerXName: string;
  playerOName: string;
}

// Legacy types for compatibility
export type GameState = UltimateGameState;