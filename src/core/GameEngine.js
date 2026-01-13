// Game Engine - Core 3D rendering and game logic orchestrator
import * as THREE from 'three';
import { Board } from '../objects/Board.js';
import { Dice } from '../objects/Dice.js';
import { PlayerToken } from '../objects/PlayerToken.js';
import { Snake } from '../objects/Snake.js';
import { Ladder } from '../objects/Ladder.js';
import { CameraController } from '../camera/CameraController.js';
import { LightingSystem } from '../lighting/LightingSystem.js';
import { ParticleSystem } from '../effects/ParticleSystem.js';
import { PhysicsWorld } from '../physics/PhysicsWorld.js';
import { GameState } from './GameState.js';
import { GAME_CONFIG, SNAKES, LADDERS, getWorldPosition } from '../config/GameConfig.js';

export class GameEngine {
    constructor(audioManager, uiManager) {
        this.audioManager = audioManager;
        this.uiManager = uiManager;
        
        // Three.js core
        this.scene = null;
        this.renderer = null;
        this.clock = null;
        
        // Game systems
        this.cameraController = null;
        this.lightingSystem = null;
        this.particleSystem = null;
        this.physicsWorld = null;
        
        // Game objects
        this.board = null;
        this.dice = null;
        this.players = [];
        this.snakes = new Map();
        this.ladders = new Map();
        
        // Game state
        this.gameState = null;
        this.isRunning = false;
        this.isPaused = false;
        
        // Performance monitoring
        this.frameCount = 0;
        this.lastFpsUpdate = 0;
        this.currentFps = 60;
        
        // Bind methods
        this.animate = this.animate.bind(this);
        this.onResize = this.onResize.bind(this);
    }

