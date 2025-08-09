import { Player, SmallBoard } from '../types/game';

export const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6] // diagonals
];

export const checkWinner = (board: Player[]): { winner: Player; winningLine: number[] | null } => {
  for (const combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winningLine: combination };
    }
  }
  return { winner: null, winningLine: null };
};

export const checkSmallBoardWinner = (cells: Player[]): { winner: Player; winningLine: number[] | null } => {
  return checkWinner(cells);
};

export const checkUltimateBoardWinner = (boards: SmallBoard[]): { winner: Player; winningLine: number[] | null } => {
  const boardWinners = boards.map(board => board.winner);
  return checkWinner(boardWinners);
};

export const isDraw = (board: Player[]): boolean => {
  return board.every(cell => cell !== null) && !checkWinner(board).winner;
};

export const isSmallBoardDraw = (cells: Player[]): boolean => {
  return isDraw(cells);
};

export const isUltimateBoardDraw = (boards: SmallBoard[]): boolean => {
  // Game is a draw if all small boards are either won or drawn, and no ultimate winner
  const allBoardsComplete = boards.every(board => 
    board.winner !== null || isSmallBoardDraw(board.cells)
  );
  const { winner } = checkUltimateBoardWinner(boards);
  return allBoardsComplete && !winner;
};

export const getAvailableMoves = (board: Player[]): number[] => {
  return board.map((cell, index) => cell === null ? index : -1).filter(index => index !== -1);
};

export const getAvailableBoards = (boards: SmallBoard[], activeBoard: number | null, currentPlayer?: Player): number[] => {
  // Get all playable boards (not won and not drawn)
  const playableBoards = boards
    .map((board, index) => {
      if (board.winner !== null || isSmallBoardDraw(board.cells)) {
        return -1; // Board is completed
      }
      return index;
    })
    .filter(index => index !== -1);

  // If no playable boards, return empty array
  if (playableBoards.length === 0) {
    return [];
  }
  
  if (activeBoard !== null) {
    const targetBoard = boards[activeBoard];
    
    // If target board is completed, allow choice from all fair boards
    if (targetBoard.winner !== null || isSmallBoardDraw(targetBoard.cells)) {
      return getFairBoards(boards, playableBoards, currentPlayer);
    }
    
    // If target board is unfair, allow choice from all fair boards
    if (isBoardUnfair(targetBoard, currentPlayer)) {
      return getFairBoards(boards, playableBoards, currentPlayer);
    }
    
    // Target board is fair and playable
    return [activeBoard];
  }
  
  // First move or free choice - return all fair boards
  return getFairBoards(boards, playableBoards, currentPlayer);
};

// Player-aware fairness check - considers whose turn it is
const isBoardUnfair = (board: SmallBoard, currentPlayer?: Player): boolean => {
  const cells = board.cells;
  const xCount = cells.filter(cell => cell === 'X').length;
  const oCount = cells.filter(cell => cell === 'O').length;
  const emptyCount = cells.filter(cell => cell === null).length;
  
  // If board is empty or has only 1 piece, it's always fair
  const totalPieces = xCount + oCount;
  if (totalPieces <= 1) {
    return false;
  }
  
  // If we don't know the current player, use the old logic
  if (!currentPlayer) {
    const dominanceDifference = Math.abs(xCount - oCount);
    if (dominanceDifference >= 3) return true;
    if (dominanceDifference >= 2 && emptyCount <= 3) return true;
    if (totalPieces >= 4 && Math.max(xCount, oCount) / totalPieces >= 0.75) return true;
    if (totalPieces >= 5 && dominanceDifference >= 2) return true;
    return false;
  }
  
  // PLAYER-AWARE FAIRNESS RULES:
  const currentPlayerCount = currentPlayer === 'X' ? xCount : oCount;
  const opponentCount = currentPlayer === 'X' ? oCount : xCount;
  const playerDisadvantage = opponentCount - currentPlayerCount;
  
  // 1. If opponent has 2+ more pieces, it's unfair for current player
  if (playerDisadvantage >= 2) {
    return true;
  }
  
  // 2. If opponent has 1+ more pieces and board is nearly full, it's unfair
  if (playerDisadvantage >= 1 && emptyCount <= 2) {
    return true;
  }
  
  // 3. If opponent has 66%+ of pieces when there are 3+ pieces, it's unfair
  if (totalPieces >= 3 && opponentCount / totalPieces >= 0.67) {
    return true;
  }
  
  // 4. Special case: if opponent has all pieces and current player has none
  if (opponentCount >= 2 && currentPlayerCount === 0) {
    return true;
  }
  
  return false;
};

// Get fair boards with intelligent fallback
const getFairBoards = (boards: SmallBoard[], playableBoards: number[], currentPlayer?: Player): number[] => {
  // Get truly fair boards
  const fairBoards = playableBoards.filter(index => !isBoardUnfair(boards[index], currentPlayer));
  
  // If we have fair boards, return them
  if (fairBoards.length >= 1) {
    return fairBoards;
  }
  
  // FALLBACK: If no fair boards exist, find the "least unfair" boards
  const boardFairness = playableBoards.map(index => {
    const board = boards[index];
    const cells = board.cells;
    const xCount = cells.filter(cell => cell === 'X').length;
    const oCount = cells.filter(cell => cell === 'O').length;
    
    if (!currentPlayer) {
      // Fallback to old logic if no current player
      const dominanceDifference = Math.abs(xCount - oCount);
      return { index, unfairnessScore: dominanceDifference * 10 };
    }
    
    const currentPlayerCount = currentPlayer === 'X' ? xCount : oCount;
    const opponentCount = currentPlayer === 'X' ? oCount : xCount;
    const playerDisadvantage = opponentCount - currentPlayerCount;
    
    // Calculate unfairness score for current player (lower is better)
    let unfairnessScore = Math.max(0, playerDisadvantage) * 20;
    
    // Extra penalty if opponent dominates the board
    const totalPieces = xCount + oCount;
    if (totalPieces >= 2) {
      const opponentDominance = opponentCount / totalPieces;
      unfairnessScore += opponentDominance * 30;
    }
    
    return { index, unfairnessScore };
  });
  
  // Sort by fairness (lowest unfairness score first)
  boardFairness.sort((a, b) => a.unfairnessScore - b.unfairnessScore);
  
  // Return the most fair boards (allow multiple if they have similar fairness)
  const bestScore = boardFairness[0].unfairnessScore;
  const bestBoards = boardFairness
    .filter(board => board.unfairnessScore <= bestScore + 10) // Allow small tolerance
    .map(board => board.index);
  
  return bestBoards;
};

export const getAvailableMovesInBoard = (board: SmallBoard): number[] => {
  if (board.winner !== null || isSmallBoardDraw(board.cells)) {
    return [];
  }
  return getAvailableMoves(board.cells);
};

export const isGameOver = (boards: SmallBoard[]): boolean => {
  const { winner } = checkUltimateBoardWinner(boards);
  return !!winner || isUltimateBoardDraw(boards);
};

export const createEmptySmallBoard = (): SmallBoard => ({
  cells: Array(9).fill(null),
  winner: null,
  winningLine: null,
  isActive: false
});

export const createEmptyUltimateBoard = (): SmallBoard[] => {
  const boards = Array(9).fill(null).map(() => createEmptySmallBoard());
  
  // Initially, all boards should be active (first move can be anywhere)
  boards.forEach(board => {
    board.isActive = true;
  });
  
  return boards;
};