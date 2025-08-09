import React from 'react';
import { Player, SmallBoard, UltimateGameState } from '../types/game';
import { useAudio } from '../hooks/useAudio';

import { getAvailableBoards } from '../utils/gameLogic';

interface UltimateGameBoardProps {
  gameState: UltimateGameState;
  onCellClick: (boardIndex: number, cellIndex: number) => void;
  disabled?: boolean;
}

export const UltimateGameBoard: React.FC<UltimateGameBoardProps> = ({ 
  gameState, 
  onCellClick, 
  disabled = false
}) => {
  const { playErrorSound } = useAudio();

  const handleCellClick = (boardIndex: number, cellIndex: number) => {
    if (disabled) {
      playErrorSound();
      return;
    }
    
    // Additional validation - check if the board is actually playable
    const board = gameState.boards[boardIndex];
    if (!board.isActive || board.winner !== null || board.cells[cellIndex] !== null) {
      playErrorSound();
      return;
    }
    
    onCellClick(boardIndex, cellIndex);
  };

  const getSmallBoardClasses = (board: SmallBoard, boardIndex: number) => {
    const isWinningBoard = gameState.winningLine?.includes(boardIndex);
    const isActive = board.isActive;
    const isWon = board.winner !== null;
    const isLastMoveBoard = gameState.lastMove?.boardIndex === boardIndex;
    
    let baseClasses = `
      relative p-2 rounded-xl transition-all duration-300 transform
      border-2 backdrop-blur-sm overflow-hidden
    `;

    if (isWinningBoard) {
      baseClasses += `
        animate-pulse bg-gradient-to-br from-yellow-400/40 to-orange-400/40 
        border-yellow-400/80 shadow-lg shadow-yellow-400/30 scale-105
      `;
    } else if (isWon) {
      const winnerColor = board.winner === 'X' ? 'blue' : 'teal';
      baseClasses += `
        bg-gradient-to-br from-${winnerColor}-400/30 to-${winnerColor}-600/30
        border-${winnerColor}-400/60 shadow-lg shadow-${winnerColor}-400/20
      `;
    } else if (isActive && !disabled) {
      baseClasses += `
        border-white/70 bg-white/20 shadow-xl shadow-white/20
        ring-2 ring-white/50 ring-offset-2 ring-offset-transparent
        hover:scale-105 hover:shadow-2xl hover:shadow-white/30
      `;
    } else if (isLastMoveBoard) {
      baseClasses += `
        border-purple-400/60 bg-purple-400/20 shadow-lg shadow-purple-400/20
      `;
    } else {
      baseClasses += `
        border-white/30 bg-white/10 opacity-60
      `;
    }

    return baseClasses;
  };

  const getCellClasses = (board: SmallBoard, boardIndex: number, cellIndex: number, cell: Player) => {
    const isWinningCell = board.winningLine?.includes(cellIndex);
    const isEmpty = !cell;
    const isActive = board.isActive && !disabled;
    const isBoardWon = board.winner !== null;
    const isLastMove = gameState.lastMove?.boardIndex === boardIndex && gameState.lastMove?.cellIndex === cellIndex;
    
    let baseClasses = `
      relative w-full h-full rounded-lg transition-all duration-200 transform
      border border-white/30 backdrop-blur-sm overflow-hidden
      flex items-center justify-center text-lg font-black
      min-h-[32px] aspect-square
    `;

    if (isEmpty && isActive && !isBoardWon) {
      baseClasses += `
        bg-white/10 hover:bg-white/25 hover:border-white/60
        hover:scale-110 cursor-pointer active:scale-95
        hover:shadow-lg hover:shadow-white/20
      `;
    } else if (isEmpty) {
      baseClasses += `
        bg-white/5 cursor-not-allowed opacity-40
      `;
    } else {
      baseClasses += `
        bg-white/15 shadow-sm
        ${isWinningCell ? 'animate-pulse bg-gradient-to-br from-yellow-400/30 to-orange-400/30 border-yellow-400/70' : ''}
        ${isLastMove ? 'ring-2 ring-purple-400/70 bg-purple-400/20' : ''}
      `;
    }

    return baseClasses;
  };

  const renderSmallBoardOverlay = (board: SmallBoard) => {
    if (!board.winner) return null;

    const winnerColor = board.winner === 'X' ? 'blue' : 'teal';
    const symbol = board.winner === 'X' ? '✕' : '○';

    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-xl z-10">
        <div className={`text-6xl font-black text-${winnerColor}-300 drop-shadow-2xl animate-pulse`}>
          {symbol}
        </div>
      </div>
    );
  };

  const renderSymbol = (cell: Player, isWinning: boolean, isLastMove: boolean) => {
    if (!cell) return null;

    const symbolClasses = `
      font-black drop-shadow-lg transition-all duration-300
      ${isWinning ? 'animate-bounce text-yellow-300' : ''}
      ${isLastMove ? 'animate-pulse' : ''}
    `;

    if (cell === 'X') {
      return (
        <span className={`${symbolClasses} text-blue-300`}>
          ✕
        </span>
      );
    } else {
      return (
        <span className={`${symbolClasses} text-teal-300`}>
          ○
        </span>
      );
    }
  };

  return (
    <div className="relative">
      {/* Ultimate board container */}
      <div className="relative p-4 bg-white/10 rounded-3xl border-2 border-white/30 shadow-2xl backdrop-blur-xl">
        {/* Decorative corners */}
        <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-white/50 rounded-tl-lg" />
        <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-white/50 rounded-tr-lg" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-white/50 rounded-bl-lg" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-white/50 rounded-br-lg" />
        
        {/* Ultimate grid - 3x3 of small boards */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-2xl mx-auto">
          {gameState.boards.map((board, boardIndex) => (
            <div
              key={boardIndex}
              className={getSmallBoardClasses(board, boardIndex)}
            >
              {/* Small board overlay for won boards */}
              {renderSmallBoardOverlay(board)}
              
              {/* Small board grid - 3x3 cells */}
              <div className="grid grid-cols-3 gap-1 relative z-0">
                {board.cells.map((cell, cellIndex) => (
                  <button
                    key={cellIndex}
                    className={getCellClasses(board, boardIndex, cellIndex, cell)}
                    onClick={() => handleCellClick(boardIndex, cellIndex)}
                    disabled={disabled || !!cell || !board.isActive || board.winner !== null}
                  >
                    {renderSymbol(
                      cell, 
                      board.winningLine?.includes(cellIndex) || false,
                      gameState.lastMove?.boardIndex === boardIndex && gameState.lastMove?.cellIndex === cellIndex
                    )}
                    
                    {/* Empty cell hint */}
                    {!cell && board.isActive && !disabled && !board.winner && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-40 transition-opacity duration-200">
                        <div className="w-3 h-3 border border-dashed border-white/60 rounded-full" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              
              {/* Board index indicator */}
              <div className="absolute top-1 left-1 text-xs text-white/50 font-bold">
                {boardIndex + 1}
              </div>
            </div>
          ))}
        </div>
        
        {/* Ultimate winning line animation */}
        {gameState.winningLine && gameState.gameStatus === 'won' && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div 
              className="absolute bg-gradient-to-r from-transparent via-yellow-400 to-transparent animate-pulse shadow-lg shadow-yellow-400/50" 
              style={{
                ...getUltimateWinningLineStyle(gameState.winningLine),
                transformOrigin: 'center'
              }} 
            />
          </div>
        )}
      </div>
      
      {/* Board glow effect */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-teal-500/20 rounded-3xl blur-xl animate-pulse" />
      
      {/* Game instructions */}
      <div className="mt-4 text-center">
        {(() => {
          const availableBoardIndices = getAvailableBoards(gameState.boards, gameState.activeBoard, gameState.currentPlayer);
          const availableBoards = availableBoardIndices.map(index => index + 1);
          
          const currentPlayer = gameState.currentPlayer === 'X' ? 'X' : 'O';
          const targetBoardIndex = gameState.lastMove?.cellIndex;
          const targetBoard = targetBoardIndex !== undefined ? gameState.boards[targetBoardIndex] : null;
          
          // Check if target board is unfair for current player
          const isTargetUnfair = targetBoard && targetBoardIndex !== undefined ? (() => {
            const cells = targetBoard.cells;
            const xCount = cells.filter(cell => cell === 'X').length;
            const oCount = cells.filter(cell => cell === 'O').length;
            
            const currentPlayerCount = currentPlayer === 'X' ? xCount : oCount;
            const opponentCount = currentPlayer === 'X' ? oCount : xCount;
            const playerDisadvantage = opponentCount - currentPlayerCount;
            const emptyCount = cells.filter(cell => cell === null).length;
            const totalPieces = xCount + oCount;
            
            // Same logic as isBoardUnfair function
            if (playerDisadvantage >= 2) return true;
            if (playerDisadvantage >= 1 && emptyCount <= 2) return true;
            if (totalPieces >= 3 && opponentCount / totalPieces >= 0.67) return true;
            if (opponentCount >= 2 && currentPlayerCount === 0) return true;
            
            return false;
          })() : false;
          
          if (availableBoards.length === 1) {
            return (
              <div className="text-white/70 text-sm font-medium">
                <p>{currentPlayer} must play in board {availableBoards[0]}</p>
                {targetBoardIndex !== undefined && targetBoardIndex + 1 !== availableBoards[0] && (
                  <p className="text-green-300 text-xs mt-1">
                    ✓ Target board {targetBoardIndex + 1} was unfair for {currentPlayer} - redirected to fair board
                  </p>
                )}
              </div>
            );
          } else if (availableBoards.length > 1) {
            return (
              <div className="text-white/70 text-sm font-medium">
                <p>{currentPlayer} can choose from boards: {availableBoards.join(', ')}</p>
                {isTargetUnfair && targetBoardIndex !== undefined && (
                  <p className="text-green-300 text-xs mt-1">
                    ✓ Target board {targetBoardIndex + 1} was unfair for {currentPlayer} - you get to choose!
                  </p>
                )}
                {targetBoard && (targetBoard.winner !== null || targetBoard.cells.every(cell => cell !== null)) && (
                  <p className="text-blue-300 text-xs mt-1">
                    ℹ Target board {targetBoardIndex! + 1} was completed - you get to choose!
                  </p>
                )}
              </div>
            );
          } else {
            return (
              <p className="text-white/70 text-sm font-medium">
                No available boards
              </p>
            );
          }
        })()}
        {gameState.lastMove && (
          <p className="text-purple-300 text-xs mt-1">
            Last move: Board {gameState.lastMove.boardIndex + 1}, Cell {gameState.lastMove.cellIndex + 1}
          </p>
        )}
      </div>
    </div>
  );
};

// Helper function to get ultimate winning line style
const getUltimateWinningLineStyle = (winningLine: number[]): React.CSSProperties => {
  const [a, b, c] = winningLine;
  
  // Horizontal lines
  if (a === 0 && b === 1 && c === 2) {
    return { width: '80%', height: '4px', top: '16.67%', left: '50%', transform: 'translateX(-50%)' };
  }
  if (a === 3 && b === 4 && c === 5) {
    return { width: '80%', height: '4px', top: '50%', left: '50%', transform: 'translateX(-50%)' };
  }
  if (a === 6 && b === 7 && c === 8) {
    return { width: '80%', height: '4px', top: '83.33%', left: '50%', transform: 'translateX(-50%)' };
  }
  // Vertical lines
  if (a === 0 && b === 3 && c === 6) {
    return { width: '4px', height: '80%', top: '50%', left: '16.67%', transform: 'translateY(-50%)' };
  }
  if (a === 1 && b === 4 && c === 7) {
    return { width: '4px', height: '80%', top: '50%', left: '50%', transform: 'translateY(-50%)' };
  }
  if (a === 2 && b === 5 && c === 8) {
    return { width: '4px', height: '80%', top: '50%', left: '83.33%', transform: 'translateY(-50%)' };
  }
  // Diagonal lines
  if (a === 0 && b === 4 && c === 8) {
    return { width: '113%', height: '4px', top: '50%', left: '50%', transform: 'translateX(-50%) rotate(45deg)' };
  }
  if (a === 2 && b === 4 && c === 6) {
    return { width: '113%', height: '4px', top: '50%', left: '50%', transform: 'translateX(-50%) rotate(-45deg)' };
  }
  
  return { width: '80%', height: '4px', top: '50%', left: '50%', transform: 'translateX(-50%)' };
};

export default UltimateGameBoard;