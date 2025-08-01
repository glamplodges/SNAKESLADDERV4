import React from 'react';
import { Player } from '../types.ts';
import { BOARD_SIZE, SNAKES, LADDERS, KARMA_SQUARES } from '../constants.ts';
import Square from './Square.tsx';
import PlayerPawn from './PlayerPawn.tsx';
import { AnimationState } from '../App.tsx';

interface GameBoardProps {
    players: Player[];
    animation: AnimationState;
}

const GameBoard: React.FC<GameBoardProps> = ({ players, animation }) => {
    const renderSquares = () => {
        const rows = [];
        // Create rows logically from bottom (1-10) to top (91-100)
        for (let i = 0; i < BOARD_SIZE; i++) {
            const row = [];
            for (let j = 0; j < BOARD_SIZE; j++) {
                const squareNum = (i * BOARD_SIZE) + j + 1;
                row.push(squareNum);
            }
            // Reverse odd rows (2nd, 4th, etc. from bottom) for serpentine layout
            if (i % 2 !== 0) {
                row.reverse();
            }
            rows.push(row);
        }
        // Reverse all rows to display top-to-bottom for CSS grid
        rows.reverse();
        const flatBoard = rows.flat();

        return flatBoard.map(num => (
            <Square
                key={num}
                number={num}
                isSnakeHead={!!SNAKES[num]}
                isLadderBottom={!!LADDERS[num]}
                isKarmaSquare={KARMA_SQUARES.includes(num)}
            />
        ));
    };

    const getSquareCenter = (num: number) => {
         const row = Math.floor((num - 1) / BOARD_SIZE);
         let col = (num - 1) % BOARD_SIZE;
         if (row % 2 !== 0) {
             col = BOARD_SIZE - 1 - col;
         }
         const x = col * 10 + 5;
         const y = (BOARD_SIZE - 1 - row) * 10 + 5;
         return { x, y };
    };

    const renderSnakesAndLadders = () => {
        return (
            <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="snakeBodyGradient" x1="0%" y1="0%" x2="100%" y2="0%" spreadMethod="reflect">
                        <stop offset="0%" stopColor="#93c5fd" />
                        <stop offset="25%" stopColor="#2563eb" />
                        <stop offset="50%" stopColor="#60a5fa" />
                        <stop offset="75%" stopColor="#2563eb" />
                        <stop offset="100%" stopColor="#93c5fd" />
                    </linearGradient>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0.2" dy="0.2" stdDeviation="0.2" floodColor="#000000" floodOpacity="0.5" />
                    </filter>
                </defs>

                {/* Render Ladders */}
                <g stroke="#a16207" strokeWidth="0.6" strokeLinecap="round" filter="url(#shadow)">
                    {Object.entries(LADDERS).map(([start, end]) => {
                        const startPoint = getSquareCenter(Number(start));
                        const endPoint = getSquareCenter(end);

                        const vec = { x: endPoint.x - startPoint.x, y: endPoint.y - startPoint.y };
                        const len = Math.sqrt(vec.x * vec.x + vec.y * vec.y);
                        const normal = { x: vec.x / len, y: vec.y / len };
                        const perp = { x: -normal.y, y: normal.x };

                        const width = 2;
                        const halfWidth = width / 2;

                        const rail1Start = { x: startPoint.x + perp.x * halfWidth, y: startPoint.y + perp.y * halfWidth };
                        const rail1End = { x: endPoint.x + perp.x * halfWidth, y: endPoint.y + perp.y * halfWidth };
                        const rail2Start = { x: startPoint.x - perp.x * halfWidth, y: startPoint.y - perp.y * halfWidth };
                        const rail2End = { x: endPoint.x - perp.x * halfWidth, y: endPoint.y - perp.y * halfWidth };

                        const numRungs = Math.floor(len / 3.5);
                        const rungs = [];
                        if (numRungs > 0) {
                            for (let i = 1; i <= numRungs; i++) {
                                const pos = i / (numRungs + 1);
                                const rungCenter = { x: startPoint.x + vec.x * pos, y: startPoint.y + vec.y * pos };
                                const rungStart = { x: rungCenter.x + perp.x * halfWidth, y: rungCenter.y + perp.y * halfWidth };
                                const rungEnd = { x: rungCenter.x - perp.x * halfWidth, y: rungCenter.y - perp.y * halfWidth };
                                rungs.push(<line key={`rung-${start}-${i}`} x1={rungStart.x} y1={rungStart.y} x2={rungEnd.x} y2={rungEnd.y} />);
                            }
                        }

                        return (
                            <g key={`ladder-group-${start}`}>
                                <line x1={rail1Start.x} y1={rail1Start.y} x2={rail1End.x} y2={rail1End.y} />
                                <line x1={rail2Start.x} y1={rail2Start.y} x2={rail2End.x} y2={rail2End.y} />
                                {rungs}
                            </g>
                        );
                    })}
                </g>

                {/* Render Snakes */}
                <g filter="url(#shadow)">
                    {Object.entries(SNAKES).map(([start, end]) => {
                        const startPoint = getSquareCenter(Number(start));
                        const endPoint = getSquareCenter(end);

                        const vec = { x: endPoint.x - startPoint.x, y: endPoint.y - startPoint.y };
                        const len = Math.sqrt(vec.x * vec.x + vec.y * vec.y);
                        const normal = { x: vec.x / len, y: vec.y / len };
                        const perp = { x: -normal.y, y: normal.x };

                        const offset = Math.max(3, len / 7);

                        const cp1 = {
                            x: startPoint.x + normal.x * len * 0.3 - perp.x * offset,
                            y: startPoint.y + normal.y * len * 0.3 - perp.y * offset
                        };
                        const cp2 = {
                            x: startPoint.x + normal.x * len * 0.7 + perp.x * offset,
                            y: startPoint.y + normal.y * len * 0.7 + perp.y * offset
                        };

                        const pathData = `M ${startPoint.x} ${startPoint.y} C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${endPoint.x} ${endPoint.y}`;

                        return (
                            <g key={`snake-group-${start}`} transform-origin={`${startPoint.x} ${startPoint.y}`}>
                                <path d={pathData} stroke="url(#snakeBodyGradient)" strokeWidth="1.7" strokeLinecap="round" fill="none" />
                                {/* Snake Head */}
                                <circle cx={startPoint.x} cy={startPoint.y} r="2" fill="#3b82f6" />
                                {/* Snake Eyes */}
                                <circle cx={startPoint.x - perp.x * 0.7} cy={startPoint.y - perp.y * 0.7} r="0.4" fill="white" />
                                <circle cx={startPoint.x + perp.x * 0.7} cy={startPoint.y + perp.y * 0.7} r="0.4" fill="white" />
                                <circle cx={startPoint.x - perp.x * 0.7} cy={startPoint.y - perp.y * 0.7} r="0.2" fill="black" />
                                <circle cx={startPoint.x + perp.x * 0.7} cy={startPoint.y + perp.y * 0.7} r="0.2" fill="black" />
                            </g>
                        );
                    })}
                </g>
            </svg>
        )
    }

    return (
        <div className="relative aspect-square max-w-2xl mx-auto bg-gray-800 border-4 border-purple-500 rounded-lg shadow-2xl shadow-purple-500/20">
            <div className="grid grid-cols-10 grid-rows-10 h-full">
                {renderSquares()}
            </div>
            {renderSnakesAndLadders()}
             <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {players.map((player, index) => {
                    let pos;
                    const isStarting = player.position === 0;

                    if (isStarting) {
                        // Position players in a starting area below the board
                        const startXOffset = players.length > 1 ? (index / (players.length - 1)) * 40 - 20 : 0;
                        pos = { x: 50 + startXOffset, y: 107 };
                    } else {
                        pos = getSquareCenter(player.position);
                        // Add a small offset for overlapping players on the board
                        pos.x += index * 0.5 - (players.length - 1) * 0.25;
                        pos.y += index * 0.5 - (players.length - 1) * 0.25;
                    }
                    
                    const row = Math.floor((player.position - 1) / BOARD_SIZE);
                    const direction = isStarting ? 'right' : (row % 2 === 0 ? 'right' : 'left');

                    const isAnimating = animation?.playerId === player.id;
                    const isFalling = isAnimating && animation?.type === 'snake';
                    const isClimbing = isAnimating && animation?.type === 'ladder';

                    return (
                        <PlayerPawn
                            key={player.id}
                            pawnId={player.pawnId}
                            pawn={player.pawn}
                            position={pos}
                            isFalling={isFalling}
                            isClimbing={isClimbing}
                            direction={direction}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default GameBoard;