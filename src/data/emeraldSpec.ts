export interface CharmSpec {
  id: string;
  name: string;
  effect: string;
  multiplier: string;
  location: string;
  notes: string;
}

export interface MechanicSpec {
  title: string;
  summary: string;
  sourceFiles: string;
}

export interface TypeChangeSpec {
  attacker: string;
  defender: string;
  multiplier: string;
  rationale: string;
}

export const ROM_BUILD_INFO = {
  title: 'HARDCORE EMER',
  gameCode: 'BPEE',
  sizeBytes: 16777216,
  sizeLabel: '16.0 MB',
  sha256: '3f4b4715f2b48d103e3bfda879239fd9236522a621c92aa09e6eaa3ee808f14b',
  branch: 'hardcore-emerald',
  commitHash: 'beaa16ae262084ea68912f6d544f1a800ede7b32',
  commitShort: 'beaa16a',
  filesChanged: 31,
  romUrl: '/hardcore-emerald.gba',
  downloadName: 'hardcore-emerald.gba',
};

export const CHARM_SPECS: CharmSpec[] = [
  {
    id: 'lull',
    name: 'Lull Charm',
    effect: 'Wild encounter rate × 0.75',
    multiplier: '3/4×',
    location: 'Littleroot Town · Birch’s Lab Aide',
    notes: 'Gifted after choosing your starter; Aide also tracks your trainer kill count.',
  },
  {
    id: 'catch',
    name: 'Catch Charm',
    effect: 'Capture rate × 1.25 (cap 255)',
    multiplier: '5/4×',
    location: 'Oldale Town · Mart Clerk',
    notes: 'Handed out alongside the free Potion sample when demonstrating the Poké Mart.',
  },
  {
    id: 'purse',
    name: 'Purse Charm',
    effect: 'Battle & corpse money × 1.5',
    multiplier: '3/2×',
    location: 'Petalburg Woods',
    notes: 'Collected alongside the Paralyze Heal item ball in the southern woods.',
  },
  {
    id: 'loot',
    name: 'Loot Charm',
    effect: 'Trainer corpse drop rate 37.5%',
    multiplier: '96/256',
    location: 'Fiery Path',
    notes: 'Raises defeated trainer pocket-item drops from 25% (64/256) to 37.5% (96/256).',
  },
  {
    id: 'heal',
    name: 'Heal Charm',
    effect: 'Restores 1 + MaxHP/128 per 4 steps',
    multiplier: '+HP / 4 steps',
    location: 'Mt. Pyre 4F',
    notes: 'Passively heals all living non-egg party Pokémon while walking in the field.',
  },
  {
    id: 'exp',
    name: 'Exp Charm',
    effect: 'Experience yield × 1.2 (after Lucky Egg)',
    multiplier: '6/5×',
    location: 'Victory Road B2F',
    notes: 'Stacks multiplicatively after Lucky Egg inside Cmd_getexp.',
  },
];

export const MECHANIC_SPECS: MechanicSpec[] = [
  {
    title: 'Full Gen 4+ Physical / Special Split',
    summary:
      'Every one of the 355 Emerald moves carries an explicit SPLIT_PHYSICAL, SPLIT_SPECIAL, or SPLIT_STATUS flag affecting damage calculation, Counter/Mirror Coat, Hustle, and Reflect/Light Screen.',
    sourceFiles: 'include/pokemon.h · src/data/battle_moves.h · src/pokemon.c · src/battle_tv.c',
  },
  {
    title: 'Trainer Death, First-Kill Reveal & Corpse Loot',
    summary:
      'Defeating regular overworld trainers triggers dark-comedy death causes, ¥100–¥610 corpse cash, kill-scaled item drops across 4 tiers, and a camera-shake world reveal on your first kill.',
    sourceFiles: 'src/hardcore.c · data/scripts/hardcore.inc · data/scripts/trainer_battle.inc',
  },
  {
    title: 'Paid PokéCenters Outside Oldale Town',
    summary:
      'Nurse Joy charges 40 × max party level + ¥200 everywhere outside Oldale Town. Broke trainers with zero living Pokémon still receive a reluctant charity heal.',
    sourceFiles: 'src/hardcore.c · data/scripts/pkmn_center_nurse.inc',
  },
  {
    title: 'Infinite-Use TMs, Adults-Only Intro & Tackle Buff',
    summary:
      'TMs are never consumed from the Bag after teaching. Tackle is buffed to 40 power / 100 accuracy, Birch opens with an 18+ content warning, and credits honor Claude as co-creator.',
    sourceFiles: 'src/party_menu.c · data/text/birch_speech.inc · src/data/credits.h',
  },
];

export const TYPE_CHART_CHANGES: TypeChangeSpec[] = [
  { attacker: 'Dark', defender: 'Normal', multiplier: '0×', rationale: 'Normal is immune to Dark.' },
  { attacker: 'Normal', defender: 'Bug', multiplier: '2×', rationale: 'Squishy Bug weakness.' },
  { attacker: 'Normal', defender: 'Psychic', multiplier: '2×', rationale: 'Grounded physical reality.' },
  { attacker: 'Ghost / Dark / Psychic / Grass / Ground', defender: 'Bug', multiplier: '0×', rationale: 'Bug holds five full immunities.' },
  { attacker: 'Grass', defender: 'Electric', multiplier: '2×', rationale: 'Insulation & grounding.' },
  { attacker: 'Grass', defender: 'Steel', multiplier: '2×', rationale: 'Root intrusion vs Steel.' },
  { attacker: 'Water', defender: 'Steel', multiplier: '2×', rationale: 'Corrosion vs Steel.' },
  { attacker: 'Ice', defender: 'Water', multiplier: '2×', rationale: 'Flash-freezing water.' },
  { attacker: 'Grass', defender: 'Flying', multiplier: '2×', rationale: 'Canopy & spore reach.' },
];

export const DEFERRED_NOTES = [
  '18th Type (Fairy): Deferred because pokeemerald’s 4bpp type icon sheets and summary UI tables are fixed to 18 slots (including TYPE_MYSTERY).',
  'Johto 340-Map / 248 4-Stage Dex: Kept Hoenn’s complete campaign, maps, events, and 386 Pokédex while porting every Hardcore rule and Charm.',
  'Git Remote Push: Changes are cleanly committed on local branch hardcore-emerald inside pokeemerald/ because this environment has no GitHub credentials.',
];
