import Phaser from 'phaser';
import { ASSET_KEYS, COLORS } from '../../constants';

export class BootScene extends Phaser.Scene {
  declare scene: Phaser.Scenes.ScenePlugin;
  declare make: Phaser.GameObjects.GameObjectCreator;

  constructor() {
    super('BootScene');
  }

  preload() {
    // No external assets to load, we generate them in create()
  }

  create() {
    this.generateTextures();
    this.scene.start('GameScene');
  }

  private generateTextures() {
    // 1. Player Car - Realistic Cyber Supercar
    const playerGfx = this.make.graphics({ x: 0, y: 0 }, false);
    
    // Dimensions
    const w = 44;
    const h = 80;

    // Body Base (Dark metallic)
    playerGfx.fillStyle(0x0a1020, 1);
    playerGfx.beginPath();
    playerGfx.moveTo(w*0.2, 0);       // Nose
    playerGfx.lineTo(w*0.8, 0);
    playerGfx.lineTo(w, h*0.25);      // Front wheel flare
    playerGfx.lineTo(w, h*0.65);      // Side skirt
    playerGfx.lineTo(w*0.9, h);       // Rear
    playerGfx.lineTo(w*0.1, h);
    playerGfx.lineTo(0, h*0.65);
    playerGfx.lineTo(0, h*0.25);
    playerGfx.closePath();
    playerGfx.fillPath();

    // Cabin / Windshield (Cyan Tint)
    playerGfx.fillStyle(COLORS.CYAN, 0.3);
    playerGfx.beginPath();
    playerGfx.moveTo(w*0.2, h*0.25);
    playerGfx.lineTo(w*0.8, h*0.25);
    playerGfx.lineTo(w*0.7, h*0.5);
    playerGfx.lineTo(w*0.3, h*0.5);
    playerGfx.closePath();
    playerGfx.fillPath();
    playerGfx.lineStyle(1, COLORS.CYAN, 0.8);
    playerGfx.strokePath();

    // Rear Engine Vents
    playerGfx.fillStyle(0x000000, 0.5);
    playerGfx.fillRect(w*0.3, h*0.55, w*0.4, h*0.25);
    
    // Neon Trim Lines (The "Tron" look)
    playerGfx.lineStyle(2, COLORS.CYAN, 1);
    // Hood lines
    playerGfx.beginPath();
    playerGfx.moveTo(w*0.2, 0);
    playerGfx.lineTo(w*0.3, h*0.2);
    playerGfx.moveTo(w*0.8, 0);
    playerGfx.lineTo(w*0.7, h*0.2);
    playerGfx.strokePath();

    // Spoiler
    playerGfx.lineStyle(3, COLORS.CYAN, 1);
    playerGfx.beginPath();
    playerGfx.moveTo(w*0.1, h*0.95);
    playerGfx.lineTo(w*0.9, h*0.95);
    playerGfx.strokePath();

    // Brake Lights (Emissive)
    playerGfx.fillStyle(COLORS.MAGENTA, 1);
    playerGfx.fillRect(w*0.15, h-2, w*0.2, 2);
    playerGfx.fillRect(w*0.65, h-2, w*0.2, 2);

    playerGfx.generateTexture(ASSET_KEYS.PLAYER, w, h);

    // 2. Traffic Car A (Muscle Car - Red/Orange)
    const trafficAGfx = this.make.graphics({ x: 0, y: 0 }, false);
    const tw = 44;
    const th = 84;
    
    // Paint Job
    trafficAGfx.fillStyle(0x880000, 1); // Dark Red Base
    trafficAGfx.fillRect(4, 0, tw-8, th);
    
    // Roof
    trafficAGfx.fillStyle(0x330000, 1);
    trafficAGfx.fillRect(6, 20, tw-12, 35);

    // Windshield
    trafficAGfx.fillStyle(COLORS.DANGER, 0.4);
    trafficAGfx.fillRect(8, 22, tw-16, 10);
    
    // Hood Stripes
    trafficAGfx.fillStyle(0x000000, 0.8);
    trafficAGfx.fillRect(16, 0, 12, 22);

    // Neon Glow Outline
    trafficAGfx.lineStyle(2, COLORS.DANGER, 1);
    trafficAGfx.strokeRect(4, 0, tw-8, th);

    // Headlights (Rear view mostly seen)
    trafficAGfx.fillStyle(COLORS.DANGER, 1);
    trafficAGfx.fillRect(4, th-4, 10, 4);
    trafficAGfx.fillRect(tw-14, th-4, 10, 4);

    trafficAGfx.generateTexture(ASSET_KEYS.TRAFFIC_A, tw, th);

    // 3. Traffic Car B (Exotic - Amber/Gold)
    const trafficBGfx = this.make.graphics({ x: 0, y: 0 }, false);
    
    // Shape - more curved
    trafficBGfx.fillStyle(0x443300, 1); // Dark Gold Base
    trafficBGfx.beginPath();
    trafficBGfx.moveTo(tw*0.5, 0);
    trafficBGfx.lineTo(tw, 20);
    trafficBGfx.lineTo(tw, th);
    trafficBGfx.lineTo(0, th);
    trafficBGfx.lineTo(0, 20);
    trafficBGfx.closePath();
    trafficBGfx.fillPath();

    // Neon Trim
    trafficBGfx.lineStyle(2, COLORS.AMBER, 1);
    trafficBGfx.strokePath();
    
    // Center Glow
    trafficBGfx.fillStyle(COLORS.AMBER, 0.3);
    trafficBGfx.fillRect(tw*0.4, 0, tw*0.2, th);

    trafficBGfx.generateTexture(ASSET_KEYS.TRAFFIC_B, tw, th);

    // 4. Fuel Can (Petrol Icon)
    const fuelGfx = this.make.graphics({ x: 0, y: 0 }, false);
    const fw = 32;
    const fh = 40;
    
    // Main Can Body
    fuelGfx.fillStyle(COLORS.FUEL_ORANGE, 1);
    fuelGfx.fillRoundedRect(4, 10, fw-8, fh-10, 4);
    
    // X Emboss
    fuelGfx.lineStyle(2, 0x551100, 0.5);
    fuelGfx.beginPath();
    fuelGfx.moveTo(8, 14);
    fuelGfx.lineTo(fw-8, fh-4);
    fuelGfx.moveTo(fw-8, 14);
    fuelGfx.lineTo(8, fh-4);
    fuelGfx.strokePath();

    // Handle
    fuelGfx.lineStyle(3, COLORS.FUEL_ORANGE, 1);
    fuelGfx.strokeRect(10, 2, 12, 8);
    
    // Spout
    fuelGfx.fillStyle(0x888888, 1);
    fuelGfx.fillRect(2, 6, 6, 6);

    // Glow
    fuelGfx.lineStyle(2, COLORS.WHITE, 0.5);
    fuelGfx.strokeRoundedRect(4, 10, fw-8, fh-10, 4);

    fuelGfx.generateTexture(ASSET_KEYS.FUEL, fw, fh);

    // 5. Shield (Hexagon Hologram)
    const shieldGfx = this.make.graphics({ x: 0, y: 0 }, false);
    shieldGfx.lineStyle(3, COLORS.VIOLET, 1);
    
    const hexRadius = 16;
    const centerX = 20;
    const centerY = 20;
    shieldGfx.beginPath();
    for(let i=0; i<6; i++) {
        const angle = Phaser.Math.DegToRad(60 * i - 90);
        const x = centerX + hexRadius * Math.cos(angle);
        const y = centerY + hexRadius * Math.sin(angle);
        if (i===0) shieldGfx.moveTo(x, y);
        else shieldGfx.lineTo(x, y);
    }
    shieldGfx.closePath();
    shieldGfx.strokePath();
    shieldGfx.fillStyle(COLORS.VIOLET, 0.4);
    shieldGfx.fillPath();
    
    // Inner pulse
    shieldGfx.fillStyle(COLORS.WHITE, 0.8);
    shieldGfx.fillCircle(centerX, centerY, 4);
    
    shieldGfx.generateTexture(ASSET_KEYS.SHIELD, 40, 40);

    // 6. Particle (Bright Spark)
    const pGfx = this.make.graphics({ x: 0, y: 0 }, false);
    pGfx.fillStyle(COLORS.WHITE, 1);
    pGfx.fillCircle(4, 4, 3);
    pGfx.generateTexture(ASSET_KEYS.PARTICLE, 8, 8);

    // 7. Road Grid Marker (Dashed Line)
    const gridGfx = this.make.graphics({ x: 0, y: 0 }, false);
    gridGfx.fillStyle(COLORS.CYAN, 0.8); // Brighter
    gridGfx.fillRect(0, 0, 6, 40);
    gridGfx.generateTexture(ASSET_KEYS.GRID, 6, 40);
    
    // 8. Background Perspective Grid (Bright Neon Grid)
    const bgGridGfx = this.make.graphics({ x: 0, y: 0 }, false);
    bgGridGfx.lineStyle(2, 0x1e293b, 1);
    bgGridGfx.strokeRect(0, 0, 128, 128);
    // Cross
    bgGridGfx.lineStyle(1, 0x223355, 1);
    bgGridGfx.moveTo(64, 0);
    bgGridGfx.lineTo(64, 128);
    bgGridGfx.moveTo(0, 64);
    bgGridGfx.lineTo(128, 64);
    bgGridGfx.strokePath();
    bgGridGfx.generateTexture('bg_grid', 128, 128);
  }
}