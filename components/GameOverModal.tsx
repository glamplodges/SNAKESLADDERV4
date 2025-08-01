import React from 'react';
import { Player } from '../types.ts';

interface GameOverModalProps {
    winner: Player;
    onRestart: () => void;
    onNewGame: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ winner, onRestart, onNewGame }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-800 border-2 border-yellow-400 rounded-2xl p-10 shadow-2xl shadow-yellow-400/30 text-center transform scale-100 transition-all duration-300">
                <h2 className="font-brand text-5xl text-yellow-300 mb-2">Congratulations!</h2>
                <p className="text-2xl text-white mb-6">
                    <span className={`font-bold ${winner.color}`}>{winner.pawn} {winner.name}</span> has conquered the board!
                </p>
                <div className="flex justify-center gap-4">
                    <button 
                        onClick={onRestart} 
                        className="font-brand text-xl bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-transform transform hover:scale-105"
                    >
                        Restart
                    </button>
                    <button 
                        onClick={onNewGame} 
                        className="font-brand text-xl bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-transform transform hover:scale-105"
                    >
                        New Game
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GameOverModal;