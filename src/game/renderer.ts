import { GameEngine, CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y } from './physics';
import { CHARACTERS, PlayerEntity } from '../types/game';

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public render(engine: GameEngine) {
    const ctx = this.ctx;

    ctx.save();

    // Screen Shake effect
    if (engine.shakeAmount > 0) {
      const sx = (Math.random() - 0.5) * engine.shakeAmount * 1.5;
      const sy = (Math.random() - 0.5) * engine.shakeAmount * 1.5;
      ctx.translate(sx, sy);
    }

    // 1. Draw Background & Court
    this.drawBackground(engine);

    // 2. Draw Sport Goals / Hoops / Nets
    this.drawSportEnvironment(engine);

    // 3. Draw Hazards & Crates
    this.drawHazardsAndCrates(engine);

    // 4. Draw Players (with shadows)
    engine.players.forEach(player => {
      this.drawPlayerShadow(player);
      this.drawPlayer(player, engine);
    });

    // 5. Draw Ball (with shadow and trail)
    this.drawBall(engine);

    // 6. Draw Particles & FX
    this.drawParticles(engine);

    // 7. Draw Floating Comic Text
    this.drawFloatingTexts(engine);

    ctx.restore();
  }

  private drawBackground(engine: GameEngine) {
    const ctx = this.ctx;

    // Cartoon Sky & Sunburst / Desert Backdrop
    if (engine.sport === 'BASKETBALL') {
      // Warm vibrant arena / canyon sunset
      const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      grad.addColorStop(0, '#2563EB');
      grad.addColorStop(0.5, '#60A5FA');
      grad.addColorStop(1, '#FED7AA');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Distant cartoon desert plateaus (cartoon canyon)
      ctx.fillStyle = '#C2410C';
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(80, 310);
      ctx.lineTo(160, 310);
      ctx.lineTo(240, GROUND_Y);
      ctx.lineTo(380, 270);
      ctx.lineTo(460, 270);
      ctx.lineTo(580, GROUND_Y);
      ctx.lineTo(720, 290);
      ctx.lineTo(840, 290);
      ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
      ctx.fill();

      // Middle ridge
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(120, 360);
      ctx.lineTo(300, GROUND_Y);
      ctx.lineTo(500, 340);
      ctx.lineTo(650, GROUND_Y);
      ctx.lineTo(800, 350);
      ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
      ctx.fill();

      // Court Floor: Polished Glossy Hardwood
      const courtGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_HEIGHT);
      courtGrad.addColorStop(0, '#F59E0B');
      courtGrad.addColorStop(0.2, '#D97706');
      courtGrad.addColorStop(1, '#92400E');
      ctx.fillStyle = courtGrad;
      ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

      // Floor plank lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.lineWidth = 1;
      for (let y = GROUND_Y + 12; y < CANVAS_HEIGHT; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
      }

      // Basketball Court Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 4;
      ctx.strokeRect(30, GROUND_Y - 4, CANVAS_WIDTH - 60, 4);

      // Center Court Circle & ZAPCO Logo
      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH / 2, GROUND_Y, 90, Math.PI, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH / 2, GROUND_Y, 35, Math.PI, 0);
      ctx.stroke();

      // ZAPCO Center Court Mark
      ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH / 2, GROUND_Y - 30, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE600';
      ctx.font = 'bold 13px Bungee, Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ZAPCO', CANVAS_WIDTH / 2, GROUND_Y - 26);

      // 3-Point Arcs
      ctx.beginPath();
      ctx.arc(45, GROUND_Y, 210, Math.PI * 1.5, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH - 45, GROUND_Y, 210, Math.PI, Math.PI * 1.5);
      ctx.stroke();

    } else if (engine.sport === 'SOCCER') {
      // Lush Stadium Sky & Grass Field
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, '#0284C7');
      skyGrad.addColorStop(0.7, '#38BDF8');
      skyGrad.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Distant stadium crowd stands
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 310, CANVAS_WIDTH, GROUND_Y - 310);
      // Crowd lights & banners
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(CANVAS_WIDTH / 2 - 120, 320, 240, 28);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 14px Bungee, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ ZAPCO CUP ★', CANVAS_WIDTH / 2, 340);

      // Lush Striped Grass
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

      ctx.fillStyle = '#15803D';
      for (let x = 0; x < CANVAS_WIDTH; x += 80) {
        ctx.fillRect(x, GROUND_Y, 40, CANVAS_HEIGHT - GROUND_Y);
      }

      // Field lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, GROUND_Y - 4, CANVAS_WIDTH - 40, 4);

      // Center Circle
      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH / 2, GROUND_Y, 75, Math.PI, 0);
      ctx.stroke();

    } else {
      // Volleyball Beach / Tropical Sun
      const beachSky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      beachSky.addColorStop(0, '#0EA5E9');
      beachSky.addColorStop(0.5, '#38BDF8');
      beachSky.addColorStop(1, '#FEF08A');
      ctx.fillStyle = beachSky;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Cartoon Sun
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH / 2, 90, 48, 0, Math.PI * 2);
      ctx.fill();

      // Golden Beach Sand
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(0, GROUND_Y + 25, CANVAS_WIDTH, CANVAS_HEIGHT - (GROUND_Y + 25));

      // Court boundary
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.strokeRect(40, GROUND_Y - 4, CANVAS_WIDTH - 80, 4);
    }

    // Top Pennant flag header banner
    this.drawBullseyeBanner(ctx);
  }

  private drawBullseyeBanner(ctx: CanvasRenderingContext2D) {
    // Original pennant-flag header banner
    const cx = CANVAS_WIDTH / 2;
    const flagColors = ['#F59E0B', '#22C55E', '#3B82F6', '#EC4899', '#A855F7'];
    ctx.strokeStyle = '#1F2937';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 260, 6);
    ctx.quadraticCurveTo(cx, 26, cx + 260, 6);
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const x = cx - 250 + t * 500;
      const y = 6 + Math.sin(t * Math.PI) * 18 - 2;
      if (Math.abs(x - cx) < 150) continue;
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Bungee, Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 4;
    ctx.fillText('WACKY CRITTER SPORTS ★ 瘋狂動物運動會', cx, 28);
    ctx.shadowBlur = 0;
  }

  private drawSportEnvironment(engine: GameEngine) {
    const ctx = this.ctx;

    if (engine.sport === 'BASKETBALL') {
      // Left Basketball Hoop
      this.drawBasketballHoop(engine.hoopLeft.x, engine.hoopLeft.y, true);
      // Right Basketball Hoop
      this.drawBasketballHoop(engine.hoopRight.x, engine.hoopRight.y, false);
    } else if (engine.sport === 'SOCCER') {
      // Left & Right Soccer Goals
      this.drawSoccerGoal(engine.soccerGoalLeft.x, engine.soccerGoalLeft.y, engine.soccerGoalLeft.width, engine.soccerGoalLeft.height, true);
      this.drawSoccerGoal(engine.soccerGoalRight.x, engine.soccerGoalRight.y, engine.soccerGoalRight.width, engine.soccerGoalRight.height, false);
    } else if (engine.sport === 'VOLLEYBALL') {
      // Center Volleyball Net
      this.drawVolleyballNet(engine.volleyNet.x, engine.volleyNet.y, engine.volleyNet.width, engine.volleyNet.height);
    }
  }

  private drawBasketballHoop(x: number, y: number, isLeft: boolean) {
    const ctx = this.ctx;
    ctx.save();

    const postX = isLeft ? 25 : CANVAS_WIDTH - 25;
    const backboardX = isLeft ? 38 : CANVAS_WIDTH - 38 - 10;

    // Heavy Pole
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(postX - 5, y - 60, 10, GROUND_Y - (y - 60));
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#000';
    ctx.strokeRect(postX - 5, y - 60, 10, GROUND_Y - (y - 60));

    // Support Arm
    ctx.beginPath();
    ctx.moveTo(postX, y - 40);
    ctx.lineTo(isLeft ? x + 10 : x + 28, y);
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Acrylic Backboard
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(backboardX, y - 70, 10, 80);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(backboardX, y - 70, 10, 80);
    // Inner target square
    ctx.strokeRect(backboardX, y - 40, 10, 30);

    // Orange Rim
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 38, y);
    ctx.stroke();

    // Net
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 2, y);
    ctx.lineTo(x + 10, y + 36);
    ctx.lineTo(x + 28, y + 36);
    ctx.lineTo(x + 36, y);
    ctx.stroke();

    // Net cross strings
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 14);
    ctx.lineTo(x + 28, y + 14);
    ctx.moveTo(x + 14, y + 26);
    ctx.lineTo(x + 24, y + 26);
    ctx.stroke();

    ctx.restore();
  }

  private drawSoccerGoal(x: number, y: number, w: number, h: number, isLeft: boolean) {
    const ctx = this.ctx;
    ctx.save();

    // Net mesh
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.5;
    const step = 14;
    for (let gx = x; gx <= x + w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y; gy <= y + h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }

    // White Metal Goal Frame
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.strokeRect(x, y, w, h);

    // Goal depth 3D angle
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(x, y, w, h);

    ctx.restore();
  }

  private drawVolleyballNet(x: number, y: number, w: number, h: number) {
    const ctx = this.ctx;
    ctx.save();

    // Metal Poles
    ctx.fillStyle = '#4B5563';
    ctx.fillRect(x + w / 2 - 4, y - 20, 8, GROUND_Y - (y - 20));

    // Checkered Net
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, w, 12); // Top band
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x, y + 12, w, h - 24);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    for (let ny = y + 16; ny < y + h - 12; ny += 14) {
      ctx.beginPath();
      ctx.moveTo(x, ny);
      ctx.lineTo(x + w, ny);
      ctx.stroke();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y + h - 12, w, 12); // Bottom band

    ctx.restore();
  }

  private drawHazardsAndCrates(engine: GameEngine) {
    const ctx = this.ctx;

    // ZAPCO Crates
    engine.crates.forEach(c => {
      ctx.save();
      ctx.translate(c.x, c.y);

      // Parachute
      if (c.parachute) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, -32, 28, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Parachute strings
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-24, -32);
        ctx.lineTo(-10, -14);
        ctx.moveTo(24, -32);
        ctx.lineTo(10, -14);
        ctx.stroke();
      }

      // Wooden Box
      ctx.fillStyle = '#D97706';
      ctx.fillRect(-18, -18, 36, 36);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-18, -18, 36, 36);

      // Wood slats
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-18, -6); ctx.lineTo(18, -6);
      ctx.moveTo(-18, 6); ctx.lineTo(18, 6);
      ctx.stroke();

      // ZAPCO Stencil
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 10px Bungee, Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ZAPCO', 0, 4);

      ctx.restore();
    });

    // Hazards
    engine.hazards.forEach(h => {
      ctx.save();
      ctx.translate(h.x, h.y);

      if (h.type === 'ANVIL') {
        // 1000t Iron Anvil
        ctx.fillStyle = '#1F2937';
        ctx.beginPath();
        ctx.moveTo(-22, -26);
        ctx.lineTo(24, -26);
        ctx.lineTo(28, -14);
        ctx.lineTo(10, -10);
        ctx.lineTo(14, 0);
        ctx.lineTo(-14, 0);
        ctx.lineTo(-10, -10);
        ctx.lineTo(-24, -14);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px Bungee, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1000t', 2, -16);

      } else if (h.type === 'TNT') {
        // Red Dynamite Sticks
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(-14, -14, 28, 28);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(-14, -14, 28, 28);

        // Label
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 11px Bungee, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TNT', 0, 4);

        // Fuse with flickering spark
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(6, -24);
        ctx.stroke();

        ctx.fillStyle = Math.random() < 0.5 ? '#F59E0B' : '#EF4444';
        ctx.beginPath();
        ctx.arc(6, -24, 4 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();

      } else if (h.type === 'BANANA') {
        // Bright Yellow Banana Peel
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 6, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#854D0E';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  private drawPlayerShadow(player: PlayerEntity) {
    const ctx = this.ctx;
    const shadowScale = Math.max(0.3, 1 - (GROUND_Y - player.y) / 250);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(player.x, GROUND_Y + 4, 26 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPlayer(player: PlayerEntity, engine: GameEngine) {
    const ctx = this.ctx;
    const char = CHARACTERS[player.charKey] || CHARACTERS.digger;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Flattened / squashed by anvil
    if (player.squashedTimer > 0) {
      ctx.scale(1.9, 0.18);
    } else if (player.slipTimer > 0) {
      ctx.rotate((player.facing * Math.PI) / 4);
    } else {
      ctx.scale(player.facing, 1);
    }

    // Special Tornado Form for Tusk
    if (player.tornadoTimer > 0) {
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.moveTo(-35, 0);
      ctx.lineTo(35, 0);
      ctx.lineTo(50, -75);
      ctx.lineTo(-50, -75);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Spinning wind swirl lines
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -35, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Body Base Color (burnt black if exploded)
    const bodyColor = player.burntTimer > 0 ? '#18181B' : char.color;
    const accentColor = player.burntTimer > 0 ? '#52525B' : char.accent;

    // Cartoon Torso
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-22, -68, 44, 68, 12);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Belly Accent
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(2, -32, 12, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Character Specific Head & Ears / Snout / Beak
    this.drawCharacterFeatures(ctx, player.charKey, player, bodyColor);

    // Eyes (following the ball!)
    const dx = engine.ball.x - player.x;
    const dy = engine.ball.y - (player.y - 50);
    const angle = Math.atan2(dy, dx * player.facing);
    const eyePupilOffset = 2.5;

    // Eyeballs
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(8, -52, 7, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(-4, -52, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pupils
    if (player.squashedTimer > 0 || player.slipTimer > 0) {
      // Dizzy spiral eyes
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('X', 5, -48);
      ctx.fillText('X', -7, -48);
    } else {
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(8 + Math.cos(angle) * eyePupilOffset, -52 + Math.sin(angle) * eyePupilOffset, 3.5, 0, Math.PI * 2);
      ctx.arc(-4 + Math.cos(angle) * eyePupilOffset, -52 + Math.sin(angle) * eyePupilOffset, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spring boots under feet
    if (player.springTimer > 0) {
      ctx.strokeStyle = '#9CA3AF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, 0); ctx.lineTo(-4, 8); ctx.lineTo(4, 4); ctx.lineTo(10, 12);
      ctx.stroke();
    }

    // Jetpack on back (Bolt)
    if (player.rocketTimer > 0) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-35, -50, 14, 30);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.strokeRect(-35, -50, 14, 30);
    }

    ctx.restore();

    // Spinning Yellow Dizzy Stars above head when squashed
    if (player.squashedTimer > 0) {
      ctx.save();
      ctx.font = '18px Arial';
      ctx.fillText('💫 ⭐ 💫', player.x - 28, player.y - 25);
      ctx.restore();
    }
  }

  private drawCharacterFeatures(ctx: CanvasRenderingContext2D, charKey: string, player: PlayerEntity, bodyColor: string) {
    ctx.lineJoin = 'round';
    if (charKey === 'digger') {
      // Digger the Mole: tiny round ears, big pink star nose, miner helmet with headlamp
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(-16, -62, 6, 0, Math.PI * 2);
      ctx.arc(18, -62, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(2, -66, 19, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(14, -76, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.ellipse(22, -40, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (charKey === 'honk') {
      // Honk the Goose: pointed orange beak, blue scarf, feather tuft
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(14, -48);
      ctx.lineTo(38, -42);
      ctx.lineTo(14, -36);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(-22, -32, 44, 7);
      ctx.fillRect(-26, -32, 8, 18);
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-4, -68);
      ctx.quadraticCurveTo(-2, -84, 6, -80);
      ctx.quadraticCurveTo(2, -74, 4, -68);
      ctx.fill();
      ctx.stroke();
    } else if (charKey === 'bolt') {
      // Bolt the Beaver: round ears, flat paddle tail, inventor goggles
      ctx.fillStyle = '#5B3A1A';
      ctx.beginPath();
      ctx.ellipse(-30, -14, 9, 18, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(-14, -66, 6, 0, Math.PI * 2);
      ctx.arc(16, -66, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#374151';
      ctx.fillRect(-22, -70, 44, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(-4, -70, 6, 0, Math.PI * 2);
      ctx.arc(10, -70, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.ellipse(20, -40, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (charKey === 'tusk') {
      // Tusk the Boar: flat pink snout, curved tusks, bristle mohawk, pointed ears
      ctx.fillStyle = '#292524';
      for (let i = -12; i <= 12; i += 6) {
        ctx.beginPath();
        ctx.moveTo(i - 3, -66);
        ctx.lineTo(i, -80);
        ctx.lineTo(i + 3, -66);
        ctx.fill();
      }
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-20, -60); ctx.lineTo(-24, -76); ctx.lineTo(-10, -66); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FCA5A5';
      ctx.beginPath();
      ctx.ellipse(24, -40, 8, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7F1D1D';
      ctx.beginPath();
      ctx.arc(22, -42, 1.8, 0, Math.PI * 2);
      ctx.arc(26, -38, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(14, -30, 6, Math.PI * 0.9, Math.PI * 1.6);
      ctx.stroke();
    } else if (charKey === 'kiki') {
      // Kiki the Kangaroo: tall pointed ears, teal headband, thick tail
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -64); ctx.lineTo(-10, -92); ctx.lineTo(-2, -66); ctx.closePath();
      ctx.moveTo(6, -66); ctx.lineTo(14, -92); ctx.lineTo(16, -64); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.quadraticCurveTo(-44, -4, -48, 4);
      ctx.lineTo(-38, 6);
      ctx.quadraticCurveTo(-30, -2, -16, -2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#14B8A6';
      ctx.fillRect(-20, -64, 40, 6);
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.ellipse(20, -42, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (charKey === 'zeep') {
      // Zeep the Moon Bot: square visor head, antenna, bolts
      ctx.fillStyle = '#94A3B8';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-20, -74, 44, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, -74);
      ctx.lineTo(2, -90);
      ctx.stroke();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(2, -92, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(-14, -44, 30, 5);
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.arc(-24, -52, 4, 0, Math.PI * 2);
      ctx.arc(26, -52, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  private drawBall(engine: GameEngine) {
    const ctx = this.ctx;
    const ball = engine.ball;

    // Ball Shadow on floor
    const ballHeight = GROUND_Y - (ball.y + ball.radius);
    const shadowScale = Math.max(0.2, 1 - ballHeight / 300);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(ball.x, GROUND_Y + 2, ball.radius * shadowScale, (ball.radius * 0.4) * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ball Motion Trail
    ball.trail.forEach((t, i) => {
      ctx.fillStyle = engine.sport === 'BASKETBALL'
        ? `rgba(249, 115, 22, ${i / 15})`
        : `rgba(255, 255, 255, ${i / 15})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, ball.radius * (i / 10), 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.rotation);

    if (engine.sport === 'BASKETBALL') {
      // Classic Orange Basketball
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1F2937';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Seam Lines
      ctx.beginPath();
      ctx.moveTo(-ball.radius, 0);
      ctx.lineTo(ball.radius, 0);
      ctx.moveTo(0, -ball.radius);
      ctx.lineTo(0, ball.radius);
      ctx.stroke();

      // Curved seam
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius * 0.7, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

    } else if (engine.sport === 'SOCCER') {
      // Classic Soccer Ball
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Black Pentagons
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();

      for (let a = 0; a < Math.PI * 2; a += (Math.PI * 2) / 5) {
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (ball.radius * 0.75), Math.sin(a) * (ball.radius * 0.75), 4, 0, Math.PI * 2);
        ctx.fill();
      }

    } else {
      // Volleyball
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Colored panels (Blue and Yellow)
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, -0.5, 0.5);
      ctx.lineTo(0, 0);
      ctx.fill();

      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 1.5, 2.5);
      ctx.lineTo(0, 0);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawParticles(engine: GameEngine) {
    const ctx = this.ctx;

    engine.particles.forEach(p => {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          ctx.lineTo(Math.cos((18 + i * 72) * 0.01745) * p.size, -Math.sin((18 + i * 72) * 0.01745) * p.size);
          ctx.lineTo(Math.cos((54 + i * 72) * 0.01745) * (p.size / 2), -Math.sin((54 + i * 72) * 0.01745) * (p.size / 2));
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  private drawFloatingTexts(engine: GameEngine) {
    const ctx = this.ctx;

    engine.floatingTexts.forEach(ft => {
      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale, ft.scale);

      ctx.font = 'bold 20px Bungee, Impact, sans-serif';
      ctx.textAlign = 'center';

      // Thick black cartoon stroke
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 5;
      ctx.strokeText(ft.text, 0, 0);

      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);

      ctx.restore();
    });
  }
}
