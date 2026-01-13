// Ladder - Wooden ladder with realistic details and physics
import * as THREE from 'three';
import { GAME_CONFIG, getWorldPosition } from '../config/GameConfig.js';

export class Ladder {
    constructor(startTile, endTile) {
        this.startTile = startTile;
        this.endTile = endTile;
        this.mesh = null;
        this.rungs = [];
        this.isAnimating = false;
    }

    async create() {
        const startPos = getWorldPosition(this.startTile, 0.1);
        const endPos = getWorldPosition(this.endTile, 0.1);
        
        this.mesh = new THREE.Group();
        
        // Calculate ladder dimensions
        const dx = endPos.x - startPos.x;
        const dy = endPos.y - startPos.y;
        const dz = endPos.z - startPos.z;
        const length = Math.sqrt(dx * dx + dz * dz);
        const height = Math.abs(this.endTile - this.startTile) / 10 * 0.8;
        
        // Create ladder frame (two rails)
        this.createRails(startPos, endPos, height);
        
        // Create rungs
        this.createRungs(startPos, endPos, height);
        
        // Position and rotate ladder
        this.positionLadder(startPos, endPos, height);
        
        return this.mesh;
    }

    createRails(startPos, endPos, height) {
        const { WIDTH } = GAME_CONFIG.LADDERS;
        const railWidth = 0.08;
        const railDepth = 0.05;
        
        // Wood material with grain effect
        const woodMaterial = new THREE.MeshStandardMaterial({
            color: GAME_CONFIG.COLORS.LADDER_WOOD,
            roughness: 0.8,
            metalness: 0.1,
            envMapIntensity: 0.3,
        });
        
        // Calculate ladder length
        const ladderLength = Math.sqrt(
            Math.pow(endPos.x - startPos.x, 2) +
            Math.pow(endPos.z - startPos.z, 2)
        ) + height;
        
        // Rail geometry
        const railGeometry = new THREE.BoxGeometry(railWidth, ladderLength, railDepth);
        
        // Left rail
        const leftRail = new THREE.Mesh(railGeometry, woodMaterial);
        leftRail.position.x = -WIDTH / 2;
        leftRail.castShadow = true;
        leftRail.receiveShadow = true;
        this.mesh.add(leftRail);
        this.leftRail = leftRail;
        
        // Right rail
        const rightRail = new THREE.Mesh(railGeometry, woodMaterial.clone());
        rightRail.position.x = WIDTH / 2;
        rightRail.castShadow = true;
        rightRail.receiveShadow = true;
        this.mesh.add(rightRail);
        this.rightRail = rightRail;
        
        // Add wood grain detail
        this.addWoodGrain(leftRail);
        this.addWoodGrain(rightRail);
    }

    createRungs(startPos, endPos, height) {
        const { WIDTH, RUNG_COUNT } = GAME_CONFIG.LADDERS;
        const rungWidth = 0.06;
        const rungHeight = 0.04;
        
        // Calculate ladder length
        const ladderLength = Math.sqrt(
            Math.pow(endPos.x - startPos.x, 2) +
            Math.pow(endPos.z - startPos.z, 2)
        ) + height;
        
        const rungSpacing = ladderLength / (RUNG_COUNT + 1);
        
        // Rung material - slightly different wood tone
        const rungMaterial = new THREE.MeshStandardMaterial({
            color: 0x7a4a2a,
            roughness: 0.75,
            metalness: 0.05,
        });
        
        for (let i = 1; i <= RUNG_COUNT; i++) {
            const rungGeometry = new THREE.BoxGeometry(WIDTH - 0.02, rungWidth, rungHeight);
            const rung = new THREE.Mesh(rungGeometry, rungMaterial.clone());
            
            // Position along ladder
            rung.position.y = -ladderLength / 2 + rungSpacing * i;
            rung.position.z = 0.03; // Slightly in front
            
            rung.castShadow = true;
            rung.receiveShadow = true;
            
            this.rungs.push(rung);
            this.mesh.add(rung);
            
            // Add screws
            this.addScrews(rung, WIDTH);
        }
    }

