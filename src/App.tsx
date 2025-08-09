import React, { useState } from 'react';
import { GameModeSelection } from './components/GameModeSelection';
import { TicTacToe } from './components/TicTacToe';
import { GameConfig } from './types/game';

function App() {
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);

  const handleStartGame = (config: GameConfig) => {
    setGameConfig(config);
  };

  const handleBackToMenu = () => {
    setGameConfig(null);
  };

  return (
    <>
      {!gameConfig ? (
        <GameModeSelection onStartGame={handleStartGame} />
      ) : (
        <TicTacToe config={gameConfig} onBackToMenu={handleBackToMenu} />
      )}
      
      {/* Global styles for animations */}
      <style jsx global>{`
        @keyframes fadeInScale {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fade-in {
          animation: fadeInScale 0.3s ease-out;
        }
        
        /* Custom scrollbar for better aesthetics */
        ::-webkit-scrollbar {
          width: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </>
  );
}

export default App;