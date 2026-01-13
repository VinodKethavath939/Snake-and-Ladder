// Snake - Realistic serpent with dynamic animation
import * as THREE from 'three';
import { GAME_CONFIG, getWorldPosition } from '../config/GameConfig.js';

export class Snake {
    constructor(startTile, endTile) {
        this.startTile = startTile;
        this.endTile = endTile;
        this.mesh = null;
        this.segments = [];
        this.curve = null;
        this.isAnimating = false;
        
        // Animation state
        this.coilPhase = 0;
        this.eyeTarget = null;
    }

    async create() {
        const startPos = getWorldPosition(this.startTile, 0.3);
        const endPos = getWorldPosition(this.endTile, 0.1);
        
        this.mesh = new THREE.Group();
        
        // Create snake body using tube geometry along a curve
        this.curve = this.createSnakeCurve(startPos, endPos);
        
        // Snake body
        const bodyGeometry = new THREE.TubeGeometry(this.curve, 100, 0.15, 12, false);
        
        // Realistic snake material with scale pattern
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: GAME_CONFIG.COLORS.SNAKE_BODY,
            roughness: 0.4,
            metalness: 0.2,
            envMapIntensity: 0.6,
        });
        
        this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.body.castShadow = true;
        this.body.receiveShadow = true;
        this.mesh.add(this.body);
        
        // Add scale detail overlay
        this.addScalePattern();
        
        // Create head
        this.createHead(startPos);
        
        // Create tail
        this.createTail(endPos);
        
        return this.mesh;
    }

    createSnakeCurve(start, end) {
        // Create a natural snake curve
        const points = [];
        const segments = 20;
        
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            
            // Linear interpolation with S-curve offsets
            const x = start.x + (end.x - start.x) * t;
            const z = start.z + (end.z - start.z) * t;
            
            // Y follows the board height with some variation
            const baseY = start.y + (end.y - start.y) * t;
            
            // Add S-curve waviness
            const waveAmplitude = 0.5 * Math.sin(t * Math.PI);
            const perpX = -(end.z - start.z) / Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.z - start.z, 2));
            const perpZ = (end.x - start.x) / Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.z - start.z, 2));
            
            const waveOffset = Math.sin(t * Math.PI * 3) * waveAmplitude;
            
            points.push(new THREE.Vector3(
                x + (isNaN(perpX) ? 0 : perpX * waveOffset),
                baseY + Math.sin(t * Math.PI) * 0.3,
                z + (isNaN(perpZ) ? 0 : perpZ * waveOffset)
            ));
        }
        
        return new THREE.CatmullRomCurve3(points);
    }

    addScalePattern() {
        // Create scale effect using bump/normal technique with geometry
        // For performance, we'll add a subtle wireframe effect
        const scaleGeometry = new THREE.TubeGeometry(this.curve, 50, 0.16, 8, false);
        
        const scaleMaterial = new THREE.MeshBasicMaterial({
            color: GAME_CONFIG.COLORS.SNAKE_BELLY,
            transparent: true,
            opacity: 0.15,
            wireframe: true,
        });
        
        const scales = new THREE.Mesh(scaleGeometry, scaleMaterial);
        this.mesh.add(scales);
    }

    createHead(position) {
        const headGroup = new THREE.Group();
        
        // Head shape - elongated
        const headGeometry = new THREE.SphereGeometry(0.2, 16, 12);
        headGeometry.scale(1.3, 0.8, 1);
        
        const headMaterial = new THREE.MeshStandardMaterial({
            color: GAME_CONFIG.COLORS.SNAKE_BODY,
            roughness: 0.3,
            metalness: 0.2,
        });
        
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.castShadow = true;
        headGroup.add(head);
        
        // Eyes
        const eyeGeometry = new THREE.SphereGeometry(0.05, 12, 12);
        const eyeMaterial = new THREE.MeshStandardMaterial({
            color: 0xffff00,
            roughness: 0.1,
            metalness: 0.5,
            emissive: 0x444400,
        });
        
        const pupilGeometry = new THREE.SphereGeometry(0.025, 8, 8);
        const pupilMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        
        // Left eye
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.1, 0.05, 0.15);
        const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
        leftPupil.position.set(0, 0, 0.03);
        leftEye.add(leftPupil);
        headGroup.add(leftEye);
        this.leftEye = leftEye;
        
        // Right eye
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.1, 0.05, 0.15);
        const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
        rightPupil.position.set(0, 0, 0.03);
        rightEye.add(rightPupil);
        headGroup.add(rightEye);
        this.rightEye = rightEye;
        
        // Tongue
        const tongueGeometry = new THREE.ConeGeometry(0.02, 0.15, 4);
        const tongueMaterial = new THREE.MeshBasicMaterial({ color: 0xff3366 });
        
        this.tongue = new THREE.Mesh(tongueGeometry, tongueMaterial);
        this.tongue.rotation.x = Math.PI / 2;
        this.tongue.position.set(0, -0.05, 0.25);
        this.tongue.visible = false;
        headGroup.add(this.tongue);
        
        // Position head at start of curve
        const headPos = this.curve.getPoint(0);
        const headDir = this.curve.getTangent(0);
        headGroup.position.copy(headPos);
        headGroup.lookAt(headPos.clone().add(headDir));
        
        this.head = headGroup;
        this.mesh.add(headGroup);
    }

    createTail(position) {
        // Tapered tail
        const tailGeometry = new THREE.ConeGeometry(0.1, 0.4, 8);
        const tailMaterial = new THREE.MeshStandardMaterial({
            color: GAME_CONFIG.COLORS.SNAKE_BODY,
            roughness: 0.4,
            metalness: 0.2,
        });
        
        const tail = new THREE.Mesh(tailGeometry, tailMaterial);
        tail.castShadow = true;
        
        // Position at end of curve
        const tailPos = this.curve.getPoint(1);
        const tailDir = this.curve.getTangent(1);
        tail.position.copy(tailPos);
        tail.lookAt(tailPos.clone().add(tailDir.multiplyScalar(-1)));
        tail.rotation.x += Math.PI / 2;
        
        this.tail = tail;
        this.mesh.add(tail);
    }

    trackPlayer(playerPosition) {
        if (!this.head || !playerPosition) return;
        
        // Eyes track player
        const headPos = this.head.position;
        const toPlayer = new THREE.Vector3(
            playerPosition.x - headPos.x,
            playerPosition.y - headPos.y,
            playerPosition.z - headPos.z
        ).normalize();
        
        // Smooth eye movement
        if (this.leftEye && this.rightEye) {
            const maxRotation = 0.3;
            this.leftEye.rotation.y = THREE.MathUtils.clamp(toPlayer.x * 0.5, -maxRotation, maxRotation);
            this.rightEye.rotation.y = THREE.MathUtils.clamp(toPlayer.x * 0.5, -maxRotation, maxRotation);
        }
    }

    async triggerSlide(player) {
        return new Promise((resolve) => {
            this.isAnimating = true;
            
            // Show tongue flick
            this.flickTongue();
            
            // Coil animation before strike
            const startTime = Date.now();
            const coilDuration = 500;
            
            const coilAnimate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / coilDuration, 1);
                
                // Subtle body tension
                this.body.scale.x = 1 + Math.sin(progress * Math.PI) * 0.1;
                this.body.scale.z = 1 + Math.sin(progress * Math.PI) * 0.1;
                
                if (progress < 1) {
                    requestAnimationFrame(coilAnimate);
                } else {
                    this.body.scale.set(1, 1, 1);
                    this.isAnimating = false;
                    resolve();
                }
            };
            
            coilAnimate();
        });
    }

    flickTongue() {
        if (!this.tongue) return;
        
        let flickCount = 0;
        const maxFlicks = 4;
        
        const flick = () => {
            if (flickCount >= maxFlicks) {
                this.tongue.visible = false;
                return;
            }
            
            this.tongue.visible = !this.tongue.visible;
            if (this.tongue.visible) {
                this.tongue.scale.z = 0.5 + Math.random() * 0.5;
            }
            
            flickCount++;
            setTimeout(flick, 100);
        };
        
        flick();
    }

    update(time) {
        // Subtle idle movement
        if (!this.isAnimating) {
            // Gentle swaying
            this.coilPhase += 0.02;
            
            if (this.head) {
                this.head.rotation.y = Math.sin(this.coilPhase) * 0.1;
                this.head.position.y += Math.sin(time * 2) * 0.001;
            }
            
            // Occasional tongue flick
            if (Math.random() < 0.002) {
                this.flickTongue();
            }
        }
    }
}
