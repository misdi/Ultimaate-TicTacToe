import { Player, Difficulty, SmallBoard, UltimateGameState } from '../types/game';
import { 
  checkSmallBoardWinner, 
  checkUltimateBoardWinner, 
  isSmallBoardDraw, 
  isUltimateBoardDraw, 
  getAvailableBoards,
  getAvailableMovesInBoard
} from './gameLogic';

export class AIPlayer {
  private difficulty: Difficulty;

  constructor(difficulty: Difficulty) {
    this.difficulty = difficulty;
  }

  public makeMove(gameState: UltimateGameState, aiPlayer: Player): { boardIndex: number; cellIndex: number } | null {
    const availableBoards = getAvailableBoards(gameState.boards, gameState.activeBoard, aiPlayer);
    
    if (availableBoards.length === 0) return null;

    // Debug logging
    console.log('AI Move - Available boards:', availableBoards);
    console.log('AI Move - Active board:', gameState.activeBoard);
    console.log('AI Move - Board states:', gameState.boards.map((b, i) => ({ 
      index: i, 
      isActive: b.isActive, 
      winner: b.winner,
      emptyCells: b.cells.filter(c => c === null).length
    })));
    switch (this.difficulty) {
      case 'easy':
        return this.getRandomMove(gameState, availableBoards);
      case 'medium':
        return Math.random() < 0.7 ? this.getBestMove(gameState, aiPlayer, availableBoards) : this.getRandomMove(gameState, availableBoards);
      case 'hard':
        return this.getBestMove(gameState, aiPlayer, availableBoards);
      case 'impossible':
        return this.getMinimaxMove(gameState, aiPlayer, availableBoards);
      default:
        return this.getRandomMove(gameState, availableBoards);
    }
  }

