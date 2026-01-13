// Camera Controller - Cinematic camera with emotional response
import * as THREE from 'three';
import { GAME_CONFIG } from '../config/GameConfig.js';

export class CameraController {
    constructor(domElement) {
        this.domElement = domElement;
        this.camera = null;
        
        // Camera states
        this.currentMode = 'overview';
        this.targetPosition = new THREE.Vector3();
        this.targetLookAt = new THREE.Vector3();
        this.currentLookAt = new THREE.Vector3();
        
        // Animation
        this.isAnimating = false;
        this.animationProgress = 0;
        
        // Orbit controls for idle
        this.orbitAngle = 0;
        this.orbitRadius = 15;
        this.orbitHeight = 12;
        
        // Smoothing
        this.positionSmoothing = 0.05;
        this.lookAtSmoothing = 0.08;
        
        // Touch/mouse for manual control
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };
        this.manualOrbitOffset = 0;
    }

    init() {
        const { FOV, NEAR, FAR, DEFAULT_POSITION } = GAME_CONFIG.CAMERA;
        
        // Create perspective camera
        this.camera = new THREE.PerspectiveCamera(
            FOV,
            window.innerWidth / window.innerHeight,
            NEAR,
            FAR
        );
        
        // Set initial position
        this.camera.position.set(DEFAULT_POSITION.x, DEFAULT_POSITION.y, DEFAULT_POSITION.z);
        this.camera.lookAt(0, 0, 0);
        
        this.targetPosition.copy(this.camera.position);
        this.targetLookAt.set(0, 0, 0);
        this.currentLookAt.set(0, 0, 0);
        
        // Setup controls
        this.setupControls();
    }

    setupControls() {
        // Touch/Mouse controls for manual orbit
        this.domElement.addEventListener('pointerdown', (e) => {
            this.isDragging = true;
            this.dragStart = { x: e.clientX, y: e.clientY };
        });
        
        this.domElement.addEventListener('pointermove', (e) => {
            if (!this.isDragging) return;
            
            const dx = e.clientX - this.dragStart.x;
            this.manualOrbitOffset += dx * 0.002;
            this.dragStart = { x: e.clientX, y: e.clientY };
        });
        
        this.domElement.addEventListener('pointerup', () => {
            this.isDragging = false;
        });
        
        this.domElement.addEventListener('pointerleave', () => {
            this.isDragging = false;
        });
    }

    update(delta) {
        if (this.currentMode === 'overview' && !this.isAnimating) {
            // Slow orbit animation
            if (!this.isDragging) {
                this.orbitAngle += GAME_CONFIG.CAMERA.ORBIT_SPEED * delta * 1000;
            }
            
            const totalAngle = this.orbitAngle + this.manualOrbitOffset;
            
            this.targetPosition.x = Math.sin(totalAngle) * this.orbitRadius;
            this.targetPosition.z = Math.cos(totalAngle) * this.orbitRadius;
            this.targetPosition.y = this.orbitHeight + Math.sin(totalAngle * 0.5) * 0.5;
            
            this.targetLookAt.set(0, 0.5, 0);
        }
        
        // Smooth camera movement
        this.camera.position.lerp(this.targetPosition, this.positionSmoothing);
        this.currentLookAt.lerp(this.targetLookAt, this.lookAtSmoothing);
        this.camera.lookAt(this.currentLookAt);
    }

    animateToGameView() {
        this.isAnimating = true;
        
        // Animate from current position to game view
        const startPos = this.camera.position.clone();
        const endPos = new THREE.Vector3(0, 14, 10);
        const duration = 2000;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = this.easeInOutCubic(progress);
            
            this.camera.position.lerpVectors(startPos, endPos, eased);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.targetPosition.copy(endPos);
                this.orbitRadius = 10;
                this.orbitHeight = 14;
                this.isAnimating = false;
            }
        };
        
        animate();
    }

    focusOnDice(dicePosition) {
        this.currentMode = 'dice';
        this.isAnimating = true;
        
        const startPos = this.camera.position.clone();
        const startLookAt = this.currentLookAt.clone();
        
        // Position camera to watch dice
        const endPos = new THREE.Vector3(
            dicePosition.x + 2,
            dicePosition.y + 3,
            dicePosition.z + 2
        );
        
        const duration = 800;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = this.easeOutCubic(progress);
            
            this.camera.position.lerpVectors(startPos, endPos, eased);
            this.currentLookAt.lerpVectors(startLookAt, dicePosition, eased);
            this.camera.lookAt(this.currentLookAt);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.targetPosition.copy(endPos);
                this.targetLookAt.copy(dicePosition);
                this.isAnimating = false;
            }
        };
        
        animate();
    }

    followToken(tokenPosition) {
        this.currentMode = 'follow';
        
        // Smooth follow
        const offset = new THREE.Vector3(3, 4, 3);
        this.targetPosition.copy(tokenPosition).add(offset);
        this.targetLookAt.copy(tokenPosition);
    }

    dramaticTilt() {
        this.isAnimating = true;
        
        const startRotation = this.camera.rotation.z;
        const tiltAmount = 0.15;
        const duration = 1500;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Tilt and return
            const tilt = Math.sin(progress * Math.PI) * tiltAmount;
            this.camera.rotation.z = startRotation + tilt;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.camera.rotation.z = startRotation;
                this.isAnimating = false;
            }
        };
        
        animate();
    }

    returnToOverview() {
        this.currentMode = 'overview';
        this.isAnimating = true;
        
        const startPos = this.camera.position.clone();
        const endPos = new THREE.Vector3(
            Math.sin(this.orbitAngle) * this.orbitRadius,
            this.orbitHeight,
            Math.cos(this.orbitAngle) * this.orbitRadius
        );
        
        const duration = 1200;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = this.easeInOutCubic(progress);
            
            this.camera.position.lerpVectors(startPos, endPos, eased);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.targetPosition.copy(endPos);
                this.isAnimating = false;
            }
        };
        
        animate();
    }

    async victoryAnimation() {
        return new Promise((resolve) => {
            this.isAnimating = true;
            this.currentMode = 'victory';
            
            const startPos = this.camera.position.clone();
            const endPos = new THREE.Vector3(0, GAME_CONFIG.CAMERA.VICTORY_HEIGHT, 0.1);
            
            const startLookAt = this.currentLookAt.clone();
            const endLookAt = new THREE.Vector3(0, 0, 0);
            
            const duration = 3000;
            const startTime = Date.now();
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = this.easeInOutCubic(progress);
                
                // Lift camera slowly
                this.camera.position.lerpVectors(startPos, endPos, eased);
                this.currentLookAt.lerpVectors(startLookAt, endLookAt, eased);
                this.camera.lookAt(this.currentLookAt);
                
                // Slow rotation
                this.camera.rotation.z = Math.sin(progress * Math.PI * 0.5) * 0.05;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.isAnimating = false;
                    resolve();
                }
            };
            
            animate();
        });
    }

    resetToDefault() {
        const { DEFAULT_POSITION } = GAME_CONFIG.CAMERA;
        
        this.currentMode = 'overview';
        this.targetPosition.set(DEFAULT_POSITION.x, DEFAULT_POSITION.y, DEFAULT_POSITION.z);
        this.targetLookAt.set(0, 0, 0);
        this.orbitAngle = 0;
        this.manualOrbitOffset = 0;
        this.orbitRadius = 15;
        this.orbitHeight = 12;
    }

    resize(width, height) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    // Easing functions
    easeInOutCubic(x) {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    easeOutCubic(x) {
        return 1 - Math.pow(1 - x, 3);
    }
}
