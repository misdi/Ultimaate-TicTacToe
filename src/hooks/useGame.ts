import { useState, useCallback, useEffect } from 'react';
import { UltimateGameState, Player, GameConfig, SmallBoard } from '../types/game';
import { 
  checkSmallBoardWinner, 
  checkUltimateBoardWinner, 
  isSmallBoardDraw, 
  isUltimateBoardDraw,
  createEmptyUltimateBoard,
  getAvailableBoards,
  getAvailableMovesInBoard
} from '../utils/gameLogic';
import { AIPlayer } from '../utils/aiPlayer';
import { useAudio } from './useAudio';

export const useGame = (config: GameConfig) => {
  const { playMoveSound, playWinSound, playDrawSound, playAIThinkingSound } = useAudio();
  
  const [gameState, setGameState] = useState<UltimateGameState>({
    boards: createEmptyUltimateBoard(),
    currentPlayer: 'X',
    gameStatus: 'playing',
    winner: null,
    winningLine: null,
    activeBoard: null, // null means any board can be played
    firstPlayer: 'X',
    xColor: 'from-blue-400 to-blue-600',
    oColor: 'from-teal-400 to-teal-600',
    scores: { X: 0, O: 0, draws: 0 },
    lastMove: null
  });

  const [isAIThinking, setIsAIThinking] = useState(false);
  const [aiPlayer] = useState(() => new AIPlayer(config.difficulty));

  // Handle AI move
  useEffect(() => {
    if (config.mode === 'pve' && 
        gameState.currentPlayer === 'O' && 
        gameState.gameStatus === 'playing' && 
        !isAIThinking) {
      
      setIsAIThinking(true);
      playAIThinkingSound();
      
      setTimeout(() => {
        const aiMove = aiPlayer.makeMove(gameState, 'O');
        if (aiMove) {
          makeAIMove(aiMove.boardIndex, aiMove.cellIndex);
        }
        setIsAIThinking(false);
      }, 1000);
    }
  }, [gameState.currentPlayer, gameState.gameStatus, isAIThinking, config.mode]);

  const makeMove = useCallback((boardIndex: number, cellIndex: number) => {
    if (gameState.gameStatus !== 'playing' || isAIThinking) {
      return;
    }

    // Validate move
    if (!isValidMove(boardIndex, cellIndex)) {
      playErrorSound();
      return;
    }

    playMoveSound();
    executeMove(boardIndex, cellIndex, gameState.currentPlayer);
  }, [gameState, isAIThinking, playMoveSound]);

  const isValidMove = useCallback((boardIndex: number, cellIndex: number) => {
    // Check if this board is playable
    const availableBoards = getAvailableBoards(gameState.boards, gameState.activeBoard, gameState.currentPlayer);
    if (!availableBoards.includes(boardIndex)) {
      return false;
    }

    // Check if this cell is available
    const availableCells = getAvailableMovesInBoard(gameState.boards[boardIndex]);
    if (!availableCells.includes(cellIndex)) {
      return false;
    }

    return true;
  }, [gameState.boards, gameState.activeBoard]);
  const makeAIMove = useCallback((boardIndex: number, cellIndex: number) => {
    // Validate AI move
    if (!isValidMove(boardIndex, cellIndex)) {
      console.error('AI attempted invalid move:', { boardIndex, cellIndex });
      return;
    }
    
    playMoveSound();
    executeMove(boardIndex, cellIndex, 'O');
  }, [playMoveSound, isValidMove]);

  const executeMove = useCallback((boardIndex: number, cellIndex: number, player: Player) => {
    setGameState(prevState => {
      // Always alternate players: X -> O -> X -> O
      const nextPlayer: Player = player === 'X' ? 'O' : 'X';
      
      const newBoards = prevState.boards.map((board, index) => {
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

      // Determine next active board - the cell index determines which board is next active
      const targetBoard = newBoards[cellIndex];
      
      // Always set the target board initially, but getAvailableBoards will handle fairness
      const nextActiveBoard = cellIndex;

      // Update active boards based on next active board
      const updatedBoards = newBoards.map((board, index) => {
        // Use getAvailableBoards to determine which boards should be active
        const availableBoards = getAvailableBoards(newBoards, nextActiveBoard, nextPlayer);
        const isActive = availableBoards.includes(index);

        return {
          ...board,
          isActive
        };
      });

      // Check for ultimate game winner
      const { winner: ultimateWinner, winningLine: ultimateWinningLine } = checkUltimateBoardWinner(updatedBoards);
      const isUltimateDraw = isUltimateBoardDraw(updatedBoards);
      
      let newGameStatus: 'playing' | 'won' | 'draw' = 'playing';
      let newScores = { ...prevState.scores };

      if (ultimateWinner) {
        newGameStatus = 'won';
        newScores[ultimateWinner] += 1;
        playWinSound();
      } else if (isUltimateDraw) {
        newGameStatus = 'draw';
        newScores.draws += 1;
        playDrawSound();
      }

      return {
        ...prevState,
        boards: updatedBoards,
        currentPlayer: nextPlayer,
        gameStatus: newGameStatus,
        winner: ultimateWinner,
        winningLine: ultimateWinningLine,
        activeBoard: nextActiveBoard, // This will be used by getAvailableBoards for logic
        scores: newScores,
        lastMove: { boardIndex, cellIndex }
      };
    });
  }, [playWinSound, playDrawSound]);

  const resetGame = useCallback(() => {
    const newFirstPlayer: Player = gameState.firstPlayer === 'X' ? 'O' : 'X';
    const initialBoards = createEmptyUltimateBoard();
    
    // Make all boards active initially
    initialBoards.forEach(board => {
      board.isActive = true;
    });
    
    setGameState(prev => ({
      ...prev,
      boards: initialBoards,
      currentPlayer: newFirstPlayer,
      gameStatus: 'playing',
      winner: null,
      winningLine: null,
      activeBoard: null,
      firstPlayer: newFirstPlayer,
      lastMove: null
    }));
    setIsAIThinking(false);
  }, [gameState.firstPlayer]);

  const newGame = useCallback(() => {
    const initialBoards = createEmptyUltimateBoard();
    
    // Make all boards active initially
    initialBoards.forEach(board => {
      board.isActive = true;
    });
    
    setGameState(prev => ({
      ...prev,
      boards: initialBoards,
      currentPlayer: 'X',
      gameStatus: 'playing',
      winner: null,
      winningLine: null,
      activeBoard: null,
      firstPlayer: 'X',
      scores: { X: 0, O: 0, draws: 0 },
      lastMove: null
    }));
    setIsAIThinking(false);
  }, []);

  return {
    gameState,
    isAIThinking,
    makeMove,
    resetGame,
    newGame
  };
};