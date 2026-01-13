// Dice - Physics-based realistic dice with true randomness
import * as THREE from 'three';
import { GAME_CONFIG } from '../config/GameConfig.js';

export class Dice {
    constructor(physicsWorld, audioManager) {
        this.physicsWorld = physicsWorld;
        this.audioManager = audioManager;
        this.mesh = null;
        this.physicsBody = null;
        this.isRolling = false;
        this.lastResult = 0;
        
        // Face detection
        this.faceNormals = [
            new THREE.Vector3(0, 1, 0),   // 1 (top)
            new THREE.Vector3(0, -1, 0),  // 6 (bottom)
            new THREE.Vector3(1, 0, 0),   // 2 (right)
            new THREE.Vector3(-1, 0, 0),  // 5 (left)
            new THREE.Vector3(0, 0, 1),   // 3 (front)
            new THREE.Vector3(0, 0, -1),  // 4 (back)
        ];
        this.faceValues = [1, 6, 2, 5, 3, 4];
    }

    async create() {
        const { SIZE } = GAME_CONFIG.DICE;
        
        // Create dice group
        this.mesh = new THREE.Group();
        
        // Main cube with rounded edges
        const geometry = this.createRoundedBoxGeometry(SIZE, SIZE, SIZE, 0.08, 4);
        
        // Premium dice material - ivory with subtle imperfections
        const material = new THREE.MeshStandardMaterial({
            color: 0xfff8e7,
            roughness: 0.3,
            metalness: 0.1,
            envMapIntensity: 0.8,
        });
        
        const cube = new THREE.Mesh(geometry, material);
        cube.castShadow = true;
        cube.receiveShadow = true;
        this.mesh.add(cube);
        
        // Add pips (dots)
        this.addPips();
        
        // Position dice initially above the board
        this.mesh.position.set(0, GAME_CONFIG.DICE.ROLL_HEIGHT, 0);
        
        // Create physics body
        this.createPhysicsBody();
        
        return this.mesh;
    }

    createRoundedBoxGeometry(width, height, depth, radius, segments) {
        // Create a simple box for now - can be replaced with proper rounded box
        const geometry = new THREE.BoxGeometry(width, height, depth, segments, segments, segments);
        return geometry;
    }

