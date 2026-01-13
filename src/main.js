// Snake & Ladder 3D - Main Entry Point
// A premium AAA-quality board game experience

import { GameEngine } from './core/GameEngine.js';
import { AudioManager } from './audio/AudioManager.js';
import { UIManager } from './ui/UIManager.js';

class SnakeAndLadder3D {
    constructor() {
        this.gameEngine = null;
        this.audioManager = null;
        this.uiManager = null;
        this.isInitialized = false;
    }

    async init() {
        try {
            // Update loading state
            this.updateLoadingProgress(5, 'Initializing systems...');

            // Initialize Audio Manager
            this.audioManager = new AudioManager();
            await this.audioManager.init();
            this.updateLoadingProgress(15, 'Audio systems ready...');

            // Initialize UI Manager
            this.uiManager = new UIManager();
            this.uiManager.init();
            this.updateLoadingProgress(25, 'Interface prepared...');

            // Initialize Game Engine (handles 3D rendering, physics, etc.)
            this.gameEngine = new GameEngine(this.audioManager, this.uiManager);
            await this.gameEngine.init();
            this.updateLoadingProgress(100, 'Experience ready...');

            // Hide loading screen after a brief moment
            setTimeout(() => {
                this.hideLoadingScreen();
                this.showStartScreen();
            }, 500);

            this.isInitialized = true;
            console.log('🎮 Snake & Ladder 3D initialized successfully');

        } catch (error) {
            console.error('Failed to initialize game:', error);
            this.showError('Failed to initialize. Please refresh the page.');
        }
    }

    updateLoadingProgress(percent, text) {
        const loadingBar = document.getElementById('loading-bar');
        const loadingText = document.getElementById('loading-text');
        
        if (loadingBar) loadingBar.style.width = `${percent}%`;
        if (loadingText) loadingText.textContent = text;
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
    }

    showStartScreen() {
        const startScreen = document.getElementById('start-screen');
        if (startScreen) {
            startScreen.classList.remove('hidden');
        }
    }

    showError(message) {
        const loadingText = document.getElementById('loading-text');
        if (loadingText) {
            loadingText.textContent = message;
            loadingText.style.color = '#e74c3c';
        }
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new SnakeAndLadder3D();
    game.init();
    
    // Make game instance globally available for debugging
    window.snakeLadder = game;
});

// Handle visibility changes for performance
document.addEventListener('visibilitychange', () => {
    if (window.snakeLadder?.gameEngine) {
        if (document.hidden) {
            window.snakeLadder.gameEngine.pause();
        } else {
            window.snakeLadder.gameEngine.resume();
        }
    }
});

// Prevent context menu on long press (mobile)
document.addEventListener('contextmenu', (e) => e.preventDefault());

export { SnakeAndLadder3D };
