// Game Constants

export const CANDIES = ['🍭', '🍬', '🍫', '🍩', '🍪', '🧁', '🍦', '🍰'];

export const GRID_SIZES = {
    EASY: 8,
    HARD: 10
};

export const CELL_SIZE = 60;
export const CELL_PADDING = 5;

export const COLORS = {
    BACKGROUND: '#ffffff',
    GRID_LINE: '#e0e0e0',
    SELECTED: '#FFD700',
    HIGHLIGHT: '#FFA500',
    TEXT: '#333333'
};

export const GAME_CONFIG = {
    EASY: {
        gridSize: 8,
        candyTypes: 6, // Use only first 6 candies
        initialMoves: 30,
        targetScore: 1000
    },
    HARD: {
        gridSize: 10,
        candyTypes: 8, // Use all 8 candies
        initialMoves: 30,
        targetScore: 2000
    }
};

export const ANIMATION_SPEED = 200; // milliseconds
export const GRAVITY_SPEED = 100; // milliseconds

export const COMBO_MULTIPLIER = {
    2: 1.5,
    3: 2,
    4: 2.5,
    5: 3
};

export const SPECIAL_CANDIES = {
    STRIPED: '✨',
    BOMB: '💣',
    RAINBOW: '🌈'
};

export const POWERUPS = {
    HAMMER: '🔨',
    SHUFFLE: '🔄',
    HINT: '💡'
};