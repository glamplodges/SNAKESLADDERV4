export enum GameState {
    PLAYER_SELECTION = 'PLAYER_SELECTION',
    IN_PROGRESS = 'IN_PROGRESS',
    KARMA_WHEEL = 'KARMA_WHEEL',
    GAME_OVER = 'GAME_OVER',
}

export type AnimalPawnId = 'eagle' | 'horse' | 'lion' | 'kangaroo' | 'frog' | 'penguin';

export interface Player {
    id: number;
    name: string;
    type: 'human' | 'ai';
    pawnId: AnimalPawnId;
    position: number;
    color: string;
    pawn: string; // Emoji like '🦅'
    immunityTurns: number;
}

export interface PlayerConfig {
    name: string;
    type: 'human' | 'ai';
    pawnId: AnimalPawnId;
}

export interface KarmaEffect {
    id: 'teleport' | 'skip' | 'extra_roll' | 'swap' | 'immunity';
    name: string;
    description: string;
}

export interface GameLog {
    message: string;
    type: 'event' | 'roll' | 'karma' | 'system';
}