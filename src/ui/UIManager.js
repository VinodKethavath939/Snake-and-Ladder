// UI Manager - Invisible design with tactile feedback
export class UIManager {
    constructor() {
        this.elements = {};
        this.isRollEnabled = true;
        this.playerCount = 2;
        this.playerNames = ['Player One', 'Player Two', 'Player Three', 'Player Four'];
    }

    init() {
        // Cache DOM elements
        this.elements = {
            rollButton: document.getElementById('roll-button'),
            diceResult: document.getElementById('dice-result'),
            messageDisplay: document.getElementById('message-display'),
            messageText: document.getElementById('message-text'),
            victoryScreen: document.getElementById('victory-screen'),
            winnerName: document.getElementById('winner-name'),
            turnIndicator: document.getElementById('turn-indicator'),
            turnText: document.getElementById('turn-text'),
            playerPanels: [
                document.getElementById('player1-panel'),
                document.getElementById('player2-panel'),
                document.getElementById('player3-panel'),
                document.getElementById('player4-panel'),
            ],
            playerPositions: [
                document.getElementById('p1-position'),
                document.getElementById('p2-position'),
                document.getElementById('p3-position'),
                document.getElementById('p4-position'),
            ],
        };
    }

    // Setup player panels based on player count
    setupPlayerPanels(playerCount) {
        this.playerCount = playerCount;
        
        // Show/hide panels based on player count
        this.elements.playerPanels.forEach((panel, index) => {
            if (panel) {
                if (index < playerCount) {
                    panel.classList.add('visible');
                } else {
                    panel.classList.remove('visible');
                }
            }
        });
        
        // Show turn indicator
        if (this.elements.turnIndicator) {
            this.elements.turnIndicator.classList.add('visible');
        }
        
        // Reset all positions to 1
        for (let i = 0; i < playerCount; i++) {
            this.updatePlayerPosition(i, 1);
        }
    }

    // Update turn indicator
    updateTurnIndicator(currentPlayer) {
        if (this.elements.turnText) {
            this.elements.turnText.textContent = `${this.playerNames[currentPlayer]}'s Turn`;
        }
    }

    // Dice Result Display
    showDiceResult(number) {
        if (!this.elements.diceResult) return;
        
        this.elements.diceResult.textContent = number;
        this.elements.diceResult.classList.add('visible');
        
        // Subtle scale animation
        this.elements.diceResult.style.transform = 'translate(-50%, -50%) scale(0.8)';
        requestAnimationFrame(() => {
            this.elements.diceResult.style.transition = 'transform 0.3s ease-out';
            this.elements.diceResult.style.transform = 'translate(-50%, -50%) scale(1)';
        });
    }

    hideDiceResult() {
        if (!this.elements.diceResult) return;
        
        this.elements.diceResult.classList.remove('visible');
    }

    // Roll Button Control
    enableRollButton() {
        if (!this.elements.rollButton) return;
        
        this.isRollEnabled = true;
        this.elements.rollButton.classList.remove('disabled');
    }

    disableRollButton() {
        if (!this.elements.rollButton) return;
        
        this.isRollEnabled = false;
        this.elements.rollButton.classList.add('disabled');
    }

    // Message Display
    showMessage(text) {
        if (!this.elements.messageDisplay || !this.elements.messageText) return;
        
        this.elements.messageText.textContent = text;
        this.elements.messageDisplay.classList.add('visible');
    }

    hideMessage() {
        if (!this.elements.messageDisplay) return;
        
        this.elements.messageDisplay.classList.remove('visible');
    }

    // Player Position Updates
    updatePlayerPosition(playerIndex, position) {
        const element = this.elements.playerPositions[playerIndex];
        if (!element) return;
        
        // Animate the number change
        element.style.transform = 'scale(1.2)';
        element.textContent = position;
        
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 200);
    }

    // Victory Screen
    showVictoryScreen(winnerName) {
        if (!this.elements.victoryScreen || !this.elements.winnerName) return;
        
        this.elements.winnerName.textContent = winnerName;
        this.elements.victoryScreen.classList.add('visible');
    }

    hideVictoryScreen() {
        if (!this.elements.victoryScreen) return;
        
        this.elements.victoryScreen.classList.remove('visible');
    }

    // Player Turn Indicator
    setActivePlayer(playerIndex) {
        const panels = [this.elements.player1Panel, this.elements.player2Panel];
        
        panels.forEach((panel, index) => {
            if (!panel) return;
            
            const indicator = panel.querySelector('.player-indicator');
            if (indicator) {
                if (index === playerIndex) {
                    indicator.classList.add('active');
                } else {
                    indicator.classList.remove('active');
                }
            }
        });
    }

    // Haptic Feedback (for mobile)
    triggerHaptic(type = 'light') {
        if (!navigator.vibrate) return;
        
        switch (type) {
            case 'light':
                navigator.vibrate(10);
                break;
            case 'medium':
                navigator.vibrate(25);
                break;
            case 'heavy':
                navigator.vibrate(50);
                break;
            case 'success':
                navigator.vibrate([10, 50, 10]);
                break;
            case 'error':
                navigator.vibrate([50, 30, 50]);
                break;
        }
    }

    // Toast Notification (minimal, non-intrusive)
    showToast(message, duration = 2000) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            padding: 12px 24px;
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            color: rgba(255, 255, 255, 0.8);
            font-size: 0.85rem;
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 1000;
        `;
        
        document.body.appendChild(toast);
        
        // Animate in
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });
        
        // Animate out and remove
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(-20px)';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
}
