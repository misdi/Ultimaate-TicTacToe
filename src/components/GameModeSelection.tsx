import React from 'react';
import { Users, Bot, Trophy, Settings, Sparkles, Gamepad2, Grid3X3 } from 'lucide-react';
import { GameConfig, Difficulty } from '../types/game';

interface GameModeSelectionProps {
  onStartGame: (config: GameConfig) => void;
}

export const GameModeSelection: React.FC<GameModeSelectionProps> = ({ onStartGame }) => {
  const [selectedMode, setSelectedMode] = React.useState<'pvp' | 'pve' | null>(null);
  const [difficulty, setDifficulty] = React.useState<Difficulty>('medium');
  const [playerXName, setPlayerXName] = React.useState('Player 1');
  const [playerOName, setPlayerOName] = React.useState('Player 2');

  const handleStartGame = () => {
    if (!selectedMode) return;

    const config: GameConfig = {
      mode: selectedMode,
      difficulty,
      playerXName,
      playerOName: selectedMode === 'pve' ? 'AI' : playerOName
    };

    onStartGame(config);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-700 to-teal-600 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/5 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white/3 rounded-full animate-bounce" style={{ animationDuration: '3s' }} />
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-white/3 rounded-full animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }} />
      </div>

      <div className="bg-white/15 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full shadow-2xl border-2 border-white/30 relative z-10">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-br from-yellow-400/30 to-orange-400/30 rounded-full p-6 w-20 h-20 mx-auto mb-6 flex items-center justify-center border-2 border-yellow-400/50 shadow-lg shadow-yellow-400/20">
            <Grid3X3 className="w-10 h-10 text-yellow-300 animate-pulse" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3 drop-shadow-lg">Ultimate TicTacToe</h1>
          <p className="text-white/90 font-medium">Choose your game mode</p>
          <div className="flex items-center justify-center mt-2">
            <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse mr-2" />
            <span className="text-yellow-300 text-sm font-medium">9 Boards Edition</span>
            <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse ml-2" />
          </div>
        </div>

        <div className="space-y-5 mb-8">
          <button
            onClick={() => setSelectedMode('pvp')}
            className={`w-full p-4 rounded-xl transition-all duration-300 flex items-center space-x-4 ${
              selectedMode === 'pvp'
                ? 'bg-white/30 border-2 border-white transform scale-105 shadow-xl shadow-white/20'
                : 'bg-white/15 border-2 border-white/30 hover:bg-white/25 hover:scale-102 hover:shadow-lg'
            }`}
          >
            <div className="bg-blue-400/30 rounded-lg p-2">
              <Users className="w-6 h-6 text-blue-300" />
            </div>
            <div className="text-left">
              <h3 className="text-white font-bold text-lg">Two Players</h3>
              <p className="text-white/80 text-sm font-medium">Play with a friend locally</p>
            </div>
          </button>

          <button
            onClick={() => setSelectedMode('pve')}
            className={`w-full p-4 rounded-xl transition-all duration-300 flex items-center space-x-4 ${
              selectedMode === 'pve'
                ? 'bg-white/30 border-2 border-white transform scale-105 shadow-xl shadow-white/20'
                : 'bg-white/15 border-2 border-white/30 hover:bg-white/25 hover:scale-102 hover:shadow-lg'
            }`}
          >
            <div className="bg-teal-400/30 rounded-lg p-2">
              <Bot className="w-6 h-6 text-teal-300" />
            </div>
            <div className="text-left">
              <h3 className="text-white font-bold text-lg">vs Computer</h3>
              <p className="text-white/80 text-sm font-medium">Challenge the Ultimate AI</p>
            </div>
          </button>
        </div>

        {selectedMode === 'pve' && (
          <div className="mb-8 p-5 bg-white/15 rounded-xl border-2 border-white/30 shadow-lg">
            <label className="block text-white font-bold mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2 text-purple-300" />
              AI Difficulty
            </label>
            <div className="flex space-x-3">
              {(['easy', 'medium', 'hard', 'impossible'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold transition-all duration-300 ${
                    difficulty === level
                      ? level === 'impossible' 
                        ? 'bg-gradient-to-r from-red-500 to-purple-600 text-white shadow-lg transform scale-105 animate-pulse'
                        : 'bg-white text-purple-700 shadow-lg transform scale-105'
                      : level === 'impossible'
                        ? 'bg-gradient-to-r from-red-500/20 to-purple-600/20 text-red-300 hover:from-red-500/30 hover:to-purple-600/30 hover:scale-102 border border-red-400/30'
                        : 'bg-white/20 text-white hover:bg-white/30 hover:scale-102'
                  }`}
                >
                  {level === 'impossible' ? '💀 Impossible' : level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
            <p className="text-white/60 text-xs mt-3 text-center">
              Ultimate TicTacToe requires advanced strategy!
            </p>
          </div>
        )}

        <div className="mb-8 space-y-4">
          <div>
            <label className="block text-white/90 text-sm font-medium mb-2">Player X Name</label>
            <input
              type="text"
              value={playerXName}
              onChange={(e) => setPlayerXName(e.target.value)}
              className="w-full p-3 rounded-lg bg-white/20 border-2 border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/60 focus:border-white/60 transition-all duration-300 font-medium"
              placeholder="Enter name"
            />
          </div>
          
          {selectedMode === 'pvp' && (
            <div>
              <label className="block text-white/90 text-sm font-medium mb-2">Player O Name</label>
              <input
                type="text"
                value={playerOName}
                onChange={(e) => setPlayerOName(e.target.value)}
                className="w-full p-3 rounded-lg bg-white/20 border-2 border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/60 focus:border-white/60 transition-all duration-300 font-medium"
                placeholder="Enter name"
              />
            </div>
          )}
        </div>

        <button
          onClick={handleStartGame}
          disabled={!selectedMode}
          className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-black rounded-xl transition-all duration-300 hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed shadow-xl hover:shadow-2xl text-lg"
        >
          🚀 Start Ultimate Game
        </button>

        {/* Game Rules */}
        <div className="mt-6 p-4 bg-white/10 rounded-xl border border-white/20">
          <h4 className="text-white font-bold text-sm mb-2 flex items-center">
            <Trophy className="w-4 h-4 mr-2 text-yellow-300" />
            How to Play
          </h4>
          <ul className="text-white/70 text-xs space-y-1">
            <li>• Win 3 small boards in a row to win the ultimate game</li>
            <li>• Your move determines which board your opponent plays next</li>
            <li>• If sent to a completed board, play anywhere available</li>
          </ul>
        </div>
      </div>
    </div>
  );
};