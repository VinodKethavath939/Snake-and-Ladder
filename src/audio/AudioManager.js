// Audio Manager - Immersive sound design
export class AudioManager {
    constructor() {
        this.sounds = {};
        this.isInitialized = false;
        this.isMuted = false;
        this.masterVolume = 0.7;
        
        // Audio context for web audio API
        this.audioContext = null;
    }

    async init() {
        try {
            // Create audio context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Generate procedural sounds (no external files needed)
            this.generateProceduralSounds();
            
            this.isInitialized = true;
            return true;
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            return false;
        }
    }

    generateProceduralSounds() {
        // All sounds are procedurally generated for immediate use
        this.sounds = {
            diceRoll: () => this.playProceduralSound('dice'),
            diceBounce: () => this.playProceduralSound('bounce'),
            diceSettle: () => this.playProceduralSound('settle'),
            tokenStep: () => this.playProceduralSound('step'),
            snakeHiss: () => this.playProceduralSound('hiss'),
            ladderCreak: () => this.playProceduralSound('creak'),
            victory: () => this.playProceduralSound('victory'),
            ambient: () => this.playProceduralSound('ambient'),
        };
    }

    playProceduralSound(type) {
        if (!this.audioContext || this.isMuted) return;
        
        // Resume context if suspended (browser autoplay policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        switch (type) {
            case 'dice':
                this.playDiceRollSound();
                break;
            case 'bounce':
                this.playBounceSound();
                break;
            case 'settle':
                this.playSettleSound();
                break;
            case 'step':
                this.playStepSound();
                break;
            case 'hiss':
                this.playHissSound();
                break;
            case 'creak':
                this.playCreakSound();
                break;
            case 'victory':
                this.playVictorySound();
                break;
            case 'ambient':
                this.playAmbientSound();
                break;
        }
    }

    playDiceRollSound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Multiple noise bursts for rolling effect
        for (let i = 0; i < 8; i++) {
            const noise = this.createNoise(0.05);
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            
            filter.type = 'bandpass';
            filter.frequency.value = 800 + Math.random() * 400;
            filter.Q.value = 1;
            
            gain.gain.setValueAtTime(0.15 * this.masterVolume, now + i * 0.08);
            gain.gain.exponentialDecayTo(0.001, 0.08, now + i * 0.08);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            noise.start(now + i * 0.08);
            noise.stop(now + i * 0.08 + 0.1);
        }
    }

    playBounceSound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200 + Math.random() * 100, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
        
        gain.gain.setValueAtTime(0.2 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playSettleSound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Soft thud
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        
        gain.gain.setValueAtTime(0.3 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.15);
    }

    playStepSound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Soft wooden tap
        const noise = this.createNoise(0.03);
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        
        gain.gain.setValueAtTime(0.1 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        noise.start(now);
        noise.stop(now + 0.05);
    }

    playHissSound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Snake hiss - filtered noise
        const noise = this.createNoise(0.8);
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const filter2 = ctx.createBiquadFilter();
        
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(4000, now);
        filter.frequency.exponentialRampToValueAtTime(2000, now + 0.8);
        filter.Q.value = 5;
        
        filter2.type = 'highpass';
        filter2.frequency.value = 2000;
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.15 * this.masterVolume, now + 0.1);
        gain.gain.setValueAtTime(0.15 * this.masterVolume, now + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        
        noise.connect(filter);
        filter.connect(filter2);
        filter2.connect(gain);
        gain.connect(ctx.destination);
        
        noise.start(now);
        noise.stop(now + 0.8);
    }

    playCreakSound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Wood creak - modulated sine with noise
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.linearRampToValueAtTime(120, now + 0.2);
        osc.frequency.linearRampToValueAtTime(60, now + 0.4);
        
        lfo.frequency.value = 15;
        lfoGain.gain.value = 20;
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        gain.gain.setValueAtTime(0.1 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        lfo.start(now);
        osc.start(now);
        osc.stop(now + 0.4);
        lfo.stop(now + 0.4);
    }

    playVictorySound() {
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // Rising chord
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            const startTime = now + i * 0.15;
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.15 * this.masterVolume, startTime + 0.1);
            gain.gain.setValueAtTime(0.15 * this.masterVolume, startTime + 1.5);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 3);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(startTime);
            osc.stop(startTime + 3);
        });
    }

    playAmbientSound() {
        // Ambient would be a looping background - simplified for demo
        if (this.ambientPlaying) return;
        this.ambientPlaying = true;
    }

    createNoise(duration) {
        const ctx = this.audioContext;
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        return noise;
    }

    // Public API methods
    playDiceRoll() {
        this.sounds.diceRoll?.();
    }

    playDiceBounce() {
        this.sounds.diceBounce?.();
    }

    playDiceSettle() {
        this.sounds.diceSettle?.();
    }

    playTokenStep() {
        this.sounds.tokenStep?.();
    }

    playSnakeHiss() {
        this.sounds.snakeHiss?.();
    }

    playLadderCreak() {
        this.sounds.ladderCreak?.();
    }

    playVictory() {
        this.sounds.victory?.();
    }

    playAmbient() {
        this.sounds.ambient?.();
    }

    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }

    mute() {
        this.isMuted = true;
    }

    unmute() {
        this.isMuted = false;
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    pauseAll() {
        if (this.audioContext) {
            this.audioContext.suspend();
        }
    }

    resumeAll() {
        if (this.audioContext) {
            this.audioContext.resume();
        }
    }
}

// Helper for exponential decay
AudioParam.prototype.exponentialDecayTo = function(value, duration, startTime) {
    this.exponentialRampToValueAtTime(Math.max(value, 0.0001), startTime + duration);
};
