import React, { useState } from 'react';
import { PlayerConfig, AnimalPawnId } from '../types.ts';
import { ANIMAL_PAWNS } from '../constants.ts';

interface PlayerSetupProps {
    onStartGame: (playerConfigs: PlayerConfig[]) => void;
}

const PlayerSetup: React.FC<PlayerSetupProps> = ({ onStartGame }) => {
    const initialPlayers: PlayerConfig[] = [
        { name: 'Player 1', type: 'human', pawnId: ANIMAL_PAWNS[0].id },
        { name: 'AI Bot', type: 'ai', pawnId: ANIMAL_PAWNS[1].id },
    ];

    const [players, setPlayers] = useState<PlayerConfig[]>(initialPlayers);

    const updatePlayer = (index: number, newConfig: Partial<PlayerConfig>) => {
        const newPlayers = [...players];
        newPlayers[index] = { ...newPlayers[index], ...newConfig };

        // Auto-name AI players
        if (newConfig.type === 'ai' && newPlayers[index].name !== 'AI Bot') {
             newPlayers[index].name = 'AI Bot';
        }
        
        setPlayers(newPlayers);
    };

    const addPlayer = () => {
        if (players.length < 4) {
            const availablePawns = ANIMAL_PAWNS.filter(p => !players.some(pl => pl.pawnId === p.id));
            setPlayers([
                ...players,
                { name: `Player ${players.length + 1}`, type: 'human', pawnId: availablePawns[0]?.id || ANIMAL_PAWNS[0].id }
            ]);
        }
    };
    
    const removePlayer = (index: number) => {
        if (players.length > 2) {
            setPlayers(players.filter((_, i) => i !== index));
        }
    };
    
    const getButtonStyle = (isActive: boolean) => 
        `px-3 py-2 rounded-lg transition-colors w-full text-sm ${isActive ? 'bg-purple-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`;

    const handleStart = () => {
        onStartGame(players);
    };
    
    const selectedPawns = players.map(p => p.pawnId);

    return (
        <div className="bg-gray-800 border-2 border-purple-500 rounded-2xl p-8 shadow-2xl shadow-purple-500/30 text-white w-full max-w-lg animate-fade-in">
            <h2 className="font-brand text-4xl text-purple-300 mb-6 text-center">Game Setup</h2>
            
            <div className="space-y-4 mb-6">
                {players.map((player, index) => (
                    <div key={index} className="space-y-3 p-4 border border-gray-700 rounded-lg bg-gray-900/50 relative">
                        {players.length > 2 && index > 1 && (
                             <button onClick={() => removePlayer(index)} className="absolute top-2 right-2 text-gray-400 hover:text-red-400 transition-colors">&times;</button>
                        )}
                        <h3 className="text-lg font-semibold text-gray-200">Player {index + 1}</h3>
                        
                        {/* Type Selection */}
                        {index > 0 && (
                             <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Opponent Type</label>
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => updatePlayer(index, { type: 'human', name: `Player ${index+1}` })} className={getButtonStyle(player.type === 'human')}>👤 Human</button>
                                    <button onClick={() => updatePlayer(index, { type: 'ai' })} className={getButtonStyle(player.type === 'ai')}>🤖 AI</button>
                                </div>
                            </div>
                        )}
                        {index === 0 && <p className="text-sm text-gray-400">Player 1 is always human.</p>}
                        
                        {/* Name Input */}
                        {player.type === 'human' && (
                            <div className="animate-fade-in-fast">
                                <label htmlFor={`p${index}Name`} className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                                <input 
                                    type="text"
                                    id={`p${index}Name`}
                                    value={player.name}
                                    onChange={(e) => updatePlayer(index, { name: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="Enter name"
                                />
                            </div>
                        )}

                        {/* Avatar Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Avatar</label>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                 {ANIMAL_PAWNS.map(pawn => {
                                     const isSelectedByOther = selectedPawns.includes(pawn.id) && player.pawnId !== pawn.id;
                                     return (
                                        <button 
                                            key={pawn.id}
                                            onClick={() => updatePlayer(index, { pawnId: pawn.id })}
                                            disabled={isSelectedByOther}
                                            className={`p-2 rounded-lg transition-all text-2xl
                                                ${player.pawnId === pawn.id ? 'bg-purple-600 ring-2 ring-white' : 'bg-gray-600 hover:bg-gray-500'}
                                                ${isSelectedByOther ? 'opacity-30 cursor-not-allowed' : 'opacity-100'}
                                            `}
                                        >
                                            {pawn.emoji}
                                        </button>
                                     )
                                 })}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {players.length < 4 && (
                <button onClick={addPlayer} className="w-full mb-4 text-center text-purple-300 hover:text-white transition-colors">
                    + Add Player
                </button>
            )}

            <button 
                onClick={handleStart} 
                className="w-full font-brand text-2xl bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-transform transform hover:scale-105"
            >
                Start Game
            </button>
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: scale(0.98); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
                 @keyframes fade-in-fast {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in-fast {
                    animation: fade-in-fast 0.4s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default PlayerSetup;