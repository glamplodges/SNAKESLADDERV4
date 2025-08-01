import React from 'react';
import { AnimalPawnId } from '../types.ts';

interface PlayerPawnProps {
    pawnId: AnimalPawnId;
    pawn: string;
    position: { x: number; y: number };
    isFalling: boolean;
    isClimbing: boolean;
    direction: 'left' | 'right';
}

const PlayerPawn: React.FC<PlayerPawnProps> = ({ pawnId, pawn, position, isFalling, isClimbing, direction }) => {
    
    const BASE_ANIM_CLASSES: Partial<Record<AnimalPawnId, string>> = {
        penguin: 'animate-waddle',
        frog: 'animate-hop',
        kangaroo: 'animate-hop',
        horse: 'animate-gallop',
        eagle: 'animate-swoop',
    };
    
    const movementClass = BASE_ANIM_CLASSES[pawnId] || '';
    const specialAnimationClass = isFalling ? 'animate-fall' : isClimbing ? 'animate-climb' : '';
    const directionTransform = direction === 'left' ? 'scaleX(-1)' : 'scaleX(1)';
    
    const transitionDuration = isFalling || isClimbing ? 'duration-[1000ms]' : 'duration-300';
    const transitionTiming = isFalling ? 'ease-in' : isClimbing ? 'ease-in-out' : 'ease-linear';

    return (
        <>
            <style>{`
                /* Special Animations (Snakes/Ladders) */
                @keyframes fall {
                    0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
                    25% { transform: translate(-50%, -50%) rotate(15deg); }
                    75% { transform: translate(-50%, -50%) rotate(-15deg); }
                }
                .animate-fall {
                    animation: fall 0.3s ease-in-out infinite;
                }
                @keyframes climb {
                    0% { transform: translate(-50%, -50%) translateY(0) translateX(0); }
                    100% { transform: translate(-50%, -50%) translateY(-5px) translateX(-2px); }
                }
                .animate-climb {
                    animation: climb 0.4s ease-in-out infinite alternate;
                }

                /* Unique Animal Movement Animations */
                @keyframes waddle {
                    0%, 100% { transform-origin: bottom center; transform: rotate(0deg); }
                    25% { transform: rotate(10deg); }
                    75% { transform: rotate(-10deg); }
                }
                .animate-waddle { animation: waddle 1.5s ease-in-out infinite; }
                
                @keyframes hop {
                    0%, 100% { transform: translateY(0) scale(1, 1); }
                    50% { transform: translateY(-5px) scale(1.05, 0.95); }
                }
                .animate-hop { animation: hop 0.8s ease-in-out infinite; }

                @keyframes gallop {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-3px); }
                }
                .animate-gallop { animation: gallop 0.5s ease-in-out infinite; }

                @keyframes swoop {
                    0%, 100% { transform: translateY(0) rotate(0); }
                    50% { transform: translateY(-4px) rotate(2deg); }
                }
                .animate-swoop { animation: swoop 2s ease-in-out infinite; }
            `}</style>
            <div
                className={`absolute text-4xl transition-all ${transitionDuration} ${transitionTiming}`}
                style={{
                    left: `${position.x}%`,
                    top: `${position.y}%`,
                    transform: `translate(-50%, -50%)`,
                    zIndex: 10
                }}
            >
                 <div className={`${specialAnimationClass || movementClass}`} style={{transform: directionTransform}}>
                     {pawn}
                </div>
            </div>
        </>
    );
};

export default PlayerPawn;