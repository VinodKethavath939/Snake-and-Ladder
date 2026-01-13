// Game Constants and Configuration
// All magic numbers live here for easy tuning

export const GAME_CONFIG = {
    // Board Configuration
    BOARD: {
        SIZE: 10,                    // 10x10 grid
        TILE_SIZE: 1.0,              // Size of each tile
        TILE_HEIGHT: 0.15,           // Thickness of tiles
        BOARD_PADDING: 0.5,          // Padding around the board
        EDGE_RADIUS: 0.05,           // Rounded edge radius
    },

    // Dice Configuration
    DICE: {
        SIZE: 0.6,
        ROLL_FORCE: 8,
        TORQUE_FORCE: 15,
        SETTLE_TIME: 2000,           // ms to wait for dice to settle
        ROLL_HEIGHT: 4,              // Height from which dice falls
    },

    // Token Configuration
    TOKENS: {
        RADIUS: 0.25,
        HEIGHT: 0.5,
        MOVE_DURATION: 0.4,          // seconds per tile
        BOUNCE_HEIGHT: 0.1,          // Bounce on landing
        IDLE_PULSE_SPEED: 2,         // Breathing animation speed
    },

    // Snake Configuration
    SNAKES: {
        SEGMENTS: 20,                // Number of segments per snake
        SCALE_DETAIL: 8,             // Scale detail level
        COIL_SPEED: 0.5,             // Coiling animation speed
        SLIDE_DURATION: 1.5,         // Duration of slide animation
        EYE_TRACK_SPEED: 0.1,        // How fast eyes track player
    },

    // Ladder Configuration
    LADDERS: {
        RUNG_COUNT: 8,               // Number of rungs
        WIDTH: 0.8,
        CLIMB_DURATION: 1.2,         // Duration of climb animation
        CREAK_FREQUENCY: 0.3,        // How often ladder creaks
    },

    // Camera Configuration
    CAMERA: {
        FOV: 45,
        NEAR: 0.1,
        FAR: 1000,
        DEFAULT_POSITION: { x: 0, y: 15, z: 12 },
        ORBIT_SPEED: 0.0005,         // Idle orbit speed
        FOLLOW_SMOOTHNESS: 0.05,     // Camera follow smoothness
        DICE_ZOOM: 3,                // Distance for dice roll view
        VICTORY_HEIGHT: 20,          // Camera height on victory
    },

    // Lighting Configuration
    LIGHTING: {
        AMBIENT_INTENSITY: 0.4,
        MAIN_LIGHT_INTENSITY: 1.2,
        MAIN_LIGHT_POSITION: { x: 10, y: 15, z: 10 },
        FILL_LIGHT_INTENSITY: 0.3,
        RIM_LIGHT_INTENSITY: 0.5,
    },

    // Physics Configuration
    PHYSICS: {
        GRAVITY: -20,
        SUBSTEPS: 3,
        SOLVER_ITERATIONS: 10,
    },

    // Animation Timings
    TIMING: {
        TOKEN_MOVE_DELAY: 200,       // Delay before token moves
        SNAKE_TRIGGER_DELAY: 500,    // Delay before snake animation
        LADDER_TRIGGER_DELAY: 300,   // Delay before ladder animation
        TURN_CHANGE_DELAY: 1000,     // Delay between turns
        VICTORY_DELAY: 2000,         // Delay before victory screen
    },

    // Performance Settings
    PERFORMANCE: {
        TARGET_FPS: 60,
        SHADOW_MAP_SIZE: 2048,
        MAX_PARTICLES: 100,
        LOD_DISTANCES: [10, 20, 40],
        ADAPTIVE_QUALITY: true,
    },

    // Colors
    COLORS: {
        GOLD: 0xd4af37,
        WARM_WHITE: 0xfff8e7,
        BOARD_LIGHT: 0xf5e6d3,
        BOARD_DARK: 0xe8d5c4,
        PLAYER_1: 0xe74c3c,  // Red
        PLAYER_2: 0x3498db,  // Blue
        PLAYER_3: 0x2ecc71,  // Green
        PLAYER_4: 0xf39c12,  // Orange
        SNAKE_BODY: 0x2d5a27,
        SNAKE_BELLY: 0x8fbc8f,
        LADDER_WOOD: 0x8b4513,
        AMBIENT_LIGHT: 0xfff5e6,
        SHADOW: 0x1a1a2e,
    },

    // Player Configuration
    PLAYERS: {
        MIN: 2,
        MAX: 4,
        NAMES: ['Player One', 'Player Two', 'Player Three', 'Player Four'],
        COLORS: [0xe74c3c, 0x3498db, 0x2ecc71, 0xf39c12],
        START_OFFSETS: [
            { x: -0.25, z: -0.25 },
            { x: 0.25, z: -0.25 },
            { x: -0.25, z: 0.25 },
            { x: 0.25, z: 0.25 },
        ],
    },
};

// Snake and Ladder positions on the board
// Format: { start: endPosition }
export const SNAKES = {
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

export const LADDERS = {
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

// Board tile positions (1-100)
// This generates the snake pattern of the board
export function getTilePosition(tileNumber) {
    if (tileNumber < 1 || tileNumber > 100) return null;
    
    const index = tileNumber - 1;
    const row = Math.floor(index / 10);
    const col = row % 2 === 0 ? index % 10 : 9 - (index % 10);
    
    const boardSize = GAME_CONFIG.BOARD.SIZE;
    const tileSize = GAME_CONFIG.BOARD.TILE_SIZE;
    const offset = (boardSize * tileSize) / 2 - tileSize / 2;
    
    return {
        x: col * tileSize - offset,
        y: GAME_CONFIG.BOARD.TILE_HEIGHT,
        z: (boardSize - 1 - row) * tileSize - offset,
        row,
        col,
    };
}

// Get world position for a tile (including height for tokens)
export function getWorldPosition(tileNumber, heightOffset = 0) {
    const pos = getTilePosition(tileNumber);
    if (!pos) return null;
    
    return {
        x: pos.x,
        y: pos.y + heightOffset + GAME_CONFIG.TOKENS.HEIGHT / 2,
        z: pos.z,
    };
}
