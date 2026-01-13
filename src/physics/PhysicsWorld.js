// Physics World - Realistic physics simulation
import { GAME_CONFIG } from '../config/GameConfig.js';

export class PhysicsWorld {
    constructor() {
        this.bodies = [];
        this.gravity = GAME_CONFIG.PHYSICS.GRAVITY;
        this.substeps = GAME_CONFIG.PHYSICS.SUBSTEPS;
    }

    async init() {
        // Initialize physics world
        // Using simplified physics for performance
        // Can be replaced with cannon-es for full physics
        return true;
    }

    addBody(bodyConfig) {
        if (!bodyConfig) return;
        
        const body = {
            ...bodyConfig,
            velocity: { x: 0, y: 0, z: 0 },
            angularVelocity: { x: 0, y: 0, z: 0 },
        };
        
        this.bodies.push(body);
        return body;
    }

    removeBody(body) {
        const index = this.bodies.indexOf(body);
        if (index > -1) {
            this.bodies.splice(index, 1);
        }
    }

    update(delta) {
        const dt = delta / this.substeps;
        
        for (let step = 0; step < this.substeps; step++) {
            this.bodies.forEach(body => {
                if (body.type === 'dynamic') {
                    // Apply gravity
                    body.velocity.y += this.gravity * dt;
                    
                    // Update position
                    if (body.physicsRef) {
                        body.physicsRef.position.x += body.velocity.x * dt;
                        body.physicsRef.position.y += body.velocity.y * dt;
                        body.physicsRef.position.z += body.velocity.z * dt;
                        
                        // Simple ground collision
                        const groundY = GAME_CONFIG.BOARD.TILE_HEIGHT + (body.size || 0.3);
                        if (body.physicsRef.position.y < groundY) {
                            body.physicsRef.position.y = groundY;
                            body.velocity.y *= -body.restitution || -0.3;
                            
                            // Friction
                            body.velocity.x *= 0.9;
                            body.velocity.z *= 0.9;
                        }
                    }
                }
            });
        }
    }

    applyForce(body, force) {
        if (body.type !== 'dynamic') return;
        
        body.velocity.x += force.x / (body.mass || 1);
        body.velocity.y += force.y / (body.mass || 1);
        body.velocity.z += force.z / (body.mass || 1);
    }

    applyTorque(body, torque) {
        if (body.type !== 'dynamic') return;
        
        body.angularVelocity.x += torque.x;
        body.angularVelocity.y += torque.y;
        body.angularVelocity.z += torque.z;
    }

    setVelocity(body, velocity) {
        body.velocity = { ...velocity };
    }

    setAngularVelocity(body, angularVelocity) {
        body.angularVelocity = { ...angularVelocity };
    }
}
