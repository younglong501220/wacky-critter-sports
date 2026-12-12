export type GameMode = '1P_VS_AI' | '2P_LOCAL' | 'TRAINING';
export type SportType = 'BASKETBALL' | 'SOCCER' | 'VOLLEYBALL';
export type Difficulty = 'EASY' | 'NORMAL' | 'WACKY';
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
  digger: {
    id: 'digger',
    name: '鑽鑽鼴鼠',
    englishName: 'Digger the Mole',
    tagline: '「地底下的捷徑，我最熟！」',
    color: '#6B4F3A',
    accent: '#FDBA74',
    secondaryColor: '#FDE047',
    speed: 7.2,
    jump: -14.2,
    power: 7.0,
    skillName: '地道穿梭妙計',
    skillDesc: '瞬間鑽入地道，直接位移至球身或敵方球框下完成奪球！',
    avatarEmoji: '⛏️',
    catchphrase: 'Dig it!'
  },
  honk: {
    id: 'honk',
    name: '吵吵鵝',
    englishName: 'Honk the Goose',
    tagline: '「嘎嘎嘎！這顆球是我的！」',
    color: '#F3F4F6',
    accent: '#60A5FA',
    secondaryColor: '#F97316',
    speed: 7.8,
    jump: -13.0,
    power: 6.5,
    skillName: '大嗓門嘎嘎震波',
    skillDesc: '發出刺耳的嘎嘎叫聲震波，將對手震飛並暫時壓扁定身！',
    avatarEmoji: '🪿',
    catchphrase: 'HONK HONK!'
  },
  bolt: {
    id: 'bolt',
    name: '發明家海狸',
    englishName: 'Bolt the Beaver',
    tagline: '「這次的發明，一定會成功！（大概）」',
    color: '#8B5A2B',
    accent: '#FCD34D',
    secondaryColor: '#38BDF8',
    speed: 6.4,
    jump: -13.6,
    power: 8.5,
    skillName: 'ZAPCO 噴射背包',
    skillDesc: '背上自製 ZAPCO 噴射背包高速衝撞，沿途引爆高爆地雷！',
    avatarEmoji: '🦫',
    catchphrase: 'Eureka!'
  },
  tusk: {
    id: 'tusk',
    name: '旋風山豬',
    englishName: 'Tusk the Boar',
    tagline: '「呼嚕嚕嚕——擋我者全部捲走！」',
    color: '#57534E',
    accent: '#FCA5A5',
    secondaryColor: '#A8A29E',
    speed: 6.2,
    jump: -12.5,
    power: 10.0,
    skillName: '山豬陀螺旋風',
    skillDesc: '化身狂暴陀螺旋風持續旋轉，無情捲飛一切對手、球與障礙！',
    avatarEmoji: '🐗',
    catchphrase: 'Oink-nado!'
  },
  kiki: {
    id: 'kiki',
    name: '袋鼠琪琪',
    englishName: 'Kiki the Kangaroo',
    tagline: '「跳得比籃框還高，才叫灌籃！」',
    color: '#C2702E',
    accent: '#14B8A6',
    secondaryColor: '#FDE68A',
    speed: 8.2,
    jump: -14.6,
    power: 7.5,
    skillName: '袋鼠彈跳灌籃',
    skillDesc: '超高速三連彈跳，直接無視防守將球暴扣入網！',
    avatarEmoji: '🦘',
    catchphrase: 'Boing boing, slam!'
  },
  zeep: {
    id: 'zeep',
    name: '月球機器人吉普',
    englishName: 'Zeep the Moon Bot',
    tagline: '「嗶嗶——地球運動規則，載入失敗。」',
    color: '#64748B',
    accent: '#22D3EE',
    secondaryColor: '#F472B6',
    speed: 6.8,
    jump: -14.0,
    power: 8.0,
    skillName: '反重力牽引光線',
    skillDesc: '射出月光牽引光束，反轉對手重力並將球強行吸入己方球框！',
    avatarEmoji: '🤖',
    catchphrase: 'Beep-boop, score!'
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
  item: boolean;   // Use ZAPCO item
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
  tornadoTimer: number;  // Tusk spinning
  springTimer: number;   // jumping on springs
  slipTimer: number;     // slipped on banana
  rocketTimer: number;   // Bolt jetpack dash
  dunkTimer: number;     // Kiki bounce dunk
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
