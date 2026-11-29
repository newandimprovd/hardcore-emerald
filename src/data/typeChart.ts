import { ElementType } from '../types/game';

const CHART: Partial<Record<ElementType, Partial<Record<ElementType, number>>>> = {
  Normal: { Rock: 0.5, Ghost: 0 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2 },
  Grass: {
    Fire: 0.5,
    Water: 2,
    Grass: 0.5,
    Poison: 0.5,
    Ground: 2,
    Flying: 0.5,
    Bug: 0.5,
    Rock: 2,
  },
  Electric: { Water: 2, Grass: 0.5, Electric: 0.5, Ground: 0, Flying: 2 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2 },
  Fighting: {
    Normal: 2,
    Ice: 2,
    Poison: 0.5,
    Flying: 0.5,
    Bug: 0.5,
    Rock: 2,
    Ghost: 0,
    Dark: 2,
  },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5 },
  Ground: { Fire: 2, Grass: 0.5, Electric: 2, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2 },
  Flying: { Grass: 2, Electric: 0.5, Fighting: 2, Bug: 2, Rock: 0.5 },
  Bug: {
    Fire: 0.5,
    Grass: 2,
    Fighting: 0.5,
    Poison: 0.5,
    Flying: 0.5,
    Ghost: 0.5,
    Dark: 2,
  },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2 },
  Ghost: { Normal: 0, Ghost: 2, Dark: 0.5 },
  Dark: { Fighting: 0.5, Ghost: 2, Dark: 0.5 },
};

export function getTypeEffectiveness(moveType: ElementType, defenderTypes: ElementType[]): number {
  let mult = 1;
  for (const defType of defenderTypes) {
    const mod = CHART[moveType]?.[defType];
    if (mod !== undefined) {
      mult *= mod;
    }
  }
  return mult;
}

export const TYPE_COLORS: Record<ElementType, { bg: string; text: string; border: string }> = {
  Normal: { bg: 'bg-slate-600/40', text: 'text-slate-200', border: 'border-slate-500/50' },
  Fire: { bg: 'bg-orange-600/35', text: 'text-orange-200', border: 'border-orange-500/50' },
  Water: { bg: 'bg-sky-600/35', text: 'text-sky-200', border: 'border-sky-500/50' },
  Grass: { bg: 'bg-emerald-600/35', text: 'text-emerald-200', border: 'border-emerald-500/50' },
  Electric: { bg: 'bg-amber-500/30', text: 'text-amber-200', border: 'border-amber-400/50' },
  Flying: { bg: 'bg-indigo-500/35', text: 'text-indigo-200', border: 'border-indigo-400/50' },
  Bug: { bg: 'bg-lime-600/35', text: 'text-lime-200', border: 'border-lime-500/50' },
  Poison: { bg: 'bg-purple-600/35', text: 'text-purple-200', border: 'border-purple-500/50' },
  Rock: { bg: 'bg-stone-600/45', text: 'text-stone-200', border: 'border-stone-400/50' },
  Ghost: { bg: 'bg-violet-700/40', text: 'text-violet-200', border: 'border-violet-500/50' },
  Dark: { bg: 'bg-zinc-700/50', text: 'text-zinc-200', border: 'border-zinc-500/50' },
  Ground: { bg: 'bg-yellow-700/40', text: 'text-yellow-200', border: 'border-yellow-500/50' },
  Ice: { bg: 'bg-cyan-500/35', text: 'text-cyan-200', border: 'border-cyan-400/50' },
  Fighting: { bg: 'bg-red-700/40', text: 'text-red-200', border: 'border-red-500/50' },
};
