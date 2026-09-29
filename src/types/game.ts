export type GameMode = '1P_VS_AI' | '2P_LOCAL' | 'TRAINING';
export type SportType = 'BASKETBALL' | 'SOCCER' | 'VOLLEYBALL';
export type Difficulty = 'EASY' | 'NORMAL' | 'LOONEY';
export type ItemType = 'ANVIL' | 'TNT' | 'SPRING' | 'MAGNET' | 'BANANA';

export interface CharacterDef {
  id: string;
  name: string;
  englishName: string;
  tagline: string;
  color: string;
  accent: string;
  secondaryColor: string;
  speed: number;
  jump: number;
  power: number;
  skillName: string;
  skillDesc: string;
  avatarEmoji: string;
  catchphrase: string;
}

export const CHARACTERS: Record<string, CharacterDef> = {
  bugs: {
    id: 'bugs',
    name: '兔巴哥',
    englishName: 'Bugs Bunny',
    tagline: '「嘿，出什麼事了，老兄？」',
    color: '#9CA3AF',
    accent: '#F472B6',
    secondaryColor: '#FFFFFF',
    speed: 7.2,
    jump: -14.2,
    power: 7.0,
    skillName: '地洞穿梭妙計',
    skillDesc: '瞬間遁入地洞，直接位移至球身或敵方球框下完成奪球！',
    avatarEmoji: '🐰',
    catchphrase: "What's up, Doc?"
  },
  daffy: {
    id: 'daffy',
    name: '太妃鴨',
    englishName: 'Daffy Duck',
    tagline: '「你簡直不可理喻！我才是大明星！」',
    color: '#1F2937',
    accent: '#F97316',
    secondaryColor: '#F59E0B',
    speed: 7.8,
    jump: -13.0,
    power: 6.5,
    skillName: '狂暴暴走嘴砲',
    skillDesc: '發出刺耳咆哮震波，將對手震飛並暫時壓扁定身！',
    avatarEmoji: '🦆',
    catchphrase: "You're despicable!"
  },
  coyote: {
    id: 'coyote',
    name: '黃土狼',
    englishName: 'Wile E. Coyote',
    tagline: '「天才是我的第二個名字 (ACME 尊榮會員)」',
    color: '#92400E',
    accent: '#FDE047',
    secondaryColor: '#D97706',
    speed: 6.4,
    jump: -13.6,
    power: 8.5,
    skillName: 'ACME 火箭狂轟',
    skillDesc: '背負 ACME 超級火箭發動高速衝撞，沿途引爆高爆地雷！',
    avatarEmoji: '🐺',
    catchphrase: 'Super Genius!'
  },
  taz: {
    id: 'taz',
    name: '大嘴怪',
    englishName: 'Tasmanian Devil',
    tagline: '「吼嚕嚕啦叭叭！！吃！！」',
    color: '#5E2B0C',
    accent: '#EF4444',
    secondaryColor: '#B45309',
    speed: 6.2,
    jump: -12.5,
    power: 10.0,
    skillName: '毀滅塔斯旋風',
    skillDesc: '化身狂暴龍捲風持續旋轉，無情捲飛一切對手、球與障礙！',
    avatarEmoji: '🌪️',
    catchphrase: 'Yarrghh Blabber!!'
  },
  lola: {
    id: 'lola',
    name: '蘿拉兔',
    englishName: 'Lola Bunny',
    tagline: '「別叫我『寶貝』！看我灌籃！」',
    color: '#D97706',
    accent: '#EC4899',
    secondaryColor: '#FDE68A',
    speed: 8.2,
    jump: -14.6,
    power: 7.5,
    skillName: '空翻特技灌籃',
    skillDesc: '超高速三連翻騰跳躍，直接無視防守將球暴扣入網！',
    avatarEmoji: '🐇',
    catchphrase: "Don't ever call me Doll!"
  },
  marvin: {
    id: 'marvin',
    name: '火星人馬文',
    englishName: 'Marvin the Martian',
    tagline: '「這地球的運動真讓我生氣，非常生氣！」',
    color: '#15803D',
    accent: '#EAB308',
    secondaryColor: '#DC2626',
    speed: 6.8,
    jump: -14.0,
    power: 8.0,
    skillName: 'Q-36 反重力射線',
    skillDesc: '射出火星分解雷射，反轉對手重力並將球強行吸入己方球框！',
    avatarEmoji: '👽',
    catchphrase: 'Where is the Kaboom?!'
  }
};

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  heldByPlayerIndex: number | null; // 0 for P1, 1 for P2, null for free
  trail: { x: number; y: number; alpha: number }[];
  lastScorer: number | null;
}

export interface PlayerKeys {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  attack: boolean; // Shoot / Steal / Tackle
  item: boolean;   // Use ACME item
  skill: boolean;  // Ultimate move
}

export interface PlayerEntity {
  index: number;
  name: string;
  charKey: string;
  isAI: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // 1 = right, -1 = left
  score: number;
  skillMeter: number; // 0 to 100
  item: ItemType | null;
  squashedTimer: number; // flattened by anvil or shockwave
  burntTimer: number;    // face blackened by explosion
  tornadoTimer: number;  // Taz spinning
  springTimer: number;   // jumping on springs
  slipTimer: number;     // slipped on banana
  rocketTimer: number;   // coyote rocket dash
  dunkTimer: number;     // Lola acrobatic dunk
  onGround: boolean;
  keys: PlayerKeys;
  stats: {
    goals: number;
    steals: number;
    itemsUsed: number;
    ultimatesUsed: number;
  };
}

export interface CrateEntity {
  id: number;
  x: number;
  y: number;
  vy: number;
  parachute: boolean;
  type: ItemType;
}

export interface HazardEntity {
  id: number;
  type: 'ANVIL' | 'TNT' | 'BANANA' | 'RAY';
  x: number;
  y: number;
  vx: number;
  vy: number;
  timer: number;
  targetPlayerIndex?: number;
  shooterIndex?: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  shape?: 'circle' | 'star' | 'smoke';
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  strokeColor?: string;
  life: number;
  scale: number;
}
