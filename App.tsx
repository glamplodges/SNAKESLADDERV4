import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Player, KarmaEffect, GameLog, PlayerConfig } from './types.ts';
import { SNAKES, LADDERS, KARMA_SQUARES, BOARD_SIZE, KARMA_EFFECTS, ANIMAL_PAWNS, PLAYER_COLORS } from './constants.ts';
import GameBoard from './components/GameBoard.tsx';
import GameInfo from './components/GameInfo.tsx';
import KarmaWheelModal from './components/KarmaWheelModal.tsx';
import GameOverModal from './components/GameOverModal.tsx';
import { getKarmaStory } from './services/geminiService.ts';
import PlayerSetup from './components/PlayerSetup.tsx';

export type AnimationState = {
    playerId: number;
    path: number[];
    type: 'move' | 'snake' | 'ladder';
} | null;

const App: React.FC = () => {
    const [gameState, setGameState] = useState<GameState>(GameState.PLAYER_SELECTION);
    const [players, setPlayers] = useState<Player[]>([]);
    const [playerConfigs, setPlayerConfigs] = useState<PlayerConfig[]>([]);
    const [currentTurn, setCurrentTurn] = useState<number>(0);
    const [diceValue, setDiceValue] = useState<number | null>(null);
    const [gameLog, setGameLog] = useState<GameLog[]>([]);
    const [isKarmaWheelSpinning, setIsKarmaWheelSpinning] = useState(false);
    const [karmaResult, setKarmaResult] = useState<KarmaEffect | null>(null);
    const [isRolling, setIsRolling] = useState(false);
    const [winner, setWinner] = useState<Player | null>(null);
    const [animation, setAnimation] = useState<AnimationState>(null);

    const addToLog = (message: string, type: 'event' | 'roll' | 'karma' | 'system' = 'event') => {
        setGameLog(prevLog => [{ message, type }, ...prevLog].slice(0, 15));
    };

    const setupGame = (configs: PlayerConfig[]) => {
        const newPlayers: Player[] = configs.map((config, index) => {
            const animal = ANIMAL_PAWNS.find(p => p.id === config.pawnId)!;
            return {
                id: index,
                name: config.name,
                type: config.type,
                position: 0, // Players start off-board
                color: PLAYER_COLORS[index],
                pawnId: animal.id,
                pawn: animal.emoji,
                immunityTurns: 0
            };
        });
        
        setPlayers(newPlayers);
        setCurrentTurn(0);
        setDiceValue(null);
        setGameLog([]);
        setKarmaResult(null);
        setWinner(null);
        setAnimation(null);
        setGameState(GameState.IN_PROGRESS);
        addToLog(`The game has begun! ${newPlayers[0].name}, roll the dice.`, 'system');
    };

    const startGame = (configs: PlayerConfig[]) => {
        setPlayerConfigs(configs);
        setupGame(configs);
    };

    const restartGame = () => {
        addToLog('The game has been restarted with the same players.', 'system');
        setupGame(playerConfigs);
    };

    const newGame = () => {
        setPlayers([]);
        setPlayerConfigs([]);
        setGameState(GameState.PLAYER_SELECTION);
        addToLog('Game reset. Please set up a new game.', 'system');
    };

    const switchTurn = useCallback(() => {
        setPlayers(prevPlayers => prevPlayers.map(p => p.id === currentTurn && p.immunityTurns > 0 ? { ...p, immunityTurns: p.immunityTurns - 1 } : p));
        setCurrentTurn(prevTurn => (prevTurn + 1) % players.length);
    }, [currentTurn, players.length]);
    
    const onKarmaSpinComplete = useCallback(async (effect: KarmaEffect) => {
        setKarmaResult(effect);
        const currentPlayer = players[currentTurn];
        addToLog(`${currentPlayer.name} spun the Karma Wheel and got: ${effect.name}!`, 'karma');
        
        try {
            const story = await getKarmaStory(effect.description);
            addToLog(story, 'karma');
        } catch (error) {
            console.error("Gemini API error:", error);
            addToLog("A mysterious force swirls, but its story remains untold.", 'karma');
        }

        setTimeout(() => {
            let extraTurn = false;
            setPlayers(prevPlayers => {
                const newPlayers = [...prevPlayers];
                const playerIndex = newPlayers.findIndex(p => p.id === currentPlayer.id);

                switch (effect.id) {
                    case 'teleport':
                        const newPos = Math.ceil(Math.random() * (BOARD_SIZE * BOARD_SIZE -1)) + 1;
                        newPlayers[playerIndex].position = newPos;
                        addToLog(`${currentPlayer.name} was teleported to square ${newPos}!`, 'event');
                        if (newPos === BOARD_SIZE * BOARD_SIZE) {
                            setWinner(newPlayers[playerIndex]);
                            setGameState(GameState.GAME_OVER);
                        }
                        break;
                    case 'skip':
                        addToLog(`${currentPlayer.name} must skip their next turn.`, 'event');
                        break;
                    case 'extra_roll':
                        extraTurn = true;
                        addToLog(`${currentPlayer.name} gets an extra roll!`, 'event');
                        break;
                    case 'swap':
                        const otherPlayers = newPlayers.filter(p => p.id !== currentPlayer.id);
                        if (otherPlayers.length > 0) {
                            const otherPlayerIndex = Math.floor(Math.random() * otherPlayers.length);
                            const otherPlayer = otherPlayers[otherPlayerIndex];
                            const otherPlayerOriginalIndex = newPlayers.findIndex(p => p.id === otherPlayer.id);

                            const p1Pos = newPlayers[playerIndex].position;
                            newPlayers[playerIndex].position = newPlayers[otherPlayerOriginalIndex].position;
                            newPlayers[otherPlayerOriginalIndex].position = p1Pos;
                            addToLog(`${currentPlayer.name} swapped positions with ${newPlayers[otherPlayerOriginalIndex].name}!`, 'event');
                        }
                        break;
                    case 'immunity':
                        newPlayers[playerIndex].immunityTurns = 2;
                        addToLog(`${currentPlayer.name} gained immunity from snakes for 1 round!`, 'event');
                        break;
                }
                return newPlayers;
            });

            setTimeout(() => {
                setGameState(GameState.IN_PROGRESS);
                setKarmaResult(null);
                if (!extraTurn && gameState !== GameState.GAME_OVER) {
                    switchTurn();
                }
            }, 2000);

        }, 1000);
    }, [players, currentTurn, switchTurn, addToLog, gameState]);


    const handleDiceRoll = () => {
        if (isRolling || gameState !== GameState.IN_PROGRESS || animation) return;

        setIsRolling(true);
        const roll = Math.ceil(Math.random() * 6);

        setTimeout(() => {
            setDiceValue(roll);
            setIsRolling(false);
            
            const currentPlayer = players[currentTurn];
            const path = [];
            const currentPosition = currentPlayer.position;
            let endPosition = currentPosition + roll;

            if (endPosition > BOARD_SIZE * BOARD_SIZE) {
                addToLog(`${currentPlayer.name} needs ${BOARD_SIZE * BOARD_SIZE - currentPosition} to win, but rolled ${roll}. Overshot!`, 'event');
                setTimeout(switchTurn, 1000);
                return;
            }

            for (let i = 1; i <= roll; i++) {
                path.push(currentPosition + i);
            }
            
            addToLog(`${currentPlayer.name} rolled a ${roll}.`, 'roll');
            setAnimation({ playerId: currentPlayer.id, path, type: 'move' });
        }, 1000);
    };

    // Animation and game logic effect
    useEffect(() => {
        if (!animation) return;

        const { path, playerId, type } = animation;
        const player = players.find(p => p.id === playerId);
        if(!player) return;

        const movePlayer = (position: number) => {
             setPlayers(prev => prev.map(p => p.id === playerId ? { ...p, position } : p));
        }

        const handleEndOfMove = (endPosition: number) => {
            if (endPosition === BOARD_SIZE * BOARD_SIZE) {
                setWinner(player);
                setGameState(GameState.GAME_OVER);
                setAnimation(null);
                return;
            }

            const snake = SNAKES[endPosition];
            if (snake && player.immunityTurns === 0) {
                 addToLog(`${player.name} landed on a snake at ${endPosition} and slid down to ${snake}!`, 'event');
                 setAnimation({ playerId, path: [snake], type: 'snake' });
            } else if(snake && player.immunityTurns > 0) {
                addToLog(`${player.name} landed on a snake but was immune!`, 'karma');
                setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, immunityTurns: p.immunityTurns - 1 } : p));
                setAnimation(null);
                switchTurn();
            } else if (LADDERS[endPosition]) {
                const ladderEnd = LADDERS[endPosition];
                addToLog(`${player.name} found a ladder at ${endPosition} and climbed to ${ladderEnd}!`, 'event');
                setAnimation({ playerId, path: [ladderEnd], type: 'ladder' });
            } else if (KARMA_SQUARES.includes(endPosition)) {
                setGameState(GameState.KARMA_WHEEL);
                setIsKarmaWheelSpinning(true);
                setAnimation(null);
            } else {
                setAnimation(null);
                switchTurn();
            }
        }

        if (type === 'move') {
            path.forEach((step, index) => {
                setTimeout(() => {
                    movePlayer(step);
                    if (index === path.length - 1) {
                        handleEndOfMove(step);
                    }
                }, index * 400); 
            });
        } else if (type === 'snake' || type === 'ladder') {
            const endPosition = path[0];
            // Move player immediately. The animation is handled by CSS transition duration.
            movePlayer(endPosition);
    
            // After the 1s animation, check for chained events or switch turn.
            setTimeout(() => {
                // Re-check for events at the destination, as the player has now landed.
                handleEndOfMove(endPosition);
            }, 1000); // This delay MUST match the CSS transition duration in PlayerPawn.
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [animation, players, switchTurn]);

    // AI Turn Logic
    useEffect(() => {
        if (gameState === GameState.IN_PROGRESS && players[currentTurn]?.type === 'ai' && !isRolling && !animation) {
            const aiDelay = setTimeout(() => {
                addToLog(`${players[currentTurn].name} is thinking...`, 'system');
                setTimeout(handleDiceRoll, 1500);
            }, 1000);
            return () => clearTimeout(aiDelay);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentTurn, gameState, players, isRolling, animation]);


    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col items-center justify-center p-4">
           {gameState === GameState.PLAYER_SELECTION ? (
                <PlayerSetup onStartGame={startGame} />
           ) : (
            <>
                <h1 className="font-brand text-5xl md:text-7xl text-center mb-1 text-white" style={{textShadow: '0 0 10px #e9d5ff, 0 0 20px #e9d5ff'}}>Karma Snakes & Ladders</h1>
                <p className="text-purple-300 mb-6">A classic game with a cosmic twist</p>
                
                <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
                    <div className="lg:w-2/3">
                        <GameBoard players={players} animation={animation} />
                    </div>
                    <div className="lg:w-1/3">
                        <GameInfo
                            gameState={gameState}
                            players={players}
                            currentTurn={currentTurn}
                            diceValue={diceValue}
                            gameLog={gameLog}
                            onDiceRoll={handleDiceRoll}
                            onRestartGame={restartGame}
                            onNewGame={newGame}
                            isRolling={isRolling}
                            isAnimating={!!animation}
                            winner={winner}
                        />
                    </div>
                </div>

                {gameState === GameState.KARMA_WHEEL && (
                    <KarmaWheelModal
                        isSpinning={isKarmaWheelSpinning}
                        onSpinComplete={onKarmaSpinComplete}
                        result={karmaResult}
                        options={KARMA_EFFECTS}
                    />
                )}

                {gameState === GameState.GAME_OVER && winner && (
                    <GameOverModal winner={winner} onRestart={restartGame} onNewGame={newGame} />
                )}
            </>
           )}
        </div>
    );
};

export default App;