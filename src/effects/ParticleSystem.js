// Particle System - Dust, celebration effects
import * as THREE from 'three';
import { GAME_CONFIG } from '../config/GameConfig.js';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.particlePool = [];
        this.maxParticles = GAME_CONFIG.PERFORMANCE.MAX_PARTICLES;
    }

    emitDust(position, count = 15) {
        for (let i = 0; i < count; i++) {
            const particle = this.getParticle();
            
            particle.position.set(
                position.x + (Math.random() - 0.5) * 0.5,
                position.y,
                position.z + (Math.random() - 0.5) * 0.5
            );
            
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                Math.random() * 1.5,
                (Math.random() - 0.5) * 0.5
            );
            
            particle.life = 1;
            particle.decay = 0.02 + Math.random() * 0.02;
            particle.scale = 0.05 + Math.random() * 0.05;
            
            particle.mesh.visible = true;
            particle.mesh.material.color.setHex(0xd4c4b0);
            this.particles.push(particle);
        }
    }

    celebrationBurst(position, count = 50) {
        const colors = [0xffd700, 0xff6b6b, 0x4ecdc4, 0xffe66d, 0xff8b94];
        
        for (let i = 0; i < count; i++) {
            const particle = this.getParticle();
            
            // Spherical burst
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 2 + Math.random() * 3;
            
            particle.position.copy(position);
            
            particle.velocity = new THREE.Vector3(
                Math.sin(phi) * Math.cos(theta) * speed,
                Math.cos(phi) * speed + 2,
                Math.sin(phi) * Math.sin(theta) * speed
            );
            
            particle.life = 1;
            particle.decay = 0.008 + Math.random() * 0.008;
            particle.scale = 0.08 + Math.random() * 0.1;
            particle.gravity = -3;
            
            particle.mesh.visible = true;
            particle.mesh.material.color.setHex(colors[Math.floor(Math.random() * colors.length)]);
            this.particles.push(particle);
        }
    }

    getParticle() {
        // Reuse from pool if available
        let particle = this.particlePool.pop();
        
        if (!particle) {
            // Create new particle
            const geometry = new THREE.SphereGeometry(0.05, 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 1,
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.visible = false;
            this.scene.add(mesh);
            
            particle = {
                mesh,
                position: new THREE.Vector3(),
                velocity: new THREE.Vector3(),
                life: 0,
                decay: 0,
                scale: 1,
                gravity: 0,
            };
        }
        
        return particle;
    }

    update(delta) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // Update position
            particle.position.add(particle.velocity.clone().multiplyScalar(delta));
            
            // Apply gravity
            if (particle.gravity) {
                particle.velocity.y += particle.gravity * delta;
            }
            
            // Update mesh
            particle.mesh.position.copy(particle.position);
            particle.mesh.scale.setScalar(particle.scale * particle.life);
            particle.mesh.material.opacity = particle.life;
            
            // Decay
            particle.life -= particle.decay;
            
            // Remove dead particles
            if (particle.life <= 0) {
                particle.mesh.visible = false;
                this.particlePool.push(particle);
                this.particles.splice(i, 1);
            }
        }
    }

    clear() {
        this.particles.forEach(particle => {
            particle.mesh.visible = false;
            this.particlePool.push(particle);
        });
        this.particles = [];
    }
}
