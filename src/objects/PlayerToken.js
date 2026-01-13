// Player Token - Physical game piece with mass and personality
import * as THREE from 'three';
import { GAME_CONFIG } from '../config/GameConfig.js';

export class PlayerToken {
    constructor(playerId, color) {
        this.playerId = playerId;
        this.color = color;
        this.mesh = null;
        this.position = { x: 0, y: 0, z: 0 };
        this.isMoving = false;
        this.isCelebrating = false;
        
        // Animation state
        this.targetPosition = null;
        this.moveStartTime = 0;
        this.moveDuration = 0;
    }

    async create() {
        const { RADIUS, HEIGHT } = GAME_CONFIG.TOKENS;
        
        this.mesh = new THREE.Group();
        
        // Main body - elegant pawn shape
        const bodyGeometry = this.createPawnGeometry(RADIUS, HEIGHT);
        
        // Premium material with subsurface scattering effect
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: this.color,
            roughness: 0.2,
            metalness: 0.3,
            envMapIntensity: 1.0,
        });
        
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        this.mesh.add(body);
        
        // Gold band decoration
        const bandGeometry = new THREE.TorusGeometry(RADIUS * 0.6, RADIUS * 0.08, 8, 32);
        const bandMaterial = new THREE.MeshStandardMaterial({
            color: GAME_CONFIG.COLORS.GOLD,
            roughness: 0.2,
            metalness: 0.9,
        });
        
        const band = new THREE.Mesh(bandGeometry, bandMaterial);
        band.rotation.x = Math.PI / 2;
        band.position.y = HEIGHT * 0.3;
        band.castShadow = true;
        this.mesh.add(band);
        
        // Subtle glow effect
        const glowGeometry = new THREE.SphereGeometry(RADIUS * 1.5, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.color,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide,
        });
        
        this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.glow.position.y = HEIGHT * 0.5;
        this.mesh.add(this.glow);
        
        return this.mesh;
    }

    createPawnGeometry(radius, height) {
        // Create elegant pawn shape using lathe geometry
        const points = [];
        const segments = 20;
        
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            let r;
            
            if (t < 0.1) {
                // Base
                r = radius * (0.9 + t);
            } else if (t < 0.3) {
                // Lower body taper
                r = radius * (1 - (t - 0.1) * 1.5);
            } else if (t < 0.7) {
                // Main body
                r = radius * (0.7 - (t - 0.3) * 0.4);
            } else if (t < 0.85) {
                // Neck
                r = radius * (0.54 - (t - 0.7) * 1.5);
            } else {
                // Head (sphere top)
                const headT = (t - 0.85) / 0.15;
                r = radius * 0.32 * Math.cos(headT * Math.PI / 2);
            }
            
            points.push(new THREE.Vector2(Math.max(r, 0.01), t * height));
        }
        
        return new THREE.LatheGeometry(points, 32);
    }

    setPosition(x, y, z) {
        this.position = { x, y, z };
        this.mesh.position.set(x, y, z);
    }

    async moveTo(target, audioManager, duration = GAME_CONFIG.TOKENS.MOVE_DURATION * 1000) {
        return new Promise((resolve) => {
            this.isMoving = true;
            
            const startPos = { ...this.position };
            const startTime = Date.now();
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing with bounce
                const eased = this.easeOutBounce(progress);
                
                // Interpolate position
                const x = startPos.x + (target.x - startPos.x) * eased;
                const z = startPos.z + (target.z - startPos.z) * eased;
                
                // Add hop effect
                const hopHeight = Math.sin(progress * Math.PI) * GAME_CONFIG.TOKENS.BOUNCE_HEIGHT * 3;
                const y = target.y + hopHeight;
                
                this.mesh.position.set(x, y, z);
                
                // Slight tilt while moving
                this.mesh.rotation.z = Math.sin(progress * Math.PI * 2) * 0.1;
                this.mesh.rotation.x = Math.sin(progress * Math.PI) * 0.15;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.position = { x: target.x, y: target.y, z: target.z };
                    this.mesh.position.set(target.x, target.y, target.z);
                    this.mesh.rotation.set(0, 0, 0);
                    this.isMoving = false;
                    
                    // Play step sound
                    audioManager?.playTokenStep();
                    
                    resolve();
                }
            };
            
            animate();
        });
    }

    async slideTo(target, duration = 1500) {
        return new Promise((resolve) => {
            this.isMoving = true;
            
            const startPos = { ...this.position };
            const startTime = Date.now();
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Smooth sliding easing
                const eased = this.easeInOutCubic(progress);
                
                // Interpolate position with curve
                const x = startPos.x + (target.x - startPos.x) * eased;
                const z = startPos.z + (target.z - startPos.z) * eased;
                
                // Slight height variation for sliding feel
                const slideHeight = Math.sin(progress * Math.PI * 3) * 0.05;
                const y = target.y + slideHeight;
                
                this.mesh.position.set(x, y, z);
                
                // Wobble effect during slide
                this.mesh.rotation.z = Math.sin(progress * Math.PI * 6) * 0.15 * (1 - progress);
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.position = { x: target.x, y: target.y, z: target.z };
                    this.mesh.position.set(target.x, target.y, target.z);
                    this.mesh.rotation.set(0, 0, 0);
                    this.isMoving = false;
                    resolve();
                }
            };
            
            animate();
        });
    }

    async climbTo(target, duration = 1200) {
        return new Promise((resolve) => {
            this.isMoving = true;
            
            const startPos = { ...this.position };
            const startTime = Date.now();
            
            // Calculate climbing curve
            const midY = Math.max(startPos.y, target.y) + 1;
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Climbing easing
                const eased = this.easeOutQuad(progress);
                
                // X and Z interpolation
                const x = startPos.x + (target.x - startPos.x) * eased;
                const z = startPos.z + (target.z - startPos.z) * eased;
                
                // Y follows a climbing curve
                let y;
                if (progress < 0.5) {
                    // Going up
                    const upProgress = progress * 2;
                    y = startPos.y + (midY - startPos.y) * this.easeOutQuad(upProgress);
                } else {
                    // Coming down to target
                    const downProgress = (progress - 0.5) * 2;
                    y = midY + (target.y - midY) * this.easeInQuad(downProgress);
                }
                
                this.mesh.position.set(x, y, z);
                
                // Climbing rotation
                this.mesh.rotation.x = Math.sin(progress * Math.PI * 4) * 0.1;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.position = { x: target.x, y: target.y, z: target.z };
                    this.mesh.position.set(target.x, target.y, target.z);
                    this.mesh.rotation.set(0, 0, 0);
                    this.isMoving = false;
                    resolve();
                }
            };
            
            animate();
        });
    }

    celebrateVictory() {
        this.isCelebrating = true;
        
        const startY = this.mesh.position.y;
        const startTime = Date.now();
        const duration = 3000;
        
        const animate = () => {
            if (!this.isCelebrating) return;
            
            const elapsed = Date.now() - startTime;
            const progress = (elapsed % duration) / duration;
            
            // Gentle floating
            this.mesh.position.y = startY + Math.sin(progress * Math.PI * 2) * 0.3;
            
            // Slow spin
            this.mesh.rotation.y += 0.02;
            
            // Glow pulse
            if (this.glow) {
                this.glow.material.opacity = 0.1 + Math.sin(progress * Math.PI * 4) * 0.1;
                this.glow.scale.setScalar(1 + Math.sin(progress * Math.PI * 2) * 0.2);
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }

    update(time) {
        if (this.isMoving || this.isCelebrating) return;
        
        // Idle breathing animation
        const breathe = Math.sin(time * GAME_CONFIG.TOKENS.IDLE_PULSE_SPEED) * 0.02;
        this.mesh.position.y = this.position.y + breathe;
        
        // Subtle glow pulse
        if (this.glow) {
            this.glow.material.opacity = 0.08 + Math.sin(time * 3) * 0.04;
        }
    }

    reset() {
        this.isCelebrating = false;
        this.isMoving = false;
        this.mesh.rotation.set(0, 0, 0);
        if (this.glow) {
            this.glow.material.opacity = 0.1;
            this.glow.scale.setScalar(1);
        }
    }

    // Easing functions
    easeOutBounce(x) {
        const n1 = 7.5625;
        const d1 = 2.75;
        
        if (x < 1 / d1) {
            return n1 * x * x;
        } else if (x < 2 / d1) {
            return n1 * (x -= 1.5 / d1) * x + 0.75;
        } else if (x < 2.5 / d1) {
            return n1 * (x -= 2.25 / d1) * x + 0.9375;
        } else {
            return n1 * (x -= 2.625 / d1) * x + 0.984375;
        }
    }

    easeInOutCubic(x) {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    easeOutQuad(x) {
        return 1 - (1 - x) * (1 - x);
    }

    easeInQuad(x) {
        return x * x;
    }
}