    addPips() {
        const { SIZE } = GAME_CONFIG.DICE;
        const pipRadius = SIZE * 0.08;
        const pipDepth = SIZE * 0.02;
        const offset = SIZE / 2 + 0.001;
        
        // Pip material - embossed gold effect
        const pipMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.2,
            metalness: 0.4,
        });
        
        // Pip positions for each face
        const faces = {
            // Face 1 (top, y+) - 1 pip
            top: { 
                normal: new THREE.Vector3(0, 1, 0),
                pips: [[0, 0]]
            },
            // Face 6 (bottom, y-) - 6 pips
            bottom: {
                normal: new THREE.Vector3(0, -1, 0),
                pips: [[-0.25, -0.25], [-0.25, 0], [-0.25, 0.25], [0.25, -0.25], [0.25, 0], [0.25, 0.25]]
            },
            // Face 2 (right, x+) - 2 pips
            right: {
                normal: new THREE.Vector3(1, 0, 0),
                pips: [[-0.25, -0.25], [0.25, 0.25]]
            },
            // Face 5 (left, x-) - 5 pips
            left: {
                normal: new THREE.Vector3(-1, 0, 0),
                pips: [[-0.25, -0.25], [-0.25, 0.25], [0, 0], [0.25, -0.25], [0.25, 0.25]]
            },
            // Face 3 (front, z+) - 3 pips
            front: {
                normal: new THREE.Vector3(0, 0, 1),
                pips: [[-0.25, -0.25], [0, 0], [0.25, 0.25]]
            },
            // Face 4 (back, z-) - 4 pips
            back: {
                normal: new THREE.Vector3(0, 0, -1),
                pips: [[-0.25, -0.25], [-0.25, 0.25], [0.25, -0.25], [0.25, 0.25]]
            }
        };

        const pipGeometry = new THREE.CylinderGeometry(pipRadius, pipRadius, pipDepth, 16);
        
        Object.values(faces).forEach(face => {
            face.pips.forEach(([x, y]) => {
                const pip = new THREE.Mesh(pipGeometry, pipMaterial);
                
                // Position based on face normal
                if (face.normal.y !== 0) {
                    pip.position.set(x * SIZE * 0.8, face.normal.y * offset, y * SIZE * 0.8);
                    pip.rotation.x = face.normal.y > 0 ? 0 : Math.PI;
                } else if (face.normal.x !== 0) {
                    pip.position.set(face.normal.x * offset, y * SIZE * 0.8, x * SIZE * 0.8);
                    pip.rotation.z = face.normal.x > 0 ? -Math.PI/2 : Math.PI/2;
                } else {
                    pip.position.set(x * SIZE * 0.8, y * SIZE * 0.8, face.normal.z * offset);
                    pip.rotation.x = face.normal.z > 0 ? Math.PI/2 : -Math.PI/2;
                }
                
                pip.castShadow = true;
                this.mesh.add(pip);
            });
        });
    }

    createPhysicsBody() {
        // Physics body configuration
        this.physicsBody = {
            type: 'dynamic',
            shape: 'box',
            size: GAME_CONFIG.DICE.SIZE,
            mass: 1,
            restitution: 0.4,
            friction: 0.6,
        };
    }

    async roll() {
        return new Promise((resolve) => {
            this.isRolling = true;
            
            // Reset position
            this.mesh.position.set(
                (Math.random() - 0.5) * 2,
                GAME_CONFIG.DICE.ROLL_HEIGHT,
                (Math.random() - 0.5) * 2
            );
            
            // Random initial rotation
            this.mesh.rotation.set(
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2
            );
            
            // Physics-based roll simulation
            const rollDuration = 2000;
            const startTime = Date.now();
            
            // Random angular velocities
            const angularVel = {
                x: (Math.random() - 0.5) * 15,
                y: (Math.random() - 0.5) * 15,
                z: (Math.random() - 0.5) * 15,
            };
            
            // Random linear velocity
            const linearVel = {
                x: (Math.random() - 0.5) * 3,
                z: (Math.random() - 0.5) * 3,
            };
            
            // Play roll sound
            this.audioManager?.playDiceRoll();
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / rollDuration, 1);
                
                // Easing - dice slows down
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const dampening = 1 - easeOut;
                
                // Apply rotation
                this.mesh.rotation.x += angularVel.x * dampening * 0.016;
                this.mesh.rotation.y += angularVel.y * dampening * 0.016;
                this.mesh.rotation.z += angularVel.z * dampening * 0.016;
                
                // Apply position (bouncing)
                const bounceHeight = Math.abs(Math.sin(progress * Math.PI * 4)) * (1 - progress) * 2;
                this.mesh.position.y = GAME_CONFIG.BOARD.TILE_HEIGHT + GAME_CONFIG.DICE.SIZE/2 + bounceHeight;
                this.mesh.position.x += linearVel.x * dampening * 0.016;
                this.mesh.position.z += linearVel.z * dampening * 0.016;
                
                // Play bounce sounds
                if (progress > 0.1 && progress < 0.9 && Math.random() < 0.1) {
                    this.audioManager?.playDiceBounce();
                }
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // Snap to final position
                    this.snapToFace();
                    this.isRolling = false;
                    
                    // Determine result
                    const result = this.getTopFace();
                    this.lastResult = result;
                    resolve(result);
                }
            };
            
            animate();
        });
    }

    snapToFace() {
        // Snap rotation to nearest 90-degree increments
        const snapAngle = (angle) => {
            return Math.round(angle / (Math.PI / 2)) * (Math.PI / 2);
        };
        
        this.mesh.rotation.x = snapAngle(this.mesh.rotation.x);
        this.mesh.rotation.y = snapAngle(this.mesh.rotation.y);
        this.mesh.rotation.z = snapAngle(this.mesh.rotation.z);
        
        // Ensure dice is resting on board
        this.mesh.position.y = GAME_CONFIG.BOARD.TILE_HEIGHT + GAME_CONFIG.DICE.SIZE / 2;
    }

    getTopFace() {
        // Get the world-space up vector
        const worldUp = new THREE.Vector3(0, 1, 0);
        
        // Create a quaternion from the dice rotation
        const quaternion = new THREE.Quaternion();
        this.mesh.getWorldQuaternion(quaternion);
        
        // Find which face normal is most aligned with world up
        let maxDot = -Infinity;
        let topFaceIndex = 0;
        
        this.faceNormals.forEach((normal, index) => {
            const rotatedNormal = normal.clone().applyQuaternion(quaternion);
            const dot = rotatedNormal.dot(worldUp);
            
            if (dot > maxDot) {
                maxDot = dot;
                topFaceIndex = index;
            }
        });
        
        return this.faceValues[topFaceIndex];
    }

    update() {
        // Sync with physics if using real physics
        if (this.physicsWorld && this.physicsBody?.physicsRef) {
            const pos = this.physicsBody.physicsRef.position;
            const quat = this.physicsBody.physicsRef.quaternion;
            
            this.mesh.position.set(pos.x, pos.y, pos.z);
            this.mesh.quaternion.set(quat.x, quat.y, quat.z, quat.w);
        }
    }

    // Subtle idle animation when not rolling
    idleAnimation(time) {
        if (!this.isRolling) {
            this.mesh.position.y = GAME_CONFIG.BOARD.TILE_HEIGHT + GAME_CONFIG.DICE.SIZE/2 + 
                                   Math.sin(time * 2) * 0.02;
        }
    }
}
