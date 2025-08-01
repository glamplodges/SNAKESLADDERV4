import React from 'react';
import { GameState, Player, GameLog } from '../types.ts';
import Dice from './Dice.tsx';

interface GameInfoProps {
    gameState: GameState;
    players: Player[];
    currentTurn: number;
    diceValue: number | null;
    gameLog: GameLog[];
    onDiceRoll: () => void;
    onRestartGame: () => void;
    onNewGame: () => void;
    isRolling: boolean;
    isAnimating: boolean;
    winner: Player | null;
}

const GameInfo: React.FC<GameInfoProps> = ({
    gameState,
    players,
    currentTurn,
    diceValue,
    gameLog,
    onDiceRoll,
    onRestartGame,
    onNewGame,
    isRolling,
    isAnimating,
    winner,
}) => {
    const currentPlayer = players[currentTurn];
    const isDiceDisabled = isRolling || isAnimating || (currentPlayer && currentPlayer.type === 'ai') || gameState !== GameState.IN_PROGRESS;

    const getLogColor = (type: GameLog['type']) => {
        switch(type) {
            case 'roll': return 'text-cyan-300';
            case 'karma': return 'text-purple-300';
            case 'system': return 'text-yellow-300';
            case 'event':
            default: return 'text-gray-300';
        }
    }

    return (
        <div className="bg-gray-800/50 border border-purple-500/30 rounded-lg p-6 flex flex-col h-full shadow-lg">
            <h2 className="font-brand text-3xl text-center text-purple-300 mb-4">Game Status</h2>
            
            {gameState !== GameState.PLAYER_SELECTION && players.length > 0 && (
                <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-200">Player Positions</h3>
                    <ul className="mt-2 space-y-1">
                        {players.map(p => (
                            <li key={p.id} className={`flex justify-between items-center p-2 rounded transition-colors duration-300 ${p.id === currentTurn && !winner ? 'bg-purple-500/30' : 'bg-transparent'}`}>
                                <span className={`font-semibold ${p.color}`}>{p.pawn} {p.name}</span>
                                <span className="font-bold text-white">
                                    {p.position === 0 ? 'At Start' : `Square ${p.position}`}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            
            <div className="flex-grow flex flex-col items-center justify-center">
                {gameState === GameState.PLAYER_SELECTION && (
                    <p className="text-center text-xl text-gray-300">Set up your players to begin!</p>
                )}
                
                {gameState === GameState.IN_PROGRESS && currentPlayer && (
                    <>
                        <p className="mb-2 text-xl">
                            Turn: <span className={`font-bold ${currentPlayer.color}`}>{currentPlayer.name}</span>
                        </p>
                        <Dice onRoll={onDiceRoll} value={diceValue} isRolling={isRolling} disabled={isDiceDisabled} />
                        <p className="mt-2 text-sm text-gray-400 h-5">
                           {isDiceDisabled && currentPlayer.type === 'ai' ? `${currentPlayer.name} is thinking...` :
                            isDiceDisabled ? 'Waiting...' :
                            'Click the dice to roll!'}
                        </p>
                    </>
                )}

                 {gameState === GameState.KARMA_WHEEL && currentPlayer && (
                    <div className="text-center">
                        <p className="text-2xl font-bold text-purple-300 animate-pulse">Karma Wheel Spinning!</p>
                        <p className="text-gray-400 mt-2">Fate is being decided for <span className={`${currentPlayer.color}`}>{currentPlayer.name}</span>...</p>
                    </div>
                )}

                {gameState === GameState.GAME_OVER && winner && (
                     <div className="text-center">
                        <p className="text-3xl font-bold text-yellow-400 font-brand">Game Over!</p>
                        <p className="text-xl mt-2"><span className={`${winner.color}`}>{winner.name}</span> is the winner!</p>
                     </div>
                )}
            </div>

            <div className="mt-auto">
                {gameState !== GameState.PLAYER_SELECTION && gameState !== GameState.GAME_OVER && (
                    <div className="flex justify-center gap-4 mb-4">
                         <button onClick={onRestartGame} className="font-brand text-md bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105">
                            Restart Game
                        </button>
                        <button onClick={onNewGame} className="font-brand text-md bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-transform transform hover:scale-105">
                            New Game
                        </button>
                    </div>
                )}
                <h3 className="text-lg font-semibold text-gray-200 mb-2">Game Log</h3>
                <div className="bg-gray-900/70 p-3 rounded-md h-40 overflow-y-auto flex flex-col-reverse">
                    <ul className="space-y-1 text-sm">
                        {gameLog.map((log, index) => (
                           <li key={index} className={`opacity-80 ${getLogColor(log.type)}`}>{log.message}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default GameInfo;