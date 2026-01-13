// Board - The physical game board with realistic materials
import * as THREE from 'three';
import { GAME_CONFIG, getTilePosition } from '../config/GameConfig.js';

export class Board {
    constructor() {
        this.mesh = null;
        this.physicsBody = null;
        this.tiles = [];
    }

    async create() {
        const group = new THREE.Group();
        
        // Create base board
        const baseBoard = this.createBaseBoard();
        group.add(baseBoard);
        
        // Create tiles
        const tilesGroup = this.createTiles();
        group.add(tilesGroup);
        
        // Create board frame
        const frame = this.createFrame();
        group.add(frame);
        
        // Create tile numbers
        const numbers = await this.createTileNumbers();
        group.add(numbers);
        
        this.mesh = group;
        this.createPhysicsBody();
        
        return this.mesh;
    }

    createBaseBoard() {
        const { SIZE, TILE_SIZE, TILE_HEIGHT } = GAME_CONFIG.BOARD;
        const totalSize = SIZE * TILE_SIZE + 1;
        
        // Main board geometry with rounded edges
        const geometry = new THREE.BoxGeometry(totalSize, TILE_HEIGHT * 2, totalSize);
        
        // Premium wood material
        const material = new THREE.MeshStandardMaterial({
            color: 0x5c4033,
            roughness: 0.8,
            metalness: 0.1,
            envMapIntensity: 0.5,
        });
        
        const board = new THREE.Mesh(geometry, material);
        board.position.y = -TILE_HEIGHT;
        board.receiveShadow = true;
        board.castShadow = true;
        
        return board;
    }

    createTiles() {
        const tilesGroup = new THREE.Group();
        const { SIZE, TILE_SIZE, TILE_HEIGHT } = GAME_CONFIG.BOARD;
        
        for (let i = 1; i <= 100; i++) {
            const pos = getTilePosition(i);
            const isLight = (pos.row + pos.col) % 2 === 0;
            
            // Create tile with slight height variation for realism
            const heightVariation = Math.random() * 0.01;
            const geometry = new THREE.BoxGeometry(
                TILE_SIZE * 0.95,
                TILE_HEIGHT + heightVariation,
                TILE_SIZE * 0.95
            );
            
            // Subtle color variation
            const baseColor = isLight ? GAME_CONFIG.COLORS.BOARD_LIGHT : GAME_CONFIG.COLORS.BOARD_DARK;
            const colorVariation = new THREE.Color(baseColor);
            colorVariation.offsetHSL(0, 0, (Math.random() - 0.5) * 0.05);
            
            const material = new THREE.MeshStandardMaterial({
                color: colorVariation,
                roughness: 0.6 + Math.random() * 0.2,
                metalness: 0.05,
                envMapIntensity: 0.3,
            });
            
            const tile = new THREE.Mesh(geometry, material);
            tile.position.set(pos.x, TILE_HEIGHT / 2, pos.z);
            tile.receiveShadow = true;
            tile.castShadow = true;
            tile.userData.tileNumber = i;
            
            // Add micro-detail: edge wear
            this.addEdgeWear(tile);
            
            this.tiles.push(tile);
            tilesGroup.add(tile);
        }
        
        return tilesGroup;
    }

    addEdgeWear(tile) {
        // Subtle edge darkening effect via vertex colors or additional geometry
        // For performance, we'll use a simple approach with slightly modified geometry
        const edges = new THREE.EdgesGeometry(tile.geometry);
        const lineMaterial = new THREE.LineBasicMaterial({ 
            color: 0x3d3d3d,
            transparent: true,
            opacity: 0.15
        });
        const wireframe = new THREE.LineSegments(edges, lineMaterial);
        tile.add(wireframe);
    }

