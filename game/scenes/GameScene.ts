import Phaser from 'phaser';
import { ASSET_KEYS, COLORS, GAME_CONFIG, EVENTS } from '../../constants';
import { Lane, EntityType } from '../../types';
import { gameEvents } from '../../utils/eventBus';
import { getSettings } from '../../utils/storage';

// --- Simple WebAudio Synth ---
class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicInterval: number | null = null;
  private beatStep = 0;
  
  constructor() {
    try {
      // @ts-ignore
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    } catch (e) {
      console.warn("WebAudio not supported");
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  startMusic() {
    if (!this.ctx) return;
    this.resume();
    if (this.musicInterval) return;

    // 130 BPM Cyberpunk beat
    const tempo = 130;
    const stepTime = (60 / tempo) * 1000 / 4; // 16th notes

    this.musicInterval = window.setInterval(() => {
      this.playSequencerStep();
    }, stepTime);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  private playSequencerStep() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const step = this.beatStep % 16;

    // Kick: 4/4
    if (step % 4 === 0) {
      this.playTone(t, 150, 'triangle', 0.1, 0.5); // Hard kick base
      this.playTone(t, 50, 'sine', 0.2, 0.5); // Sub
    }

    // Hi-hat: 16ths
    if (step % 2 === 0) {
      this.playNoise(t, 0.05, 0.1);
    }

    // Snare/Clap: on 5 and 13
    if (step === 4 || step === 12) {
      this.playNoise(t, 0.15, 0.3);
    }

    // Bassline (Rolling)
    const bassNote = (step < 8) ? 55 : 58; // A1 -> A#1
    this.playTone(t, bassNote, 'sawtooth', 0.1, 0.15);

    this.beatStep++;
  }

  playSFX(type: 'jump' | 'collect' | 'crash' | 'boost') {
    if (!this.ctx) return;
    this.resume();
    const t = this.ctx.currentTime;

    switch(type) {
      case 'jump':
        // Swoosh
        this.playNoise(t, 0.2, 0.2);
        break;
      case 'collect':
        // High ping
        this.playTone(t, 1200, 'sine', 0.1, 0.3);
        this.playTone(t + 0.1, 1800, 'sine', 0.2, 0.3);
        break;
      case 'crash':
        // Crash noise
        this.playNoise(t, 0.5, 0.8);
        this.playTone(t, 100, 'sawtooth', 0.4, 0.5); // Impact
        break;
      case 'boost':
        // Rising tone
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.exponentialRampToValueAtTime(800, t + 0.5);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.5);
        osc.start(t);
        osc.stop(t + 0.5);
        break;
    }
  }

  private playTone(time: number, freq: number, type: OscillatorType, dur: number, vol: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + dur);
    osc.start(time);
    osc.stop(time + dur);
  }

  private playNoise(time: number, dur: number, vol: number) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.linearRampToValueAtTime(0, time + dur);
    noise.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(time);
  }
}

export class GameScene extends Phaser.Scene {
  declare add: Phaser.GameObjects.GameObjectFactory;
  declare cameras: Phaser.Cameras.Scene2D.CameraManager;
  declare scale: Phaser.Scale.ScaleManager;
  declare input: Phaser.Input.InputPlugin;
  declare events: Phaser.Events.EventEmitter;
  declare tweens: Phaser.Tweens.TweenManager;
  declare game: Phaser.Game;
  declare time: Phaser.Time.Clock;
  declare scene: Phaser.Scenes.ScenePlugin;

  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private audio!: AudioEngine;
  
  // Game State
  private currentLane: Lane = Lane.CENTER_LEFT;
  private targetX: number = 0;
  private scrollSpeed: number = GAME_CONFIG.BASE_SCROLL_SPEED;
  private score: number = 0;
  private distance: number = 0;
  private multiplier: number = 1;
  private spawnTimer: number = 0;
  private isGameOver: boolean = false;
  private isPaused: boolean = false;
  private hasShield: boolean = false;

  // Groups
  private trafficGroup!: Phaser.GameObjects.Group;
  private pickupGroup!: Phaser.GameObjects.Group;
  private roadMarkings!: Phaser.GameObjects.TileSprite[];
  private bgGrid!: Phaser.GameObjects.TileSprite;

  // Effects
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;
  
  // Settings
  private settings = getSettings();

  constructor() {
    super('GameScene');
    this.audio = new AudioEngine();
  }

