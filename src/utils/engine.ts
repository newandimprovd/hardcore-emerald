import { MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { getTypeEffectiveness } from '../data/typeChart';
import {
  BaseStats,
  CreatureInstance,
  MoveData,
  MoveSlot,
} from '../types/game';

export function expForLevel(level: number): number {
  return Math.floor(Math.pow(level, 3) * 0.85);
}

export function computeStats(base: BaseStats, ivs: BaseStats, level: number): BaseStats {
  const calcStat = (b: number, iv: number) =>
    Math.floor(((2 * b + iv) * level) / 100) + 5;
  const maxHp = Math.floor(((2 * base.hp + ivs.hp) * level) / 100) + level + 10;
  return {
    hp: maxHp,
    atk: calcStat(base.atk, ivs.atk),
    def: calcStat(base.def, ivs.def),
    spa: calcStat(base.spa, ivs.spa),
    spd: calcStat(base.spd, ivs.spd),
    spe: calcStat(base.spe, ivs.spe),
  };
}

export function createCreature(
  speciesId: string,
  level: number,
  caughtZone: string,
  customMoves?: string[]
): CreatureInstance {
  const species = SPECIES[speciesId];
  const ivs: BaseStats = {
    hp: Math.floor(Math.random() * 16) + 8,
    atk: Math.floor(Math.random() * 16) + 8,
    def: Math.floor(Math.random() * 16) + 8,
    spa: Math.floor(Math.random() * 16) + 8,
    spd: Math.floor(Math.random() * 16) + 8,
    spe: Math.floor(Math.random() * 16) + 8,
  };
  const stats = computeStats(species.baseStats, ivs, level);

  let moveIds: string[];
  if (customMoves && customMoves.length > 0) {
    moveIds = customMoves.slice(0, 4);
  } else {
    const eligible = species.learnset
      .filter((entry) => entry.level <= level)
      .map((entry) => entry.moveId);
    moveIds = eligible.slice(-4);
    if (moveIds.length === 0) moveIds = ['tackle'];
  }

  const moves: MoveSlot[] = moveIds.map((id) => {
    const m = MOVES[id] || MOVES.tackle;
    return { moveId: m.id, pp: m.pp, maxPp: m.pp };
  });

  return {
    uid: `${speciesId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId,
    nickname: species.name,
    level,
    exp: expForLevel(level),
    nextLevelExp: expForLevel(level + 1),
    currentHp: stats.hp,
    maxHp: stats.hp,
    stats,
    ivs,
    moves,
    status: 'NONE',
    sleepTurns: 0,
    caughtZone,
    metLevel: level,
    fainted: false,
  };
}

export function stageMultiplier(stage: number): number {
  const clamped = Math.max(-4, Math.min(4, stage));
  return clamped >= 0 ? (2 + clamped) / 2 : 2 / (2 - clamped);
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  isCrit: boolean;
  missed: boolean;
}

export function calculateDamage(
  attacker: CreatureInstance,
  defender: CreatureInstance,
  move: MoveData,
  attackerStages: { atk: number; def: number; spe: number },
  defenderStages: { atk: number; def: number; spe: number }
): DamageResult {
  if (Math.random() * 100 > move.accuracy) {
    return { damage: 0, effectiveness: 1, isCrit: false, missed: true };
  }

  if (move.category === 'Status' || move.power === 0) {
    return { damage: 0, effectiveness: 1, isCrit: false, missed: false };
  }

  const atkSpecies = SPECIES[attacker.speciesId];
  const defSpecies = SPECIES[defender.speciesId];

  const effectiveness = getTypeEffectiveness(move.type, defSpecies.types);
  if (effectiveness === 0) {
    return { damage: 0, effectiveness: 0, isCrit: false, missed: false };
  }

  const critChance = move.id === 'karate_chop' || move.id === 'razor_leaf' ? 0.16 : 0.0625;
  const isCrit = Math.random() < critChance;

  const isPhysical = move.category === 'Physical';
  let atkStat = isPhysical
    ? attacker.stats.atk * stageMultiplier(isCrit && attackerStages.atk < 0 ? 0 : attackerStages.atk)
    : attacker.stats.spa;

  if (isPhysical && attacker.status === 'BRN') {
    atkStat *= 0.65;
  }

  const defStat = isPhysical
    ? defender.stats.def * stageMultiplier(isCrit && defenderStages.def > 0 ? 0 : defenderStages.def)
    : defender.stats.spd;

  const stab = atkSpecies.types.includes(move.type) ? 1.5 : 1.0;
  const randomFactor = 0.88 + Math.random() * 0.12;
  const critMod = isCrit ? 1.5 : 1.0;

  const baseDamage =
    (((2 * attacker.level) / 5 + 2) * move.power * (atkStat / Math.max(1, defStat))) / 46 + 2;

  const finalDamage = Math.max(
    1,
    Math.floor(baseDamage * stab * effectiveness * critMod * randomFactor)
  );

  return { damage: finalDamage, effectiveness, isCrit, missed: false };
}

export function chooseEnemyMove(
  enemy: CreatureInstance,
  player: CreatureInstance
): MoveSlot {
  const usable = enemy.moves.filter((m) => m.pp > 0);
  if (usable.length === 0) {
    return { moveId: 'tackle', pp: 1, maxPp: 35 };
  }
  const playerSpecies = SPECIES[player.speciesId];

  let bestMove = usable[0];
  let bestScore = -999;

  for (const slot of usable) {
    const move = MOVES[slot.moveId];
    if (!move) continue;
    let score = 0;

    if (move.category === 'Status') {
      if (move.statusEffect && player.status === 'NONE') {
        score = 45;
      } else if (move.statChange) {
        score = 22;
      } else {
        score = 5;
      }
    } else {
      const eff = getTypeEffectiveness(move.type, playerSpecies.types);
      const stab = SPECIES[enemy.speciesId].types.includes(move.type) ? 1.4 : 1;
      score = move.power * eff * stab;
      if (eff === 0) score = -100;
    }

    score += Math.random() * 14;
    if (score > bestScore) {
      bestScore = score;
      bestMove = slot;
    }
  }

  return bestMove;
}

export function attemptCapture(
  target: CreatureInstance,
  ballMultiplier: number
): { caught: boolean; shakes: number } {
  const species = SPECIES[target.speciesId];
  const hpFactor = (3 * target.maxHp - 2 * target.currentHp) / (3 * target.maxHp);
  const statusBonus =
    target.status === 'SLP' ? 1.8 : target.status !== 'NONE' ? 1.4 : 1.0;
  const rawChance = Math.min(
    0.96,
    ((species.catchRate * ballMultiplier * hpFactor * statusBonus) / 255) * 1.15
  );
  const caught = Math.random() < rawChance;
  const shakes = caught ? 3 : Math.min(2, Math.floor(Math.random() * 3));
  return { caught, shakes };
}

export function awardExpAndLevel(
  creature: CreatureInstance,
  expGained: number,
  levelCap: number
): {
  updated: CreatureInstance;
  leveledUp: boolean;
  evolvedFrom?: string;
  learnedMoves: string[];
  hitCap: boolean;
} {
  if (creature.fainted) {
    return { updated: creature, leveledUp: false, learnedMoves: [], hitCap: false };
  }

  if (creature.level >= levelCap) {
    return { updated: creature, leveledUp: false, learnedMoves: [], hitCap: true };
  }

  let current = { ...creature, moves: [...creature.moves] };
  current.exp += expGained;
  let leveledUp = false;
  let evolvedFrom: string | undefined;
  const learnedMoves: string[] = [];
  let hitCap = false;

  while (current.exp >= current.nextLevelExp) {
    if (current.level >= levelCap) {
      current.exp = current.nextLevelExp - 1;
      hitCap = true;
      break;
    }

    current.level += 1;
    leveledUp = true;

    let species = SPECIES[current.speciesId];
    if (species.evolvesTo && current.level >= species.evolvesTo.level) {
      evolvedFrom = species.name;
      current.speciesId = species.evolvesTo.speciesId;
      if (current.nickname === species.name) {
        current.nickname = SPECIES[current.speciesId].name;
      }
      species = SPECIES[current.speciesId];
    }

    const oldMaxHp = current.maxHp;
    const newStats = computeStats(species.baseStats, current.ivs, current.level);
    const hpDiff = Math.max(1, newStats.hp - oldMaxHp);
    current.stats = newStats;
    current.maxHp = newStats.hp;
    current.currentHp = Math.min(current.maxHp, current.currentHp + hpDiff);
    current.nextLevelExp = expForLevel(current.level + 1);

    const newLevelMoves = species.learnset.filter((m) => m.level === current.level);
    for (const entry of newLevelMoves) {
      if (!current.moves.some((m) => m.moveId === entry.moveId)) {
        const moveData = MOVES[entry.moveId];
        if (moveData) {
          if (current.moves.length < 4) {
            current.moves.push({ moveId: moveData.id, pp: moveData.pp, maxPp: moveData.pp });
          } else {
            current.moves = [
              ...current.moves.slice(1),
              { moveId: moveData.id, pp: moveData.pp, maxPp: moveData.pp },
            ];
          }
          learnedMoves.push(moveData.name);
        }
      }
    }
  }

  return { updated: current, leveledUp, evolvedFrom, learnedMoves, hitCap };
}