    createFrame() {
        const frameGroup = new THREE.Group();
        const { SIZE, TILE_SIZE, TILE_HEIGHT } = GAME_CONFIG.BOARD;
        const boardSize = SIZE * TILE_SIZE;
        const frameWidth = 0.3;
        const frameHeight = TILE_HEIGHT * 3;
        
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: 0x3d2817,
            roughness: 0.7,
            metalness: 0.2,
        });
        
        // Create four frame sides
        const positions = [
            { x: 0, z: boardSize/2 + frameWidth/2, rotY: 0, width: boardSize + frameWidth * 2 },
            { x: 0, z: -boardSize/2 - frameWidth/2, rotY: 0, width: boardSize + frameWidth * 2 },
            { x: boardSize/2 + frameWidth/2, z: 0, rotY: Math.PI/2, width: boardSize },
            { x: -boardSize/2 - frameWidth/2, z: 0, rotY: Math.PI/2, width: boardSize },
        ];
        
        positions.forEach(pos => {
            const geometry = new THREE.BoxGeometry(pos.width, frameHeight, frameWidth);
            const frame = new THREE.Mesh(geometry, frameMaterial);
            frame.position.set(pos.x, frameHeight/2 - TILE_HEIGHT, pos.z);
            frame.rotation.y = pos.rotY;
            frame.castShadow = true;
            frame.receiveShadow = true;
            frameGroup.add(frame);
        });
        
        // Corner ornaments
        const cornerGeo = new THREE.CylinderGeometry(frameWidth * 0.8, frameWidth * 0.8, frameHeight, 16);
        const cornerMaterial = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            roughness: 0.3,
            metalness: 0.8,
        });
        
        const corners = [
            { x: boardSize/2 + frameWidth/2, z: boardSize/2 + frameWidth/2 },
            { x: -boardSize/2 - frameWidth/2, z: boardSize/2 + frameWidth/2 },
            { x: boardSize/2 + frameWidth/2, z: -boardSize/2 - frameWidth/2 },
            { x: -boardSize/2 - frameWidth/2, z: -boardSize/2 - frameWidth/2 },
        ];
        
        corners.forEach(corner => {
            const mesh = new THREE.Mesh(cornerGeo, cornerMaterial);
            mesh.position.set(corner.x, frameHeight/2 - TILE_HEIGHT, corner.z);
            mesh.castShadow = true;
            frameGroup.add(mesh);
        });
        
        return frameGroup;
    }

    async createTileNumbers() {
        const numbersGroup = new THREE.Group();
        const { TILE_SIZE, TILE_HEIGHT } = GAME_CONFIG.BOARD;
        
        // Create canvas for each number
        for (let i = 1; i <= 100; i++) {
            const pos = getTilePosition(i);
            
            // Create canvas texture
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            
            // Draw number
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.font = 'bold 32px serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(i.toString(), 32, 32);
            
            const texture = new THREE.CanvasTexture(canvas);
            texture.minFilter = THREE.LinearFilter;
            
            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                depthWrite: false,
            });
            
            const geometry = new THREE.PlaneGeometry(TILE_SIZE * 0.6, TILE_SIZE * 0.6);
            const numberMesh = new THREE.Mesh(geometry, material);
            numberMesh.rotation.x = -Math.PI / 2;
            numberMesh.position.set(pos.x, TILE_HEIGHT + 0.01, pos.z);
            
            numbersGroup.add(numberMesh);
        }
        
        return numbersGroup;
    }

    createPhysicsBody() {
        // Physics body will be created in PhysicsWorld
        // This is a placeholder for the board's collision
        this.physicsBody = {
            type: 'static',
            shape: 'box',
            size: {
                x: GAME_CONFIG.BOARD.SIZE * GAME_CONFIG.BOARD.TILE_SIZE + 1,
                y: GAME_CONFIG.BOARD.TILE_HEIGHT * 2,
                z: GAME_CONFIG.BOARD.SIZE * GAME_CONFIG.BOARD.TILE_SIZE + 1
            },
            position: { x: 0, y: -GAME_CONFIG.BOARD.TILE_HEIGHT, z: 0 }
        };
    }

    // Board flex effect when dice lands
    flexBoard(impactPosition, intensity = 0.02) {
        // Subtle board deformation animation
        this.tiles.forEach(tile => {
            const distance = Math.sqrt(
                Math.pow(tile.position.x - impactPosition.x, 2) +
                Math.pow(tile.position.z - impactPosition.z, 2)
            );
            
            const maxDistance = 3;
            if (distance < maxDistance) {
                const flex = (1 - distance / maxDistance) * intensity;
                
                // Animate tile depression and return
                const originalY = tile.position.y;
                const targetY = originalY - flex;
                
                // Simple animation
                tile.position.y = targetY;
                setTimeout(() => {
                    tile.position.y = originalY;
                }, 100);
            }
        });
    }

    getTile(number) {
        return this.tiles.find(t => t.userData.tileNumber === number);
    }
}