  private getRandomMove(gameState: UltimateGameState, availableBoards: number[]): { boardIndex: number; cellIndex: number } | null {
    const validMoves: { boardIndex: number; cellIndex: number }[] = [];
    
    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        validMoves.push({ boardIndex, cellIndex });
      }
    }
    
    console.log('AI Random Move - Valid moves:', validMoves);
    
    if (validMoves.length === 0) return null;
    const selectedMove = validMoves[Math.floor(Math.random() * validMoves.length)];
    console.log('AI Random Move - Selected:', selectedMove);
    return selectedMove;
  }

  private getBestMove(gameState: UltimateGameState, aiPlayer: Player, availableBoards: number[]): { boardIndex: number; cellIndex: number } | null {
    const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
    
    // 1. Try to win the ultimate game
    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        if (this.wouldWinUltimateGame(gameState, boardIndex, cellIndex, aiPlayer)) {
          return { boardIndex, cellIndex };
        }
      }
    }

    // 2. Block opponent from winning ultimate game
    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        if (this.wouldWinUltimateGame(gameState, boardIndex, cellIndex, humanPlayer)) {
          return { boardIndex, cellIndex };
        }
      }
    }

    // 3. Try to win a small board
    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        if (this.wouldWinSmallBoard(gameState.boards[boardIndex], cellIndex, aiPlayer)) {
          return { boardIndex, cellIndex };
        }
      }
    }

    // 4. Block opponent from winning a small board
    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        if (this.wouldWinSmallBoard(gameState.boards[boardIndex], cellIndex, humanPlayer)) {
          return { boardIndex, cellIndex };
        }
      }
    }

    // 5. Strategic positioning - prefer center positions
    const strategicMoves: { boardIndex: number; cellIndex: number; priority: number }[] = [];
    
    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        let priority = 0;
        
        // Prefer center of small boards
        if (cellIndex === 4) priority += 3;
        // Prefer corners
        if ([0, 2, 6, 8].includes(cellIndex)) priority += 2;
        // Prefer center boards in ultimate grid
        if (boardIndex === 4) priority += 2;
        // Prefer corner boards
        if ([0, 2, 6, 8].includes(boardIndex)) priority += 1;
        
        strategicMoves.push({ boardIndex, cellIndex, priority });
      }
    }
    
    if (strategicMoves.length > 0) {
      strategicMoves.sort((a, b) => b.priority - a.priority);
      const bestPriority = strategicMoves[0].priority;
      const bestMoves = strategicMoves.filter(move => move.priority === bestPriority);
      const randomBest = bestMoves[Math.floor(Math.random() * bestMoves.length)];
      return { boardIndex: randomBest.boardIndex, cellIndex: randomBest.cellIndex };
    }

    // 6. Fallback to random
    return this.getRandomMove(gameState, availableBoards);
  }

  private getMinimaxMove(gameState: UltimateGameState, aiPlayer: Player, availableBoards: number[]): { boardIndex: number; cellIndex: number } | null {
    const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
    let bestScore = -Infinity;
    let bestMove: { boardIndex: number; cellIndex: number } | null = null;

    for (const boardIndex of availableBoards) {
      const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
      for (const cellIndex of availableCells) {
        const newGameState = this.simulateMove(gameState, boardIndex, cellIndex, aiPlayer);
        const score = this.minimax(newGameState, 3, false, aiPlayer, humanPlayer); // Limited depth for performance
        
        if (score > bestScore) {
          bestScore = score;
          bestMove = { boardIndex, cellIndex };
        }
      }
    }

    return bestMove || this.getRandomMove(gameState, availableBoards);
  }

  private minimax(gameState: UltimateGameState, depth: number, isMaximizing: boolean, aiPlayer: Player, humanPlayer: Player): number {
    const { winner } = checkUltimateBoardWinner(gameState.boards);
    
    // Terminal states
    if (winner === aiPlayer) return 100 - depth;
    if (winner === humanPlayer) return depth - 100;
    if (isUltimateBoardDraw(gameState.boards)) return 0;
    if (depth === 0) return this.evaluatePosition(gameState, aiPlayer);

    const availableBoards = getAvailableBoards(gameState.boards, gameState.activeBoard, isMaximizing ? aiPlayer : humanPlayer);
    
    if (isMaximizing) {
      let bestScore = -Infinity;
      for (const boardIndex of availableBoards) {
        const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
        for (const cellIndex of availableCells) {
          const newGameState = this.simulateMove(gameState, boardIndex, cellIndex, aiPlayer);
          const score = this.minimax(newGameState, depth - 1, false, aiPlayer, humanPlayer);
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (const boardIndex of availableBoards) {
        const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
        for (const cellIndex of availableCells) {
          const newGameState = this.simulateMove(gameState, boardIndex, cellIndex, humanPlayer);
          const score = this.minimax(newGameState, depth - 1, true, aiPlayer, humanPlayer);
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  private evaluatePosition(gameState: UltimateGameState, aiPlayer: Player): number {
    const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
    let score = 0;

    // Evaluate small board wins
    gameState.boards.forEach(board => {
      if (board.winner === aiPlayer) score += 10;
      if (board.winner === humanPlayer) score -= 10;
    });

    // Evaluate potential wins
    gameState.boards.forEach(board => {
      if (!board.winner) {
        score += this.evaluateSmallBoard(board.cells, aiPlayer) * 0.1;
      }
    });

    return score;
  }

  private evaluateSmallBoard(cells: Player[], player: Player): number {
    let score = 0;
    const opponent = player === 'X' ? 'O' : 'X';

    // Check each winning combination
    const winningCombinations = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const combo of winningCombinations) {
      const [a, b, c] = combo;
      const line = [cells[a], cells[b], cells[c]];
      
      const playerCount = line.filter(cell => cell === player).length;
      const opponentCount = line.filter(cell => cell === opponent).length;
      const emptyCount = line.filter(cell => cell === null).length;

      if (opponentCount === 0) {
        if (playerCount === 2 && emptyCount === 1) score += 5;
        else if (playerCount === 1 && emptyCount === 2) score += 1;
      }
      
      if (playerCount === 0) {
        if (opponentCount === 2 && emptyCount === 1) score -= 5;
        else if (opponentCount === 1 && emptyCount === 2) score -= 1;
      }
    }

    return score;
  }

  private wouldWinUltimateGame(gameState: UltimateGameState, boardIndex: number, cellIndex: number, player: Player): boolean {
    const newGameState = this.simulateMove(gameState, boardIndex, cellIndex, player);
    const { winner } = checkUltimateBoardWinner(newGameState.boards);
    return winner === player;
  }

  private wouldWinSmallBoard(board: SmallBoard, cellIndex: number, player: Player): boolean {
    const testCells = [...board.cells];
    testCells[cellIndex] = player;
    const { winner } = checkSmallBoardWinner(testCells);
    return winner === player;
  }

  private simulateMove(gameState: UltimateGameState, boardIndex: number, cellIndex: number, player: Player): UltimateGameState {
    const newBoards = gameState.boards.map((board, index) => {
      if (index === boardIndex) {
        const newCells = [...board.cells];
        newCells[cellIndex] = player;
        const { winner, winningLine } = checkSmallBoardWinner(newCells);
        return {
          ...board,
          cells: newCells,
          winner,
          winningLine
        };
      }
      return { ...board };
    });

    // Determine next active board - cell index determines target board
    const targetBoard = newBoards[cellIndex];
    const nextActiveBoard = (targetBoard.winner !== null || isSmallBoardDraw(targetBoard.cells)) 
      ? null  // Target board completed, any board available
      : cellIndex; // Must play in board corresponding to cell index

    // Update board active states
    const updatedBoards = newBoards.map((board, index) => {
      let isActive = false;
      
      if (nextActiveBoard !== null) {
        isActive = index === nextActiveBoard;
      } else {
        isActive = board.winner === null && !isSmallBoardDraw(board.cells);
      }
      
      return {
        ...board,
        isActive
      };
    });

    // Always alternate players: X -> O -> X -> O
    const nextPlayer: Player = player === 'X' ? 'O' : 'X';
    return {
      ...gameState,
      boards: updatedBoards,
      activeBoard: nextActiveBoard,
      currentPlayer: nextPlayer
    };
  }
}