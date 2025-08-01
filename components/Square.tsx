import React from 'react';
import { SNAKES, LADDERS } from '../constants.ts';

interface SquareProps {
    number: number;
    isSnakeHead: boolean;
    isLadderBottom: boolean;
    isKarmaSquare: boolean;
}

const Square: React.FC<SquareProps> = ({ number, isSnakeHead, isLadderBottom, isKarmaSquare }) => {
    let bgColor = 'bg-gray-700/50';
    if (isSnakeHead) bgColor = 'bg-red-500/50';
    if (isLadderBottom) bgColor = 'bg-green-500/50';
    if (isKarmaSquare) bgColor = 'bg-purple-600/60';

    return (
        <div className={`relative border border-gray-600/50 flex items-start justify-end p-1 ${bgColor}`}>
            <span className="text-xs font-bold text-gray-400">{number}</span>
            {isSnakeHead && <span className="absolute bottom-1 left-1 text-xs">🐍 {SNAKES[number]}</span>}
            {isLadderBottom && <span className="absolute bottom-1 left-1 text-xs">🪜 {LADDERS[number]}</span>}
            {isKarmaSquare && <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl opacity-30">✨</span>}
        </div>
    );
};

export default Square;