  create() {
    this.resetState();
    this.createWorld();
    this.createPlayer();
    this.createInputs();
    this.setupListeners();

    // Start Music
    this.input.once('pointerdown', () => this.audio.startMusic());
    this.input.keyboard?.once('keydown', () => this.audio.startMusic());

    // Post-processing (Brighter Bloom)
    if (!this.settings.lowQuality && this.cameras.main.postFX) {
      // Color, Offset, Blur Strength, Strength, Exposure
      // Increased Strength (1.5) and Exposure (1.1) for brighter visuals
      this.cameras.main.postFX.addBloom(0xffffff, 1, 0.8, 1.5, 1.1);
    }
  }

  private resetState() {
    this.currentLane = 1;
    this.scrollSpeed = GAME_CONFIG.BASE_SCROLL_SPEED;
    this.score = 0;
    this.distance = 0;
    this.multiplier = 1;
    this.isGameOver = false;
    this.isPaused = false;
    this.hasShield = false;
    this.spawnTimer = 0;
    
    gameEvents.emit(EVENTS.SCORE_UPDATE, { score: 0 });
    gameEvents.emit(EVENTS.MULTIPLIER_UPDATE, { multiplier: 1 });
    gameEvents.emit(EVENTS.SHIELD_TOGGLE, false);
    
    // Resume music if restart
    this.audio.startMusic();
  }

  private createWorld() {
    // 1. Background Grid (Brighter depth)
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, COLORS.BACKGROUND).setOrigin(0);
    
    this.bgGrid = this.add.tileSprite(this.scale.width/2, this.scale.height/2, this.scale.width, this.scale.height, 'bg_grid');
    this.bgGrid.setAlpha(0.3); // Increased visibility

    // 2. Road
    const roadWidth = GAME_CONFIG.LANE_COUNT * GAME_CONFIG.LANE_WIDTH;
    const roadX = this.scale.width / 2;
    
    const road = this.add.rectangle(roadX, this.scale.height/2, roadWidth, this.scale.height, COLORS.ASPHALT);
    road.setOrigin(0.5);
    
    // Lane markers
    this.roadMarkings = [];
    for (let i = 1; i < GAME_CONFIG.LANE_COUNT; i++) {
        const x = (roadX - roadWidth/2) + (i * GAME_CONFIG.LANE_WIDTH);
        const strip = this.add.tileSprite(x, this.scale.height/2, 6, this.scale.height, ASSET_KEYS.GRID);
        strip.setAlpha(0.6); // Brighter markers
        this.roadMarkings.push(strip);
    }

    // Glowing Side Rails
    const leftRail = this.add.rectangle(roadX - roadWidth/2 - 6, this.scale.height/2, 12, this.scale.height, COLORS.CYAN);
    const rightRail = this.add.rectangle(roadX + roadWidth/2 + 6, this.scale.height/2, 12, this.scale.height, COLORS.CYAN);
    leftRail.setAlpha(0.8);
    rightRail.setAlpha(0.8);

    // Object Groups
    this.trafficGroup = this.add.group({
      defaultKey: ASSET_KEYS.TRAFFIC_A,
      maxSize: 20,
      runChildUpdate: true
    });

    this.pickupGroup = this.add.group({
      runChildUpdate: true
    });

    // Particle Emitter
    this.particles = this.add.particles(0, 0, ASSET_KEYS.PARTICLE, {
      speed: { min: 50, max: 200 },
      angle: { min: 80, max: 100 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      blendMode: 'ADD',
      lifespan: 500,
      emitting: false,
      tint: COLORS.CYAN
    });
  }

  private createPlayer() {
    const laneX = this.getLaneX(this.currentLane);
    this.player = this.add.sprite(laneX, this.scale.height - 120, ASSET_KEYS.PLAYER);
    this.player.setOrigin(0.5);
    this.targetX = laneX;
  }

