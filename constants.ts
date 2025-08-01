import { KarmaEffect, AnimalPawnId } from './types';

export const BOARD_SIZE = 10;

export const SNAKES: { [key: number]: number } = {
    16: 6,
    47: 26,
    49: 11,
    56: 53,
    62: 19,
    64: 60,
    87: 24,
    93: 73,
    95: 75,
    98: 78,
};

export const LADDERS: { [key: number]: number } = {
    1: 38,
    4: 14,
    9: 31,
    21: 42,
    28: 84,
    36: 44,
    51: 67,
    71: 91,
    80: 100,
};

export const KARMA_SQUARES: number[] = [3, 15, 28, 50, 72, 88];

export const ANIMAL_PAWNS: { id: AnimalPawnId; name: string; emoji: string; }[] = [
    { id: 'eagle', name: 'Eagle', emoji: '🦅' },
    { id: 'horse', name: 'Horse', emoji: '🐎' },
    { id: 'lion', name: 'Lion', emoji: '🦁' },
    { id: 'kangaroo', name: 'Kangaroo', emoji: '🦘' },
    { id: 'frog', name: 'Frog', emoji: '🐸' },
    { id: 'penguin', name: 'Penguin', emoji: '🐧' },
];

export const PLAYER_COLORS = ['text-red-400', 'text-blue-400', 'text-green-400', 'text-yellow-400'];


export const KARMA_EFFECTS: KarmaEffect[] = [
    { id: 'teleport', name: 'Cosmic Warp', description: 'You are randomly teleported to another square on the board.' },
    { id: 'skip', name: 'Time Freeze', description: 'You are frozen in time and must skip your next turn.' },
    { id: 'extra_roll', name: 'Star Boost', description: 'You are granted the power to roll the dice one more time.' },
    { id: 'swap', name: 'Position Swap', description: 'A mischievous gnome appears and swaps your position with an opponent.' },
    { id: 'immunity', name: 'Snake Shield', description: 'You gain a magical shield that protects you from the next snake you encounter.' },
];