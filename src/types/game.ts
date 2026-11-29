export type ElementType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Flying'
  | 'Bug'
  | 'Poison'
  | 'Rock'
  | 'Ghost'
  | 'Dark'
  | 'Ground'
  | 'Ice'
  | 'Fighting';

export type StatusCondition = 'NONE' | 'BRN' | 'PAR' | 'PSN' | 'SLP';

export type MoveCategory = 'Physical' | 'Special' | 'Status';

export interface StatStageChange {
  target: 'self' | 'enemy';
  stat: 'atk' | 'def' | 'spe';
  stages: number;
}

export interface MoveData {
  id: string;
  name: string;
  type: ElementType;
  category: MoveCategory;
  power: number;
  accuracy: number;
  pp: number;
  priority?: number;
  statusEffect?: Exclude<StatusCondition, 'NONE'>;
  statusChance?: number;
  statChange?: StatStageChange;
  flinchChance?: number;
  description: string;
}

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface SpeciesData {
  id: string;
  dexNumber: number;
  name: string;
  types: ElementType[];
  baseStats: BaseStats;
  learnset: { level: number; moveId: string }[];
  catchRate: number;
  baseExp: number;
  evolvesTo?: { speciesId: string; level: number };
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    eye: string;
  };
  silhouette:
    | 'quadruped'
    | 'flame'
    | 'croc'
    | 'bird'
    | 'bug'
    | 'rock'
    | 'ghost'
    | 'bat'
    | 'round'
    | 'horned';
  dexEntry: string;
}

export interface MoveSlot {
  moveId: string;
  pp: number;
  maxPp: number;
}

export interface CreatureInstance {
  uid: string;
  speciesId: string;
  nickname: string;
  level: number;
  exp: number;
  nextLevelExp: number;
  currentHp: number;
  maxHp: number;
  stats: BaseStats;
  ivs: BaseStats;
  moves: MoveSlot[];
  status: StatusCondition;
  sleepTurns: number;
  caughtZone: string;
  metLevel: number;
  fainted: boolean;
  faintedReason?: string;
}

export interface BagItems {
  pokeBall: number;
  greatBall: number;
  potion: number;
  superPotion: number;
  antidote: number;
  paralyzeHeal: number;
}

export interface HardcoreRules {
  permadeath: boolean;
  levelCaps: boolean;
  firstEncounterOnly: boolean;
  noItemsInBattle: boolean;
  setMode: boolean;
}

export type TileType =
  | 'void'
  | 'grass_ground'
  | 'path'
  | 'tall_grass'
  | 'tree'
  | 'wall'
  | 'water'
  | 'heal'
  | 'pc'
  | 'sign'
  | 'warp'
  | 'gym_floor'
  | 'gym_statue';

export interface ZoneNpc {
  id: string;
  name: string;
  title: string;
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  isGymLeader?: boolean;
  badgeName?: string;
  badgeId?: string;
  requiredBadges?: number;
  levelCapUnlock?: number;
  dialogueBefore: string;
  dialogueAfter: string;
  prizeMoney: number;
  party: { speciesId: string; level: number; customMoves?: string[] }[];
}

export interface ZoneWarp {
  x: number;
  y: number;
  targetZone: ZoneId;
  targetX: number;
  targetY: number;
  label: string;
  requiredBadges?: number;
}

export interface ZoneSign {
  x: number;
  y: number;
  title: string;
  text: string;
}

export type ZoneId =
  | 'new_bark'
  | 'route_29'
  | 'cherrygrove'
  | 'route_30'
  | 'violet_gym'
  | 'ilex_edge'
  | 'azalea_gym'
  | 'goldenrod_gym'
  | 'ecruteak_gym';

export interface ZoneData {
  id: ZoneId;
  name: string;
  subtitle: string;
  isWildZone: boolean;
  isTown?: boolean;
  isGym?: boolean;
  width: number;
  height: number;
  tiles: TileType[][];
  warps: ZoneWarp[];
  npcs: ZoneNpc[];
  signs: ZoneSign[];
  encounters: { speciesId: string; minLevel: number; maxLevel: number; weight: number }[];
}

export type GamePhase =
  | 'TITLE_MENU'
  | 'STARTER_SELECT'
  | 'PLAYING'
  | 'BATTLE'
  | 'GAME_OVER'
  | 'VICTORY';

export interface BattleState {
  kind: 'WILD' | 'TRAINER';
  zoneId: ZoneId;
  npcId?: string;
  trainerName?: string;
  trainerTitle?: string;
  isGymLeader?: boolean;
  badgeReward?: { id: string; name: string; nextCap?: number };
  prizeMoney: number;
  enemyParty: CreatureInstance[];
  enemyIndex: number;
  playerIndex: number;
  playerStages: { atk: number; def: number; spe: number };
  enemyStages: { atk: number; def: number; spe: number };
  turnNumber: number;
  busy: boolean;
  mustSwitch: boolean;
  log: string[];
  playerAnim: 'idle' | 'lunge' | 'hit';
  enemyAnim: 'idle' | 'lunge' | 'hit';
  canCatch: boolean;
}

export interface SaveState {
  phase: GamePhase;
  rules: HardcoreRules;
  playerName: string;
  zoneId: ZoneId;
  playerX: number;
  playerY: number;
  playerFacing: 'down' | 'up' | 'left' | 'right';
  party: CreatureInstance[];
  storageBox: CreatureInstance[];
  memorialBox: CreatureInstance[];
  bag: BagItems;
  money: number;
  badges: string[];
  defeatedTrainers: string[];
  zoneEncounterUsed: Record<string, 'CAUGHT' | 'MISSED'>;
  pokedexSeen: string[];
  pokedexCaught: string[];
  turnsTaken: number;
  battlesWon: number;
  starterChosen: boolean;
}