  private createInputs() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    
    this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    let startX = 0;
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      startX = pointer.x;
      this.audio.resume(); // Ensure audio context is ready
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const diff = pointer.x - startX;
      if (Math.abs(diff) > 30) {
        if (diff > 0) this.moveLane(1);
        else this.moveLane(-1);
      }
    });

    this.input.keyboard!.on('keydown-LEFT', () => this.moveLane(-1));
    this.input.keyboard!.on('keydown-RIGHT', () => this.moveLane(1));
    this.input.keyboard!.on('keydown-A', () => this.moveLane(-1));
    this.input.keyboard!.on('keydown-D', () => this.moveLane(1));
    this.input.keyboard!.on('keydown-ESC', () => this.togglePause());
  }

  private setupListeners() {
    gameEvents.on(EVENTS.PAUSE_TOGGLE, () => this.togglePause());
    gameEvents.on(EVENTS.RESTART, () => {
      this.scene.restart();
    });
    gameEvents.on(EVENTS.EXIT_TO_MENU, () => {
      this.audio.stopMusic();
      this.scene.stop();
      this.scene.start('MenuScene');
    });
    
    this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
       this.audio.stopMusic();
    });
  }

  update(time: number, delta: number) {
    if (this.isGameOver || this.isPaused) return;

    const dt = delta / 1000;

    this.updatePlayerMovement(dt);
    this.updateWorldScroll(dt);
    this.updateSpawning(delta);
    this.checkCollisions();

    // Ramp speed
    this.distance += (this.scrollSpeed * dt) / 100;
    this.scrollSpeed = Math.min(GAME_CONFIG.MAX_SCROLL_SPEED, this.scrollSpeed + (15 * dt));
    
    if (Math.floor(time) % 10 === 0) {
      gameEvents.emit(EVENTS.SCORE_UPDATE, { score: Math.floor(this.score + this.distance) });
    }
  }

  private moveLane(direction: number) {
    if (this.isGameOver || this.isPaused) return;

    const nextLane = this.currentLane + direction;
    if (nextLane >= 0 && nextLane < GAME_CONFIG.LANE_COUNT) {
      this.currentLane = nextLane;
      this.targetX = this.getLaneX(this.currentLane);
      
      this.audio.playSFX('jump');

      this.tweens.add({
        targets: this.player,
        angle: direction * 15,
        duration: 150,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });
    }
  }

  private updatePlayerMovement(dt: number) {
    const t = 1 - Math.pow(0.01, dt * 10);
    this.player.x = Phaser.Math.Linear(this.player.x, this.targetX, t);
    
    const roadWidth = GAME_CONFIG.LANE_COUNT * GAME_CONFIG.LANE_WIDTH;
    const roadX = this.scale.width / 2;
    const minX = roadX - roadWidth/2;
    const maxX = roadX + roadWidth/2;
    this.player.x = Phaser.Math.Clamp(this.player.x, minX, maxX);

    this.particles.emitParticleAt(this.player.x, this.player.y + 35);
  }

  private updateWorldScroll(dt: number) {
    this.roadMarkings.forEach(strip => {
      strip.tilePositionY -= this.scrollSpeed * dt;
    });
    
    this.bgGrid.tilePositionY -= (this.scrollSpeed * 0.2) * dt;
    this.bgGrid.tilePositionX = Math.sin(this.time.now / 2000) * 50;
  }

  private updateSpawning(delta: number) {
    this.spawnTimer -= delta;
    if (this.spawnTimer <= 0) {
      this.spawnEntity();
      const speedFactor = this.scrollSpeed / GAME_CONFIG.BASE_SCROLL_SPEED;
      this.spawnTimer = Math.max(GAME_CONFIG.MIN_SPAWN_INTERVAL, GAME_CONFIG.SPAWN_INTERVAL_MS / speedFactor);
    }
  }

  private spawnEntity() {
    const lane = Phaser.Math.Between(0, GAME_CONFIG.LANE_COUNT - 1);
    const x = this.getLaneX(lane);
    const y = -100; 

    // 80% Traffic, 20% Pickup
    if (Math.random() > 0.15) {
      const texture = Math.random() > 0.5 ? ASSET_KEYS.TRAFFIC_A : ASSET_KEYS.TRAFFIC_B;
      const enemy = this.trafficGroup.get(x, y, texture);
      if (enemy) {
        enemy.setActive(true).setVisible(true);
        enemy.setData('type', EntityType.TRAFFIC);
        enemy.setData('speedOffset', Phaser.Math.Between(-100, 50)); 
      }
    } else {
      const isShield = Math.random() > 0.8;
      const texture = isShield ? ASSET_KEYS.SHIELD : ASSET_KEYS.FUEL; // Use FUEL
      const pickup = this.pickupGroup.get(x, y, texture);
      if (pickup) {
        pickup.setActive(true).setVisible(true);
        pickup.setData('type', isShield ? EntityType.SHIELD : EntityType.FUEL);
      }
    }
  }

  private checkCollisions() {
    const playerBounds = this.player.getBounds();
    const padding = 12;
    playerBounds.setPosition(playerBounds.x + padding, playerBounds.y + padding);
    playerBounds.setSize(playerBounds.width - padding*2, playerBounds.height - padding*2);

    this.trafficGroup.getChildren().forEach((go) => {
      const enemy = go as Phaser.GameObjects.Sprite;
      if (!enemy.active) return;

      const enemySpeed = this.scrollSpeed * 0.7 + (enemy.getData('speedOffset') || 0);
      enemy.y += (enemySpeed * this.game.loop.delta) / 1000;

      if (enemy.y > this.scale.height + 100) {
        enemy.setActive(false).setVisible(false);
        this.score += 100 * this.multiplier;
      }

      if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, enemy.getBounds())) {
         this.handleCollision(enemy);
      }
    });

    this.pickupGroup.getChildren().forEach((go) => {
        const pickup = go as Phaser.GameObjects.Sprite;
        if (!pickup.active) return;

        pickup.y += (this.scrollSpeed * this.game.loop.delta) / 1000;
        
        if (pickup.y > this.scale.height + 100) {
            pickup.setActive(false).setVisible(false);
        }

        if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, pickup.getBounds())) {
            this.collectPickup(pickup);
        }
    });
  }

  private handleCollision(enemy: Phaser.GameObjects.Sprite) {
    if (this.hasShield) {
        this.hasShield = false;
        gameEvents.emit(EVENTS.SHIELD_TOGGLE, false);
        
        enemy.setActive(false).setVisible(false);
        this.cameras.main.shake(100, 0.01);
        this.audio.playSFX('crash');
        
        const p = this.add.particles(0, 0, ASSET_KEYS.PARTICLE, {
            x: enemy.x, y: enemy.y,
            speed: { min: 50, max: 200 },
            scale: { start: 1, end: 0 },
            lifespan: 300,
            quantity: 20,
            blendMode: 'ADD'
        });
        p.explode();

        this.time.timeScale = 0.5;
        this.time.delayedCall(200, () => { this.time.timeScale = 1; });
    } else {
        this.gameOver();
    }
  }

  private collectPickup(pickup: Phaser.GameObjects.Sprite) {
      const type = pickup.getData('type');
      pickup.setActive(false).setVisible(false);

      if (type === EntityType.FUEL) {
          this.score += 500 * this.multiplier;
          this.audio.playSFX('collect');
          
          // Fuel collect visual
          const p = this.add.particles(0, 0, ASSET_KEYS.PARTICLE, {
              x: pickup.x, y: pickup.y,
              speed: 100,
              scale: { start: 1.5, end: 0 },
              lifespan: 400,
              quantity: 10,
              blendMode: 'ADD',
              tint: COLORS.FUEL_ORANGE
          });
          p.explode();

      } else if (type === EntityType.SHIELD) {
          this.hasShield = true;
          this.audio.playSFX('boost');
          gameEvents.emit(EVENTS.SHIELD_TOGGLE, true);
      }
      
      gameEvents.emit(EVENTS.SCORE_UPDATE, { score: Math.floor(this.score + this.distance) });
  }

  private gameOver() {
    this.isGameOver = true;
    this.audio.stopMusic();
    this.audio.playSFX('crash');
    this.cameras.main.shake(500, 0.05);
    
    const emitter = this.add.particles(0, 0, ASSET_KEYS.PARTICLE, {
        x: this.player.x,
        y: this.player.y,
        speed: { min: 50, max: 300 },
        angle: { min: 0, max: 360 },
        scale: { start: 2, end: 0 },
        blendMode: 'ADD',
        active: true,
        lifespan: 1000,
        quantity: 60,
        tint: COLORS.CYAN
    });
    emitter.explode();

    this.player.setVisible(false);
    
    const finalScore = Math.floor(this.score + this.distance);
    gameEvents.emit(EVENTS.GAME_OVER, { score: finalScore });
  }

  private togglePause() {
    if (this.isGameOver) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) this.audio.stopMusic();
    else this.audio.startMusic();
    gameEvents.emit(EVENTS.PAUSE_TOGGLE, this.isPaused);
  }

  private getLaneX(laneIndex: number): number {
    const roadWidth = GAME_CONFIG.LANE_COUNT * GAME_CONFIG.LANE_WIDTH;
    const roadX = this.scale.width / 2;
    const startX = roadX - roadWidth / 2 + (GAME_CONFIG.LANE_WIDTH / 2);
    return startX + (laneIndex * GAME_CONFIG.LANE_WIDTH);
  }
}