// Game State Manager
// Handles all game logic, turn management, and state tracking

export class GameState {
    constructor() {
        this.playerCount = 2;            // Default 2 players
        this.currentPlayer = 0;          // Current player index
        this.playerPositions = [];       // All players start at position 1
        this.eliminatedPlayers = [];     // Track eliminated players (optional)
        this.isAnimating = false;
        this.isGameOver = false;
        this.turnCount = 0;
        this.moveHistory = [];
        this.gameStartTime = null;
    }

    setPlayerCount(count) {
        this.playerCount = Math.max(2, Math.min(4, count));
        this.playerPositions = new Array(this.playerCount).fill(1);
        this.eliminatedPlayers = [];
    }

    startGame(playerCount = 2) {
        this.setPlayerCount(playerCount);
        this.currentPlayer = 0;
        this.isAnimating = false;
        this.isGameOver = false;
        this.turnCount = 0;
        this.moveHistory = [];
        this.gameStartTime = Date.now();
    }

    reset() {
        this.currentPlayer = 0;
        this.playerPositions = new Array(this.playerCount).fill(1);
        this.eliminatedPlayers = [];
        this.isAnimating = false;
        this.isGameOver = false;
        this.turnCount = 0;
        this.moveHistory = [];
        this.gameStartTime = null;
    }

    nextTurn() {
        // Move to next player, wrapping around
        do {
            this.currentPlayer = (this.currentPlayer + 1) % this.playerCount;
        } while (this.eliminatedPlayers.includes(this.currentPlayer) && this.getActivePlayers().length > 1);
        this.turnCount++;
    }

    getActivePlayers() {
        return Array.from({ length: this.playerCount }, (_, i) => i)
            .filter(i => !this.eliminatedPlayers.includes(i));
    }

    recordMove(player, fromPos, toPos, diceRoll, wasSnake = false, wasLadder = false) {
        this.moveHistory.push({
            player,
            fromPos,
            toPos,
            diceRoll,
            wasSnake,
            wasLadder,
            timestamp: Date.now()
        });
    }

    getCurrentPlayerPosition() {
        return this.playerPositions[this.currentPlayer];
    }

    setPlayerPosition(player, position) {
        this.playerPositions[player] = Math.max(1, Math.min(100, position));
    }

    getGameDuration() {
        if (!this.gameStartTime) return 0;
        return Date.now() - this.gameStartTime;
    }

    getWinner() {
        for (let i = 0; i < this.playerCount; i++) {
            if (this.playerPositions[i] >= 100) return i;
        }
        return null;
    }

    getPlayerName(index) {
        const names = ['Player One', 'Player Two', 'Player Three', 'Player Four'];
        return names[index] || `Player ${index + 1}`;
    }
}
