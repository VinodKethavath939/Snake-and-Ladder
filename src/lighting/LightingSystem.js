// Lighting System - Emotional and dynamic lighting
import * as THREE from 'three';
import { GAME_CONFIG } from '../config/GameConfig.js';

export class LightingSystem {
    constructor(scene) {
        this.scene = scene;
        this.lights = {};
        this.initialIntensities = {};
        this.targetIntensities = {};
    }

    init() {
        // Ambient light - base illumination
        this.lights.ambient = new THREE.AmbientLight(
            GAME_CONFIG.COLORS.AMBIENT_LIGHT,
            GAME_CONFIG.LIGHTING.AMBIENT_INTENSITY
        );
        this.scene.add(this.lights.ambient);
        
        // Main directional light (sun)
        this.lights.main = new THREE.DirectionalLight(
            0xfff5e6,
            GAME_CONFIG.LIGHTING.MAIN_LIGHT_INTENSITY
        );
        const { x, y, z } = GAME_CONFIG.LIGHTING.MAIN_LIGHT_POSITION;
        this.lights.main.position.set(x, y, z);
        this.lights.main.castShadow = true;
        
        // Shadow configuration
        this.lights.main.shadow.mapSize.width = GAME_CONFIG.PERFORMANCE.SHADOW_MAP_SIZE;
        this.lights.main.shadow.mapSize.height = GAME_CONFIG.PERFORMANCE.SHADOW_MAP_SIZE;
        this.lights.main.shadow.camera.near = 0.5;
        this.lights.main.shadow.camera.far = 50;
        this.lights.main.shadow.camera.left = -15;
        this.lights.main.shadow.camera.right = 15;
        this.lights.main.shadow.camera.top = 15;
        this.lights.main.shadow.camera.bottom = -15;
        this.lights.main.shadow.bias = -0.0001;
        this.lights.main.shadow.normalBias = 0.02;
        
        this.scene.add(this.lights.main);
        
        // Fill light - soften shadows
        this.lights.fill = new THREE.DirectionalLight(
            0xe6f0ff,
            GAME_CONFIG.LIGHTING.FILL_LIGHT_INTENSITY
        );
        this.lights.fill.position.set(-8, 8, -8);
        this.scene.add(this.lights.fill);
        
        // Rim light - edge definition
        this.lights.rim = new THREE.DirectionalLight(
            0xffd700,
            GAME_CONFIG.LIGHTING.RIM_LIGHT_INTENSITY
        );
        this.lights.rim.position.set(0, 5, -12);
        this.scene.add(this.lights.rim);
        
        // Accent point lights for board corners
        this.createAccentLights();
        
        // Store initial intensities
        this.storeInitialIntensities();
        
        // Create environment
        this.createEnvironment();
    }

    createAccentLights() {
        const corners = [
            { x: 6, z: 6, color: 0xffd700 },
            { x: -6, z: 6, color: 0xffa500 },
            { x: 6, z: -6, color: 0xffd700 },
            { x: -6, z: -6, color: 0xffa500 },
        ];
        
        this.lights.accents = [];
        
        corners.forEach((corner, i) => {
            const light = new THREE.PointLight(corner.color, 0.3, 10);
            light.position.set(corner.x, 3, corner.z);
            this.scene.add(light);
            this.lights.accents.push(light);
        });
    }

    createEnvironment() {
        // Hemisphere light for sky/ground color blend
        const hemi = new THREE.HemisphereLight(0xffeeb1, 0x080820, 0.4);
        this.scene.add(hemi);
        this.lights.hemisphere = hemi;
        
        // Ground plane for reflections
        const groundGeometry = new THREE.PlaneGeometry(100, 100);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2e,
            roughness: 0.95,
            metalness: 0.1,
        });
        
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.5;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    storeInitialIntensities() {
        this.initialIntensities = {
            ambient: this.lights.ambient.intensity,
            main: this.lights.main.intensity,
            fill: this.lights.fill.intensity,
            rim: this.lights.rim.intensity,
        };
        
        this.targetIntensities = { ...this.initialIntensities };
    }

    update(time) {
        // Subtle light animation
        const pulse = Math.sin(time * 0.5) * 0.05;
        
        // Accent lights subtle pulse
        this.lights.accents?.forEach((light, i) => {
            light.intensity = 0.3 + Math.sin(time + i * Math.PI / 2) * 0.1;
        });
        
        // Main light subtle movement
        this.lights.main.position.x = GAME_CONFIG.LIGHTING.MAIN_LIGHT_POSITION.x + 
                                       Math.sin(time * 0.2) * 0.5;
        
        // Smooth intensity transitions
        this.lerpIntensities();
    }

    lerpIntensities() {
        const speed = 0.02;
        
        this.lights.ambient.intensity += (this.targetIntensities.ambient - this.lights.ambient.intensity) * speed;
        this.lights.main.intensity += (this.targetIntensities.main - this.lights.main.intensity) * speed;
        this.lights.fill.intensity += (this.targetIntensities.fill - this.lights.fill.intensity) * speed;
        this.lights.rim.intensity += (this.targetIntensities.rim - this.lights.rim.intensity) * speed;
    }

    // Emotional lighting states
    warmVictoryLighting() {
        // Golden, warm celebration lighting
        this.targetIntensities.ambient = 0.6;
        this.targetIntensities.main = 1.5;
        this.targetIntensities.rim = 0.8;
        
        // Change colors to warmer tones
        this.lights.ambient.color.setHex(0xffd700);
        this.lights.fill.color.setHex(0xffa500);
        
        // Accent lights celebrate
        this.lights.accents?.forEach(light => {
            light.intensity = 0.6;
        });
    }

    dangerLighting() {
        // Cooler, more dramatic lighting for snake encounters
        this.targetIntensities.ambient = 0.3;
        this.targetIntensities.main = 0.8;
        this.targetIntensities.fill = 0.5;
        
        // Slight color shift
        this.lights.fill.color.setHex(0x6666ff);
    }

    hopeLighting() {
        // Brighter, warmer lighting for ladder encounters
        this.targetIntensities.ambient = 0.5;
        this.targetIntensities.main = 1.3;
        this.targetIntensities.rim = 0.6;
        
        this.lights.fill.color.setHex(0xffeecc);
    }

    resetLighting() {
        // Return to default state
        this.targetIntensities = { ...this.initialIntensities };
        
        this.lights.ambient.color.setHex(GAME_CONFIG.COLORS.AMBIENT_LIGHT);
        this.lights.fill.color.setHex(0xe6f0ff);
        
        this.lights.accents?.forEach(light => {
            light.intensity = 0.3;
        });
    }

    // Time of day simulation (optional feature)
    setTimeOfDay(hour) {
        // 0-24 hour format
        const normalizedHour = hour / 24;
        
        // Sun position based on time
        const sunAngle = (normalizedHour - 0.25) * Math.PI * 2;
        this.lights.main.position.x = Math.cos(sunAngle) * 15;
        this.lights.main.position.y = Math.sin(sunAngle) * 10 + 10;
        
        // Color temperature based on time
        if (hour < 6 || hour > 20) {
            // Night - blue tones
            this.lights.ambient.color.setHex(0x4466aa);
            this.lights.main.intensity = 0.3;
        } else if (hour < 8 || hour > 18) {
            // Golden hour
            this.lights.ambient.color.setHex(0xffa500);
            this.lights.main.color.setHex(0xffcc66);
        } else {
            // Day
            this.lights.ambient.color.setHex(GAME_CONFIG.COLORS.AMBIENT_LIGHT);
            this.lights.main.color.setHex(0xfff5e6);
        }
    }
}