    addWoodGrain(rail) {
        // Add subtle lines for wood grain effect
        const grainGeometry = new THREE.BufferGeometry();
        const vertices = [];
        const grainCount = 8;
        
        for (let i = 0; i < grainCount; i++) {
            const x = (Math.random() - 0.5) * 0.06;
            const yStart = -rail.geometry.parameters.height / 2;
            const yEnd = rail.geometry.parameters.height / 2;
            
            vertices.push(x, yStart, 0.03);
            vertices.push(x + (Math.random() - 0.5) * 0.02, yEnd, 0.03);
        }
        
        grainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        
        const grainMaterial = new THREE.LineBasicMaterial({
            color: 0x5a3a1a,
            transparent: true,
            opacity: 0.3,
        });
        
        const grain = new THREE.LineSegments(grainGeometry, grainMaterial);
        rail.add(grain);
    }

    addScrews(rung, width) {
        // Small metallic screws at each end
        const screwGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.02, 8);
        const screwMaterial = new THREE.MeshStandardMaterial({
            color: 0x888888,
            roughness: 0.3,
            metalness: 0.9,
        });
        
        // Left screw
        const leftScrew = new THREE.Mesh(screwGeometry, screwMaterial);
        leftScrew.rotation.x = Math.PI / 2;
        leftScrew.position.set(-width / 2 + 0.06, 0, 0.03);
        rung.add(leftScrew);
        
        // Right screw
        const rightScrew = new THREE.Mesh(screwGeometry, screwMaterial);
        rightScrew.rotation.x = Math.PI / 2;
        rightScrew.position.set(width / 2 - 0.06, 0, 0.03);
        rung.add(rightScrew);
    }

    positionLadder(startPos, endPos, height) {
        // Calculate angle
        const dx = endPos.x - startPos.x;
        const dz = endPos.z - startPos.z;
        const horizontalDist = Math.sqrt(dx * dx + dz * dz);
        
        // Position at midpoint
        const midX = (startPos.x + endPos.x) / 2;
        const midZ = (startPos.z + endPos.z) / 2;
        const midY = height / 2 + GAME_CONFIG.BOARD.TILE_HEIGHT;
        
        this.mesh.position.set(midX, midY, midZ);
        
        // Rotate to face direction
        const angle = Math.atan2(dx, dz);
        this.mesh.rotation.y = angle;
        
        // Tilt ladder (lean against something)
        const tiltAngle = Math.atan2(height, horizontalDist);
        this.mesh.rotation.x = -Math.PI / 2 + tiltAngle * 0.7;
    }

    async triggerClimb(player) {
        return new Promise((resolve) => {
            this.isAnimating = true;
            
            // Vibration/creak animation
            const startTime = Date.now();
            const duration = 800;
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Subtle shake
                const shake = Math.sin(progress * Math.PI * 8) * 0.01 * (1 - progress);
                this.mesh.position.x += shake;
                
                // Rungs vibrate when climbed
                this.rungs.forEach((rung, index) => {
                    const rungProgress = (progress * this.rungs.length) % 1;
                    if (Math.floor(progress * this.rungs.length) === index) {
                        rung.position.z = 0.03 + Math.sin(rungProgress * Math.PI) * 0.02;
                    }
                });
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // Reset rung positions
                    this.rungs.forEach(rung => {
                        rung.position.z = 0.03;
                    });
                    this.isAnimating = false;
                    resolve();
                }
            };
            
            animate();
        });
    }

    update(time) {
        if (this.isAnimating) return;
        
        // Very subtle idle sway
        const sway = Math.sin(time * 0.5) * 0.002;
        this.mesh.rotation.z = sway;
    }
}
