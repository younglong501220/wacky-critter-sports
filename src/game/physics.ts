import {
  BallState,
  CHARACTERS,
  CrateEntity,
  Difficulty,
  FloatingText,
  HazardEntity,
  ItemType,
  Particle,
  PlayerEntity,
  SportType
} from '../types/game';
import { sound } from '../audio/soundSystem';

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const GROUND_Y = 460;
export const GRAVITY = 0.55;

export class GameEngine {
  public sport: SportType = 'BASKETBALL';
  public difficulty: Difficulty = 'NORMAL';
  public players: PlayerEntity[] = [];
  public ball: BallState;
  public crates: CrateEntity[] = [];
  public hazards: HazardEntity[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public shakeAmount: number = 0;
  public nextId: number = 1;
  public matchTimeRemaining: number = 60;
  public isPaused: boolean = false;
  public isOver: boolean = false;
  public hoopLeft = { x: 55, y: 260, width: 38, height: 10, backboardX: 35, backboardY: 190, backboardH: 90 };
  public hoopRight = { x: CANVAS_WIDTH - 55 - 38, y: 260, width: 38, height: 10, backboardX: CANVAS_WIDTH - 35, backboardY: 190, backboardH: 90 };
  public soccerGoalLeft = { x: 25, y: GROUND_Y - 140, width: 65, height: 140 };
  public soccerGoalRight = { x: CANVAS_WIDTH - 90, y: GROUND_Y - 140, width: 65, height: 140 };
  public volleyNet = { x: CANVAS_WIDTH / 2 - 8, y: GROUND_Y - 160, width: 16, height: 160 };

  constructor(
    p1Char: string = 'bugs',
    p2Char: string = 'daffy',
    isP2AI: boolean = true,
    sport: SportType = 'BASKETBALL',
    duration: number = 60,
    difficulty: Difficulty = 'NORMAL'
  ) {
    this.sport = sport;
    this.difficulty = difficulty;
    this.matchTimeRemaining = duration;

    this.ball = {
      x: CANVAS_WIDTH / 2,
      y: 220,
      vx: 0,
      vy: -3,
      radius: sport === 'BASKETBALL' ? 19 : sport === 'SOCCER' ? 18 : 16,
      rotation: 0,
      heldByPlayerIndex: null,
      trail: [],
      lastScorer: null
    };

    const p1Data = CHARACTERS[p1Char] || CHARACTERS.bugs;
    const p2Data = CHARACTERS[p2Char] || CHARACTERS.daffy;

    this.players = [
      this.createPlayer(0, p1Data.name, p1Char, false, 200, 1),
      this.createPlayer(1, isP2AI ? `${p2Data.name} (AI)` : p2Data.name, p2Char, isP2AI, CANVAS_WIDTH - 200, -1)
    ];
  }

  private createPlayer(
    index: number,
    name: string,
    charKey: string,
    isAI: boolean,
    x: number,
    facing: number
  ): PlayerEntity {
    return {
      index,
      name,
      charKey,
      isAI,
      x,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing,
      score: 0,
      skillMeter: 30, // Start with some initial charge
      item: null,
      squashedTimer: 0,
      burntTimer: 0,
      tornadoTimer: 0,
      springTimer: 0,
      slipTimer: 0,
      rocketTimer: 0,
      dunkTimer: 0,
      onGround: true,
      keys: {
        left: false,
        right: false,
        up: false,
        down: false,
        attack: false,
        item: false,
        skill: false
      },
      stats: {
        goals: 0,
        steals: 0,
        itemsUsed: 0,
        ultimatesUsed: 0
      }
    };
  }

  public resetBall(scorerIndex?: number) {
    this.ball.x = CANVAS_WIDTH / 2;
    this.ball.y = 180;
    this.ball.vx = scorerIndex === 0 ? 3 : scorerIndex === 1 ? -3 : (Math.random() - 0.5) * 6;
    this.ball.vy = -6;
    this.ball.heldByPlayerIndex = null;
    this.ball.rotation = 0;
  }

  public addFloatingText(x: number, y: number, text: string, color: string = '#FFE600') {
    this.floatingTexts.push({
      id: this.nextId++,
      x,
      y,
      text,
      color,
      life: 55,
      scale: 1.2
    });
  }

  public spawnParticles(x: number, y: number, count: number, color: string, shape: 'circle' | 'star' | 'smoke' = 'circle') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8;
      this.particles.push({
        id: this.nextId++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color,
        size: shape === 'star' ? 6 : 4 + Math.random() * 5,
        life: 30 + Math.floor(Math.random() * 20),
        maxLife: 45,
        shape
      });
    }
  }

  public shake(amount: number = 8) {
    this.shakeAmount = Math.max(this.shakeAmount, amount);
  }

  public update() {
    if (this.isPaused || this.isOver) return;

    if (this.shakeAmount > 0) {
      this.shakeAmount *= 0.88;
      if (this.shakeAmount < 0.2) this.shakeAmount = 0;
    }

    // Spawn ACME crates randomly
    if (this.crates.length < 2 && Math.random() < 0.007) {
      const types: ItemType[] = ['ANVIL', 'TNT', 'SPRING', 'MAGNET', 'BANANA'];
      this.crates.push({
        id: this.nextId++,
        x: 120 + Math.random() * (CANVAS_WIDTH - 240),
        y: -40,
        vy: 1.8,
        parachute: true,
        type: types[Math.floor(Math.random() * types.length)]
      });
      sound.playSlideWhistle(false);
    }

    // Update Crates
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      c.y += c.vy;
      if (c.y >= GROUND_Y - 20) {
        c.y = GROUND_Y - 20;
        c.parachute = false;
      }

      // Check player pickup
      this.players.forEach(p => {
        if (!p.item && Math.hypot(p.x - c.x, p.y - 35 - c.y) < 42) {
          p.item = c.type;
          p.stats.itemsUsed++;
          sound.playBoing();
          this.addFloatingText(p.x, p.y - 65, `ACME: ${this.getItemName(c.type)}!`, '#00F0FF');
          this.spawnParticles(c.x, c.y, 10, '#FFD700', 'star');
          this.crates.splice(i, 1);
        }
      });
    }

    // Update Hazards (falling anvils, TNT countdowns, bananas, laser rays)
    this.updateHazards();

    // Update Players
    this.players.forEach((player, idx) => {
      this.updatePlayer(player, idx);
    });

    // Update Ball Physics
    this.updateBall();

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // light gravity
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update Floating Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 1.1;
      ft.life--;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private getItemName(type: ItemType): string {
    switch (type) {
      case 'ANVIL': return '1000t 鐵砧';
      case 'TNT': return 'TNT 炸彈';
      case 'SPRING': return '超級彈簧';
      case 'MAGNET': return 'ACME 磁鐵';
      case 'BANANA': return '香蕉皮';
    }
  }

  private updatePlayer(player: PlayerEntity, index: number) {
    const opp = this.players[index === 0 ? 1 : 0];
    const char = CHARACTERS[player.charKey] || CHARACTERS.bugs;

    // Squashed status
    if (player.squashedTimer > 0) {
      player.squashedTimer--;
      player.vx *= 0.5;
      return;
    }

    // Slip status (banana)
    if (player.slipTimer > 0) {
      player.slipTimer--;
      player.x += player.facing * 4;
      player.vx *= 0.8;
      if (player.slipTimer % 4 === 0) {
        this.spawnParticles(player.x, player.y - 10, 2, '#FFE100', 'circle');
      }
      return;
    }

    // Taz tornado status
    if (player.tornadoTimer > 0) {
      player.tornadoTimer--;
      player.x += player.facing * 7.5;
      this.spawnParticles(player.x, player.y - 30, 3, '#8B5A2B', 'smoke');

      // Tornado pushes ball & opponent
      if (Math.hypot(player.x - opp.x, player.y - opp.y) < 75) {
        opp.vx = player.facing * 14;
        opp.vy = -9;
        opp.squashedTimer = 25;
        this.shake(5);
        sound.playHit();
        this.addFloatingText(opp.x, opp.y - 50, '🌪️ 旋風捲飛!', '#FF4500');
      }

      if (Math.hypot(player.x - this.ball.x, player.y - 30 - this.ball.y) < 75) {
        this.ball.heldByPlayerIndex = null;
        this.ball.vx = player.facing * 18;
        this.ball.vy = -11;
        sound.playBoing();
      }

      // Keep within bounds
      if (player.x < 50) { player.x = 50; player.facing = 1; }
      if (player.x > CANVAS_WIDTH - 50) { player.x = CANVAS_WIDTH - 50; player.facing = -1; }
      return;
    }

    // Rocket dash (Wile E. Coyote)
    if (player.rocketTimer > 0) {
      player.rocketTimer--;
      player.x += player.facing * 13;
      this.spawnParticles(player.x - player.facing * 20, player.y - 30, 4, '#FF3300', 'smoke');
      if (Math.hypot(player.x - opp.x, player.y - opp.y) < 65) {
        opp.vx = player.facing * 16;
        opp.vy = -10;
        opp.burntTimer = 80;
        this.shake(7);
        sound.playExplosion();
        this.addFloatingText(opp.x, opp.y - 50, '🚀 火箭撞擊!', '#FF0000');
      }
      if (player.x < 50) { player.x = 50; player.rocketTimer = 0; }
      if (player.x > CANVAS_WIDTH - 50) { player.x = CANVAS_WIDTH - 50; player.rocketTimer = 0; }
      return;
    }

    // Lola Acrobatic Dunk
    if (player.dunkTimer > 0) {
      player.dunkTimer--;
      const targetHoop = index === 0 ? this.hoopRight : this.hoopLeft;
      player.x += (targetHoop.x - player.x) * 0.15;
      player.y += (targetHoop.y - 30 - player.y) * 0.15;
      this.ball.x = player.x + player.facing * 20;
      this.ball.y = player.y - 10;
      this.ball.heldByPlayerIndex = index;

      if (player.dunkTimer === 1) {
        // Slam dunk into hoop!
        player.score += 3;
        player.stats.goals++;
        sound.playGoal();
        sound.playAnvil();
        this.shake(12);
        this.addFloatingText(targetHoop.x, targetHoop.y - 40, '⚡ 超級華麗暴扣 (3分)!', '#FF1493');
        this.spawnParticles(targetHoop.x, targetHoop.y, 25, '#FF1493', 'star');
        this.resetBall(index);
      }
      return;
    }

    // AI Control
    if (player.isAI) {
      this.handleAI(player, opp);
    }

    // Recover burnt timer
    if (player.burntTimer > 0) player.burntTimer--;

    // Movement speeds
    const speedMult = (player.springTimer > 0 ? 1.35 : 1) * (player.burntTimer > 0 ? 0.7 : 1);
    const speed = char.speed * speedMult;

    if (player.keys.left) {
      player.vx = -speed;
      player.facing = -1;
    } else if (player.keys.right) {
      player.vx = speed;
      player.facing = 1;
    } else {
      player.vx *= 0.65;
    }

    // Jump
    if (player.keys.up && player.onGround) {
      const jumpPower = char.jump * (player.springTimer > 0 ? 1.45 : 1);
      player.vy = jumpPower;
      player.onGround = false;
      sound.playBoing();
      this.spawnParticles(player.x, player.y, 4, '#FFFFFF', 'smoke');
    }

    // Action Key (Shoot / Steal / Dunk / Pass)
    if (player.keys.attack) {
      player.keys.attack = false;
      this.handlePlayerAttack(player, index, opp);
    }

    // ACME Item Key
    if (player.keys.item && player.item) {
      player.keys.item = false;
      this.useItem(player, index, opp);
    }

    // Ultimate Move Key
    if (player.keys.skill && player.skillMeter >= 100) {
      player.keys.skill = false;
      this.useUltimate(player, index, opp);
    }

    // Physics integration
    player.vy += GRAVITY;
    player.x += player.vx;
    player.y += player.vy;

    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.onGround = true;
    }

    // Volleyball center net boundary for players (cannot cross net in volleyball)
    if (this.sport === 'VOLLEYBALL') {
      if (index === 0 && player.x > this.volleyNet.x - 30) {
        player.x = this.volleyNet.x - 30;
        player.vx = 0;
      } else if (index === 1 && player.x < this.volleyNet.x + this.volleyNet.width + 30) {
        player.x = this.volleyNet.x + this.volleyNet.width + 30;
        player.vx = 0;
      }
    }

    // Screen bounds
    if (player.x < 45) player.x = 45;
    if (player.x > CANVAS_WIDTH - 45) player.x = CANVAS_WIDTH - 45;

    // Passive skill charge
    if (player.skillMeter < 100) {
      player.skillMeter = Math.min(100, player.skillMeter + 0.09);
    }

    // Spring timer countdown
    if (player.springTimer > 0) player.springTimer--;
  }

  private handlePlayerAttack(player: PlayerEntity, index: number, opp: PlayerEntity) {
    // If player has the ball: Shoot / kick towards target goal
    if (this.ball.heldByPlayerIndex === index) {
      const isP1 = index === 0;
      sound.playHit();

      if (this.sport === 'BASKETBALL') {
        const targetX = isP1 ? this.hoopRight.x : this.hoopLeft.x;
        const targetY = isP1 ? this.hoopRight.y : this.hoopLeft.y;
        const dx = targetX - player.x;
        const distance = Math.abs(dx);

        // Arc calculation for hoop shot
        this.ball.vx = (dx / 32) + player.facing * 2;
        this.ball.vy = -12.5 - Math.min(distance * 0.015, 3);
        this.ball.heldByPlayerIndex = null;
        this.addFloatingText(player.x, player.y - 45, distance > 450 ? '🎯 超遠三分投籃!' : '🏀 投籃出手!', '#FFE600');
      } else if (this.sport === 'SOCCER') {
        const targetX = isP1 ? this.soccerGoalRight.x : this.soccerGoalLeft.x;
        const dir = isP1 ? 1 : -1;
        this.ball.vx = dir * (13 + Math.random() * 4);
        this.ball.vy = player.keys.up ? -10 : -4.5;
        this.ball.heldByPlayerIndex = null;
        this.addFloatingText(player.x, player.y - 45, '⚽ 重砲抽射!', '#00FF66');
      } else if (this.sport === 'VOLLEYBALL') {
        const dir = isP1 ? 1 : -1;
        this.ball.vx = dir * 10;
        this.ball.vy = -13;
        this.ball.heldByPlayerIndex = null;
        this.addFloatingText(player.x, player.y - 45, '🏐 暴力扣殺!', '#FF9900');
      }

      this.spawnParticles(this.ball.x, this.ball.y, 8, '#FFA500', 'star');
      return;
    }

    // If player does NOT have the ball: Steal / Catch or Body Check opponent
    const distToBall = Math.hypot(player.x - this.ball.x, player.y - 30 - this.ball.y);

    if (distToBall < 68) {
      // Catch or intercept ball
      this.ball.heldByPlayerIndex = index;
      player.stats.steals++;
      sound.playBoing();
      this.addFloatingText(player.x, player.y - 45, '搶到球了!', '#00F0FF');
      this.spawnParticles(player.x, player.y - 30, 6, '#00F0FF', 'star');
    } else {
      // Body check / steal tackle against rival
      const distToOpp = Math.hypot(player.x - opp.x, player.y - opp.y);
      if (distToOpp < 65) {
        sound.playHit();
        this.shake(4);
        opp.vx = player.facing * 10;
        opp.vy = -7;
        if (this.ball.heldByPlayerIndex === opp.index) {
          this.ball.heldByPlayerIndex = null;
          this.ball.vx = player.facing * 8;
          this.ball.vy = -8;
          player.stats.steals++;
          this.addFloatingText(opp.x, opp.y - 45, '💥 暴力抄截!', '#FF3300');
        } else {
          this.addFloatingText(opp.x, opp.y - 45, '💢 衝撞攔截!', '#FF6600');
        }
        this.spawnParticles((player.x + opp.x) / 2, player.y - 30, 8, '#FF5500', 'circle');
      }
    }
  }

  private useItem(player: PlayerEntity, index: number, opp: PlayerEntity) {
    const item = player.item;
    if (!item) return;
    player.item = null;
    player.stats.itemsUsed++;

    switch (item) {
      case 'ANVIL': {
        // Drop 1000t anvil right over opponent
        this.hazards.push({
          id: this.nextId++,
          type: 'ANVIL',
          x: opp.x,
          y: -60,
          vx: 0,
          vy: 0,
          timer: 0,
          targetPlayerIndex: opp.index
        });
        sound.playSlideWhistle(false);
        this.addFloatingText(opp.x, 80, '⚠️ 1000t 鐵砧空投!', '#FF0000');
        break;
      }
      case 'TNT': {
        // Place ticking dynamite at player's location
        this.hazards.push({
          id: this.nextId++,
          type: 'TNT',
          x: player.x + player.facing * 35,
          y: GROUND_Y - 20,
          vx: player.facing * 4,
          vy: -4,
          timer: 75,
          shooterIndex: index
        });
        sound.playBoing();
        this.addFloatingText(player.x, player.y - 45, '🧨 ACME TNT 點火!', '#FF4500');
        break;
      }
      case 'SPRING': {
        player.springTimer = 400;
        sound.playBoing();
        this.addFloatingText(player.x, player.y - 45, '🦘 超級彈簧鞋裝備!', '#00FF66');
        this.spawnParticles(player.x, player.y, 10, '#00FF66', 'star');
        break;
      }
      case 'MAGNET': {
        // Magnetic pull ball directly to player
        sound.playMagnet();
        this.ball.heldByPlayerIndex = null;
        const dx = player.x - this.ball.x;
        const dy = (player.y - 30) - this.ball.y;
        this.ball.vx = dx * 0.12;
        this.ball.vy = dy * 0.12;
        this.addFloatingText(player.x, player.y - 45, '🧲 ACME 強力磁吸!', '#00FFFF');
        this.spawnParticles(this.ball.x, this.ball.y, 12, '#00FFFF', 'smoke');
        break;
      }
      case 'BANANA': {
        this.hazards.push({
          id: this.nextId++,
          type: 'BANANA',
          x: player.x - player.facing * 20,
          y: GROUND_Y - 12,
          vx: 0,
          vy: 0,
          timer: 500
        });
        this.addFloatingText(player.x, player.y - 45, '🍌 放置香蕉皮陷阱!', '#FFD700');
        break;
      }
    }
  }

  private useUltimate(player: PlayerEntity, index: number, opp: PlayerEntity) {
    player.skillMeter = 0;
    player.stats.ultimatesUsed++;
    sound.playUltimate();
    this.shake(8);

    switch (player.charKey) {
      case 'bugs': {
        // Bugs Bunny: Rabbit Hole Tunnel Sneak
        const targetX = this.ball.heldByPlayerIndex !== null ? this.ball.x : (index === 0 ? this.hoopRight.x - 80 : this.hoopLeft.x + 80);
        this.spawnParticles(player.x, player.y, 15, '#8B5A2B', 'smoke');
        player.x = targetX;
        player.y = GROUND_Y;
        this.ball.x = player.x;
        this.ball.y = player.y - 30;
        this.ball.heldByPlayerIndex = index;
        sound.playBoing();
        this.spawnParticles(player.x, player.y, 15, '#8B5A2B', 'smoke');
        this.addFloatingText(player.x, player.y - 55, '🐰 兔巴哥：地洞神偷妙計！', '#FFE600');
        break;
      }
      case 'daffy': {
        // Daffy Duck: Screaming Beak Shockwave
        sound.playExplosion();
        opp.vx = (opp.x > player.x ? 1 : -1) * 18;
        opp.vy = -10;
        opp.squashedTimer = 70;
        this.ball.heldByPlayerIndex = null;
        this.ball.vx = player.facing * 16;
        this.ball.vy = -8;
        this.addFloatingText(player.x, player.y - 55, '🦆 太妃鴨：狂暴大嘴咆哮！', '#FF5500');
        this.spawnParticles(player.x + player.facing * 40, player.y - 30, 20, '#FF5500', 'star');
        break;
      }
      case 'coyote': {
        // Wile E. Coyote: ACME Rocket Dash
        player.rocketTimer = 55;
        sound.playSlideWhistle(true);
        this.addFloatingText(player.x, player.y - 55, '🐺 黃土狼：ACME 火箭狂衝！', '#FF2200');
        break;
      }
      case 'taz': {
        // Taz: Tasmanian Tornado
        player.tornadoTimer = 180;
        sound.playBoing();
        this.addFloatingText(player.x, player.y - 55, '🌪️ 大嘴怪：塔斯毀滅旋風！', '#8B4513');
        break;
      }
      case 'lola': {
        // Lola Bunny: Acrobatic Slam Dunk
        player.dunkTimer = 35;
        this.ball.heldByPlayerIndex = index;
        sound.playSlideWhistle(true);
        this.addFloatingText(player.x, player.y - 55, '🐇 蘿拉兔：華麗翻騰暴扣！', '#FF1493');
        break;
      }
      case 'marvin': {
        // Marvin the Martian: Illudium Q-36 Anti-gravity Ray
        opp.vy = -18;
        opp.burntTimer = 90;
        sound.playMagnet();
        this.ball.heldByPlayerIndex = null;
        const targetHoop = index === 0 ? this.hoopRight : this.hoopLeft;
        this.ball.vx = (targetHoop.x - this.ball.x) * 0.08;
        this.ball.vy = -12;
        this.addFloatingText(player.x, player.y - 55, '👽 馬文：Q-36 反重力射線！', '#00FF66');
        this.spawnParticles(opp.x, opp.y - 30, 20, '#00FF00', 'star');
        break;
      }
      default: {
        player.springTimer = 400;
        this.addFloatingText(player.x, player.y - 55, '⭐ 全力爆發！', '#FFE600');
      }
    }
  }

  private handleAI(ai: PlayerEntity, opp: PlayerEntity) {
    const isLooney = this.difficulty === 'LOONEY';
    const isEasy = this.difficulty === 'EASY';

    const ball = this.ball;
    const targetHoop = ai.index === 0 ? this.hoopRight : this.hoopLeft;
    const oppHoop = ai.index === 0 ? this.hoopLeft : this.hoopRight;

    // Has the ball: Advance toward shooting position
    if (ball.heldByPlayerIndex === ai.index) {
      const distToHoop = Math.abs(ai.x - targetHoop.x);
      const isFacingHoop = (targetHoop.x > ai.x && ai.facing === 1) || (targetHoop.x < ai.x && ai.facing === -1);

      if (targetHoop.x > ai.x) {
        ai.keys.right = true;
        ai.keys.left = false;
      } else {
        ai.keys.left = true;
        ai.keys.right = false;
      }

      // Shoot when in range or contested
      const shootDistThreshold = this.sport === 'BASKETBALL' ? (isLooney ? 380 : 300) : (this.sport === 'SOCCER' ? 420 : 350);
      const shootChance = isLooney ? 0.09 : isEasy ? 0.03 : 0.06;

      if (distToHoop < shootDistThreshold && isFacingHoop && Math.random() < shootChance) {
        ai.keys.attack = true;
        if (this.sport === 'BASKETBALL' && ai.onGround && Math.random() < 0.6) {
          ai.keys.up = true;
        }
      }
    } else {
      // Chasing the ball or intercepting
      const targetX = ball.heldByPlayerIndex === opp.index ? opp.x : ball.x;
      const targetY = ball.heldByPlayerIndex === opp.index ? opp.y : ball.y;

      if (ai.x < targetX - 25) {
        ai.keys.right = true;
        ai.keys.left = false;
      } else if (ai.x > targetX + 25) {
        ai.keys.left = true;
        ai.keys.right = false;
      } else {
        ai.keys.left = false;
        ai.keys.right = false;
      }

      // Jump to intercept aerial ball
      if (targetY < ai.y - 45 && ai.onGround && Math.abs(ai.x - targetX) < 90 && Math.random() < (isLooney ? 0.12 : 0.05)) {
        ai.keys.up = true;
      }

      // Steal / tackle
      if (Math.hypot(ai.x - targetX, ai.y - targetY) < 65 && Math.random() < (isLooney ? 0.15 : 0.06)) {
        ai.keys.attack = true;
      }
    }

    // AI Item Usage
    if (ai.item && Math.random() < (isLooney ? 0.04 : 0.015)) {
      ai.keys.item = true;
    }

    // AI Ultimate Usage
    if (ai.skillMeter >= 100 && Math.random() < (isLooney ? 0.05 : 0.02)) {
      ai.keys.skill = true;
    }
  }

  private updateHazards() {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];

      if (h.type === 'ANVIL') {
        h.vy += 0.9;
        h.y += h.vy;

        const target = this.players[h.targetPlayerIndex ?? 1];
        if (target && Math.hypot(h.x - target.x, h.y - (target.y - 30)) < 42) {
          target.squashedTimer = 120;
          target.vy = 0;
          if (this.ball.heldByPlayerIndex === target.index) {
            this.ball.heldByPlayerIndex = null;
          }
          sound.playAnvil();
          this.shake(9);
          this.addFloatingText(target.x, target.y - 40, '💥 1000噸 壓成薄紙片！', '#FF0000');
          this.spawnParticles(target.x, target.y - 20, 16, '#555555', 'star');
          this.hazards.splice(i, 1);
          continue;
        }

        if (h.y >= GROUND_Y) {
          sound.playAnvil();
          this.shake(5);
          this.spawnParticles(h.x, GROUND_Y, 10, '#555555', 'smoke');
          this.hazards.splice(i, 1);
          continue;
        }
      } else if (h.type === 'TNT') {
        h.vy += GRAVITY * 0.7;
        h.x += h.vx;
        h.y += h.vy;
        if (h.y >= GROUND_Y - 14) {
          h.y = GROUND_Y - 14;
          h.vx *= 0.8;
          h.vy = 0;
        }

        h.timer--;
        if (h.timer <= 0) {
          // Explode
          sound.playExplosion();
          this.shake(12);
          this.spawnParticles(h.x, h.y, 25, '#FF3300', 'star');
          this.spawnParticles(h.x, h.y, 15, '#FFAA00', 'smoke');
          this.addFloatingText(h.x, h.y - 40, '💥 KABOOM! 炸裂！', '#FF0000');

          // Blast radius affects players and ball
          this.players.forEach(p => {
            const dist = Math.hypot(p.x - h.x, p.y - h.y);
            if (dist < 135) {
              const dir = p.x > h.x ? 1 : -1;
              p.vx = dir * 16;
              p.vy = -12;
              p.burntTimer = 110;
              if (this.ball.heldByPlayerIndex === p.index) {
                this.ball.heldByPlayerIndex = null;
              }
            }
          });

          const ballDist = Math.hypot(this.ball.x - h.x, this.ball.y - h.y);
          if (ballDist < 150) {
            this.ball.heldByPlayerIndex = null;
            const dir = this.ball.x > h.x ? 1 : -1;
            this.ball.vx = dir * 22;
            this.ball.vy = -15;
          }

          this.hazards.splice(i, 1);
          continue;
        }
      } else if (h.type === 'BANANA') {
        // Banana on ground
        this.players.forEach(p => {
          if (Math.hypot(p.x - h.x, p.y - h.y) < 32 && p.slipTimer <= 0) {
            p.slipTimer = 50;
            p.facing = -p.facing;
            if (this.ball.heldByPlayerIndex === p.index) {
              this.ball.heldByPlayerIndex = null;
              this.ball.vx = p.facing * 8;
              this.ball.vy = -7;
            }
            sound.playSlip();
            this.addFloatingText(p.x, p.y - 45, '🍌 踩到香蕉皮滑倒！', '#FFD700');
            this.spawnParticles(h.x, h.y, 8, '#FFD700', 'star');
            h.timer = 0;
          }
        });

        h.timer--;
        if (h.timer <= 0) {
          this.hazards.splice(i, 1);
          continue;
        }
      }
    }
  }

  private updateBall() {
    const ball = this.ball;

    // If held by a player
    if (ball.heldByPlayerIndex !== null) {
      const holder = this.players[ball.heldByPlayerIndex];
      if (holder) {
        ball.x = holder.x + holder.facing * 24;
        ball.y = holder.y - 28;
        ball.vx = holder.vx;
        ball.vy = holder.vy;
        ball.rotation += holder.vx * 0.05;
        return;
      } else {
        ball.heldByPlayerIndex = null;
      }
    }

    // Ball free flight physics
    ball.vy += GRAVITY * (this.sport === 'SOCCER' ? 0.95 : 0.82);
    ball.x += ball.vx;
    ball.y += ball.vy;
    ball.rotation += ball.vx * 0.06;

    // Ball trail
    ball.trail.push({ x: ball.x, y: ball.y, alpha: 1 });
    if (ball.trail.length > 8) ball.trail.shift();

    // Ground bounce
    if (ball.y + ball.radius > GROUND_Y) {
      ball.y = GROUND_Y - ball.radius;
      const bounceDamp = this.sport === 'BASKETBALL' ? 0.78 : this.sport === 'SOCCER' ? 0.65 : 0.85;
      ball.vy = -ball.vy * bounceDamp;
      ball.vx *= 0.88;
      if (Math.abs(ball.vy) > 2) {
        sound.playBoing();
      }
    }

    // Ceiling bounce
    if (ball.y - ball.radius < 20) {
      ball.y = 20 + ball.radius;
      ball.vy = -ball.vy * 0.6;
    }

    // Left and Right wall bounce
    if (ball.x - ball.radius < 15) {
      ball.x = 15 + ball.radius;
      ball.vx = -ball.vx * 0.75;
      sound.playHit();
    } else if (ball.x + ball.radius > CANVAS_WIDTH - 15) {
      ball.x = CANVAS_WIDTH - 15 - ball.radius;
      ball.vx = -ball.vx * 0.75;
      sound.playHit();
    }

    // Sport-specific goal checking and obstacles
    if (this.sport === 'BASKETBALL') {
      this.checkBasketballHoops();
    } else if (this.sport === 'SOCCER') {
      this.checkSoccerGoals();
    } else if (this.sport === 'VOLLEYBALL') {
      this.checkVolleyballNet();
    }
  }

  private checkBasketballHoops() {
    const ball = this.ball;

    // Left Hoop (Scored by Player 2)
    // Backboard collision
    if (
      ball.x - ball.radius < this.hoopLeft.backboardX + 8 &&
      ball.x + ball.radius > this.hoopLeft.backboardX &&
      ball.y > this.hoopLeft.backboardY &&
      ball.y < this.hoopLeft.backboardY + this.hoopLeft.backboardH
    ) {
      ball.x = this.hoopLeft.backboardX + 8 + ball.radius;
      ball.vx = Math.abs(ball.vx) * 0.75;
      sound.playHit();
    }

    // Right Hoop (Scored by Player 1)
    // Backboard collision
    if (
      ball.x + ball.radius > this.hoopRight.backboardX &&
      ball.x - ball.radius < this.hoopRight.backboardX + 8 &&
      ball.y > this.hoopRight.backboardY &&
      ball.y < this.hoopRight.backboardY + this.hoopRight.backboardH
    ) {
      ball.x = this.hoopRight.backboardX - ball.radius;
      ball.vx = -Math.abs(ball.vx) * 0.75;
      sound.playHit();
    }

    // Right Rim Scoring (P1 Target)
    if (
      ball.x > this.hoopRight.x &&
      ball.x < this.hoopRight.x + this.hoopRight.width &&
      ball.y > this.hoopRight.y &&
      ball.y < this.hoopRight.y + this.hoopRight.height &&
      ball.vy > 0
    ) {
      // P1 Scores!
      const isThreePointer = this.players[0].x < CANVAS_WIDTH / 2 - 80;
      const points = isThreePointer ? 3 : 2;
      this.players[0].score += points;
      this.players[0].stats.goals++;
      sound.playGoal();
      this.shake(8);
      this.addFloatingText(this.hoopRight.x + 10, this.hoopRight.y - 40, `SWISH! 兔巴哥隊 +${points}!`, '#00F0FF');
      this.spawnParticles(this.hoopRight.x + 20, this.hoopRight.y + 10, 20, '#00F0FF', 'star');
      this.resetBall(0);
    }

    // Left Rim Scoring (P2 Target)
    if (
      ball.x > this.hoopLeft.x &&
      ball.x < this.hoopLeft.x + this.hoopLeft.width &&
      ball.y > this.hoopLeft.y &&
      ball.y < this.hoopLeft.y + this.hoopLeft.height &&
      ball.vy > 0
    ) {
      // P2 Scores!
      const isThreePointer = this.players[1].x > CANVAS_WIDTH / 2 + 80;
      const points = isThreePointer ? 3 : 2;
      this.players[1].score += points;
      this.players[1].stats.goals++;
      sound.playGoal();
      this.shake(8);
      this.addFloatingText(this.hoopLeft.x + 10, this.hoopLeft.y - 40, `SWISH! 太妃鴨隊 +${points}!`, '#FF3300');
      this.spawnParticles(this.hoopLeft.x + 20, this.hoopLeft.y + 10, 20, '#FF3300', 'star');
      this.resetBall(1);
    }
  }

  private checkSoccerGoals() {
    const ball = this.ball;

    // Right Soccer Goal (P1 Target)
    if (
      ball.x + ball.radius > this.soccerGoalRight.x &&
      ball.y > this.soccerGoalRight.y &&
      ball.y < GROUND_Y
    ) {
      this.players[0].score += 1;
      this.players[0].stats.goals++;
      sound.playGoal();
      sound.playWhistle();
      this.shake(10);
      this.addFloatingText(CANVAS_WIDTH / 2, 220, '⚽ GOOOAL! 兔巴哥隊進球！', '#00FF66');
      this.spawnParticles(this.soccerGoalRight.x + 30, this.soccerGoalRight.y + 60, 25, '#00FF66', 'star');
      this.resetBall(0);
    }

    // Left Soccer Goal (P2 Target)
    if (
      ball.x - ball.radius < this.soccerGoalLeft.x + this.soccerGoalLeft.width &&
      ball.y > this.soccerGoalLeft.y &&
      ball.y < GROUND_Y
    ) {
      this.players[1].score += 1;
      this.players[1].stats.goals++;
      sound.playGoal();
      sound.playWhistle();
      this.shake(10);
      this.addFloatingText(CANVAS_WIDTH / 2, 220, '⚽ GOOOAL! 太妃鴨隊進球！', '#FF3300');
      this.spawnParticles(this.soccerGoalLeft.x + 30, this.soccerGoalLeft.y + 60, 25, '#FF3300', 'star');
      this.resetBall(1);
    }
  }

  private checkVolleyballNet() {
    const ball = this.ball;
    const net = this.volleyNet;

    // Center net bounce
    if (
      ball.x + ball.radius > net.x &&
      ball.x - ball.radius < net.x + net.width &&
      ball.y + ball.radius > net.y &&
      ball.y - ball.radius < GROUND_Y
    ) {
      if (ball.x < net.x + net.width / 2) {
        ball.x = net.x - ball.radius;
        ball.vx = -Math.abs(ball.vx) * 0.8;
      } else {
        ball.x = net.x + net.width + ball.radius;
        ball.vx = Math.abs(ball.vx) * 0.8;
      }
      sound.playHit();
    }

    // Ball landed on ground in volleyball -> scores a point!
    if (ball.y >= GROUND_Y - ball.radius - 2) {
      if (ball.x < net.x) {
        // Landed on P1 side -> P2 scores
        this.players[1].score += 1;
        this.players[1].stats.goals++;
        sound.playGoal();
        this.addFloatingText(CANVAS_WIDTH / 4, 250, '🏐 P2 得分！', '#FF3300');
        this.resetBall(1);
      } else {
        // Landed on P2 side -> P1 scores
        this.players[0].score += 1;
        this.players[0].stats.goals++;
        sound.playGoal();
        this.addFloatingText((CANVAS_WIDTH / 4) * 3, 250, '🏐 P1 得分！', '#00F0FF');
        this.resetBall(0);
      }
    }
  }
}