    async init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x1a1a2e, 0.015);
        
        // Create renderer with premium settings
        this.createRenderer();
        
        // Create clock for animations
        this.clock = new THREE.Clock();
        
        // Initialize physics
        this.physicsWorld = new PhysicsWorld();
        await this.physicsWorld.init();
        
        // Initialize camera
        this.cameraController = new CameraController(this.renderer.domElement);
        this.cameraController.init();
        
        // Initialize lighting
        this.lightingSystem = new LightingSystem(this.scene);
        this.lightingSystem.init();
        
        // Initialize particle system
        this.particleSystem = new ParticleSystem(this.scene);
        
        // Create game objects
        await this.createGameObjects();
        
        // Initialize game state
        this.gameState = new GameState();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start render loop
        this.isRunning = true;
        this.animate();
        
        return true;
    }

    createRenderer() {
        const container = document.getElementById('canvas-container');
        
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Premium rendering settings
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        container.appendChild(this.renderer.domElement);
    }

    async createGameObjects() {
        // Create the board
        this.board = new Board();
        await this.board.create();
        this.scene.add(this.board.mesh);
        this.physicsWorld.addBody(this.board.physicsBody);
        
        // Create dice
        this.dice = new Dice(this.physicsWorld, this.audioManager);
        await this.dice.create();
        this.scene.add(this.dice.mesh);
        
        // Create all 4 player tokens (will show/hide based on player count)
        for (let i = 0; i < 4; i++) {
            const player = new PlayerToken(i + 1, GAME_CONFIG.PLAYERS.COLORS[i]);
            await player.create();
            player.mesh.visible = false; // Hide initially
            this.scene.add(player.mesh);
            this.players.push(player);
        }
        
        // Create snakes
        for (const [start, end] of Object.entries(SNAKES)) {
            const snake = new Snake(parseInt(start), end);
            await snake.create();
            this.scene.add(snake.mesh);
            this.snakes.set(parseInt(start), snake);
        }
        
        // Create ladders
        for (const [start, end] of Object.entries(LADDERS)) {
            const ladder = new Ladder(parseInt(start), end);
            await ladder.create();
            this.scene.add(ladder.mesh);
            this.ladders.set(parseInt(start), ladder);
        }
        
        // Position players at start
        this.resetPlayerPositions();
    }

    resetPlayerPositions() {
        const startPos = getWorldPosition(1, 0);
        const playerCount = this.gameState?.playerCount || 2;
        
        // Position and show active players
        for (let i = 0; i < this.players.length; i++) {
            if (i < playerCount) {
                const offset = GAME_CONFIG.PLAYERS.START_OFFSETS[i];
                this.players[i].setPosition(
                    startPos.x + offset.x,
                    startPos.y,
                    startPos.z + offset.z
                );
                this.players[i].mesh.visible = true;
            } else {
                this.players[i].mesh.visible = false;
            }
        }
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', this.onResize);
        
        // Player count selection buttons
        for (let i = 2; i <= 4; i++) {
            const btn = document.getElementById(`player-count-${i}`);
            if (btn) {
                btn.addEventListener('click', () => this.selectPlayerCount(i));
            }
        }
        
        // Start button (now starts with selected player count)
        const startButton = document.getElementById('start-button');
        if (startButton) {
            startButton.addEventListener('click', () => this.startGame(this.selectedPlayerCount || 2));
        }
        
        // Roll button
        const rollButton = document.getElementById('roll-button');
        if (rollButton) {
            rollButton.addEventListener('click', () => this.rollDice());
        }
        
        // Play again button
        const playAgain = document.getElementById('play-again');
        if (playAgain) {
            playAgain.addEventListener('click', () => this.restartGame());
        }
        
        // Touch feedback
        document.addEventListener('pointerdown', (e) => this.createTouchRipple(e));
        
        // Default selected player count
        this.selectedPlayerCount = 2;
    }

    selectPlayerCount(count) {
        this.selectedPlayerCount = count;
        
        // Update UI selection
        for (let i = 2; i <= 4; i++) {
            const btn = document.getElementById(`player-count-${i}`);
            if (btn) {
                if (i === count) {
                    btn.classList.add('selected');
                } else {
                    btn.classList.remove('selected');
                }
            }
        }
    }

    createTouchRipple(event) {
        const ripple = document.createElement('div');
        ripple.className = 'touch-ripple';
        ripple.style.left = `${event.clientX}px`;
        ripple.style.top = `${event.clientY}px`;
        document.body.appendChild(ripple);
        
        requestAnimationFrame(() => {
            ripple.classList.add('animate');
        });
        
        setTimeout(() => ripple.remove(), 600);
    }

    startGame(playerCount = 2) {
        // Hide start screen
        const startScreen = document.getElementById('start-screen');
        if (startScreen) startScreen.classList.add('hidden');
        
        // Show roll button
        const rollButton = document.getElementById('roll-button');
        if (rollButton) rollButton.classList.add('visible');
        
        // Initialize game state with player count
        this.gameState.startGame(playerCount);
        
        // Reset and position players
        this.resetPlayerPositions();
        
        // Update UI to show all active players
        this.uiManager.setupPlayerPanels(playerCount);
        this.updatePlayerIndicators();
        
        // Play ambient sound
        this.audioManager?.playAmbient();
        
        // Camera animation
        this.cameraController.animateToGameView();
    }

    async rollDice() {
        if (this.gameState.isAnimating || this.gameState.isGameOver) return;
        
        this.gameState.isAnimating = true;
        this.uiManager.disableRollButton();
        
        // Camera focuses on dice
        this.cameraController.focusOnDice(this.dice.mesh.position);
        
        // Roll the dice with physics
        const result = await this.dice.roll();
        
        // Show result briefly
        this.uiManager.showDiceResult(result);
        this.audioManager?.playDiceSettle();
        
        // Wait for dramatic effect
        await this.delay(800);
        
        // Hide result
        this.uiManager.hideDiceResult();
        
        // Move current player
        await this.moveCurrentPlayer(result);
        
        // Check for win
        if (this.checkWin()) {
            await this.handleVictory();
            return;
        }
        
        // Switch turn
        this.gameState.nextTurn();
        this.updatePlayerIndicators();
        
        // Return camera to overview
        this.cameraController.returnToOverview();
        
        this.gameState.isAnimating = false;
        this.uiManager.enableRollButton();
    }

    async moveCurrentPlayer(spaces) {
        const player = this.players[this.gameState.currentPlayer];
        const currentPos = this.gameState.playerPositions[this.gameState.currentPlayer];
        let newPos = Math.min(currentPos + spaces, 100);
        
        // Animate movement tile by tile
        for (let i = currentPos + 1; i <= newPos; i++) {
            const worldPos = getWorldPosition(i, 0);
            await player.moveTo(worldPos, this.audioManager);
            this.uiManager.updatePlayerPosition(this.gameState.currentPlayer, i);
            await this.delay(100);
        }
        
        // Update game state position
        this.gameState.playerPositions[this.gameState.currentPlayer] = newPos;
        
        // Check for snake
        if (this.snakes.has(newPos)) {
            await this.handleSnake(newPos);
        }
        // Check for ladder
        else if (this.ladders.has(newPos)) {
            await this.handleLadder(newPos);
        }
        
        // Dust particles on landing
        const landPos = getWorldPosition(this.gameState.playerPositions[this.gameState.currentPlayer], 0);
        this.particleSystem.emitDust(landPos);
    }

    async handleSnake(position) {
        const snake = this.snakes.get(position);
        const endPosition = SNAKES[position];
        const player = this.players[this.gameState.currentPlayer];
        
        // Show message
        this.uiManager.showMessage('Oh no! A snake!');
        this.audioManager?.playSnakeHiss();
        
        // Camera dramatic tilt
        this.cameraController.dramaticTilt();
        
        // Snake animation
        await snake.triggerSlide(player);
        
        // Move player to end position
        const worldPos = getWorldPosition(endPosition, 0);
        await player.slideTo(worldPos, 1500);
        
        // Update position
        this.gameState.playerPositions[this.gameState.currentPlayer] = endPosition;
        this.uiManager.updatePlayerPosition(this.gameState.currentPlayer, endPosition);
        
        await this.delay(500);
        this.uiManager.hideMessage();
    }

    async handleLadder(position) {
        const ladder = this.ladders.get(position);
        const endPosition = LADDERS[position];
        const player = this.players[this.gameState.currentPlayer];
        
        // Show message
        this.uiManager.showMessage('Climbing up!');
        this.audioManager?.playLadderCreak();
        
        // Ladder animation
        await ladder.triggerClimb(player);
        
        // Move player to end position
        const worldPos = getWorldPosition(endPosition, 0);
        await player.climbTo(worldPos, 1200);
        
        // Update position
        this.gameState.playerPositions[this.gameState.currentPlayer] = endPosition;
        this.uiManager.updatePlayerPosition(this.gameState.currentPlayer, endPosition);
        
        await this.delay(500);
        this.uiManager.hideMessage();
    }

    checkWin() {
        return this.gameState.playerPositions[this.gameState.currentPlayer] >= 100;
    }

    async handleVictory() {
        this.gameState.isGameOver = true;
        const winner = this.gameState.currentPlayer;
        
        // Hide roll button
        this.uiManager.disableRollButton();
        document.getElementById('roll-button')?.classList.remove('visible');
        
        // Victory sequence
        this.audioManager?.playVictory();
        
        // Camera lifts slowly
        await this.cameraController.victoryAnimation();
        
        // Lighting warms
        this.lightingSystem.warmVictoryLighting();
        
        // Particle celebration
        const winnerPos = getWorldPosition(100, 0);
        this.particleSystem.celebrationBurst(winnerPos);
        
        // Player celebration animation
        this.players[winner].celebrateVictory();
        
        // Show victory screen
        await this.delay(2000);
        this.uiManager.showVictoryScreen(this.gameState.getPlayerName(winner));
    }

    restartGame() {
        // Hide victory screen
        this.uiManager.hideVictoryScreen();
        
        // Show player selection again
        const startScreen = document.getElementById('start-screen');
        if (startScreen) startScreen.classList.remove('hidden');
        
        // Reset game state
        this.gameState.reset();
        
        // Reset player positions
        const playerCount = this.gameState.playerCount;
        for (let i = 0; i < playerCount; i++) {
            this.players[i].reset();
            this.uiManager.updatePlayerPosition(i, 1);
        }
        this.resetPlayerPositions();
        
        // Reset lighting
        this.lightingSystem.resetLighting();
        
        // Reset camera
        this.cameraController.resetToDefault();
        
        // Hide roll button until new game starts
        const rollButton = document.getElementById('roll-button');
        if (rollButton) {
            rollButton.classList.remove('visible');
        }
    }

    updatePlayerIndicators() {
        const playerCount = this.gameState?.playerCount || 2;
        
        for (let i = 0; i < 4; i++) {
            const panel = document.getElementById(`player${i + 1}-panel`);
            const indicator = panel?.querySelector('.player-indicator');
            
            if (i < playerCount && panel) {
                if (this.gameState.currentPlayer === i) {
                    indicator?.classList.add('active');
                    panel.classList.add('current-turn');
                } else {
                    indicator?.classList.remove('active');
                    panel.classList.remove('current-turn');
                }
            }
        }
        
        // Update turn indicator text
        this.uiManager.updateTurnIndicator(this.gameState.currentPlayer);
    }

    animate() {
        if (!this.isRunning) return;
        
        requestAnimationFrame(this.animate);
        
        if (this.isPaused) return;
        
        const delta = this.clock.getDelta();
        const elapsed = this.clock.getElapsedTime();
        
        // Update physics
        this.physicsWorld?.update(delta);
        
        // Update dice physics sync
        this.dice?.update();
        
        // Update camera
        this.cameraController?.update(delta);
        
        // Update players (idle animations)
        this.players.forEach(player => player.update(elapsed));
        
        // Update snakes
        this.snakes.forEach(snake => snake.update(elapsed));
        
        // Update ladders
        this.ladders.forEach(ladder => ladder.update(elapsed));
        
        // Update particles
        this.particleSystem?.update(delta);
        
        // Update lighting
        this.lightingSystem?.update(elapsed);
        
        // Render scene
        this.renderer.render(this.scene, this.cameraController.camera);
        
        // Performance monitoring
        this.updatePerformance();
    }

    updatePerformance() {
        this.frameCount++;
        const now = performance.now();
        
        if (now - this.lastFpsUpdate >= 1000) {
            this.currentFps = this.frameCount;
            this.frameCount = 0;
            this.lastFpsUpdate = now;
            
            // Adaptive quality
            if (GAME_CONFIG.PERFORMANCE.ADAPTIVE_QUALITY) {
                if (this.currentFps < 30) {
                    this.renderer.setPixelRatio(1);
                } else if (this.currentFps > 55) {
                    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                }
            }
        }
    }

    onResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.cameraController?.resize(width, height);
        this.renderer?.setSize(width, height);
    }

    pause() {
        this.isPaused = true;
        this.audioManager?.pauseAll();
    }

    resume() {
        this.isPaused = false;
        this.audioManager?.resumeAll();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    dispose() {
        this.isRunning = false;
        window.removeEventListener('resize', this.onResize);
        
        // Dispose Three.js resources
        this.scene?.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
        });
        
        this.renderer?.dispose();
    }
}
