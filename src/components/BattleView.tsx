import React, { useState } from 'react';
import { Backpack, Footprints, RefreshCw, Shield, Swords } from 'lucide-react';
import { MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { getTypeEffectiveness, TYPE_COLORS } from '../data/typeChart';
import { getActiveLevelCap } from '../data/zones';
import {
  BagItems,
  BattleState,
  CreatureInstance,
  HardcoreRules,
} from '../types/game';
import { CreatureSprite } from './CreatureSprite';

interface BattleViewProps {
  battle: BattleState;
  party: CreatureInstance[];
  bag: BagItems;
  rules: HardcoreRules;
  badges: string[];
  zoneEncounterUsed: Record<string, 'CAUGHT' | 'MISSED'>;
  pokedexCaught: string[];
  onUseMove: (moveIndex: number) => void;
  onUseBagItem: (itemKey: keyof BagItems) => void;
  onSwitchCreature: (partyIndex: number) => void;
  onRun: () => void;
}

type SubMenu = 'MAIN' | 'FIGHT' | 'BAG' | 'PARTY';

function hpBarColor(ratio: number): string {
  if (ratio > 0.5) return 'bg-emerald-500';
  if (ratio > 0.22) return 'bg-amber-400';
  return 'bg-rose-500';
}

export const BattleView: React.FC<BattleViewProps> = ({
  battle,
  party,
  bag,
  rules,
  badges,
  zoneEncounterUsed,
  pokedexCaught,
  onUseMove,
  onUseBagItem,
  onSwitchCreature,
  onRun,
}) => {
  const [subMenu, setSubMenu] = useState<SubMenu>(battle.mustSwitch ? 'PARTY' : 'MAIN');

  const activeMenu: SubMenu = battle.mustSwitch ? 'PARTY' : subMenu;

  const playerMon = party[battle.playerIndex];
  const enemyMon = battle.enemyParty[battle.enemyIndex];
  const playerSpecies = SPECIES[playerMon.speciesId];
  const enemySpecies = SPECIES[enemyMon.speciesId];

  const playerHpPct = Math.max(0, Math.min(100, (playerMon.currentHp / playerMon.maxHp) * 100));
  const enemyHpPct = Math.max(0, Math.min(100, (enemyMon.currentHp / enemyMon.maxHp) * 100));
  const levelCap = getActiveLevelCap(badges, rules.levelCaps);

  const encounterUsedInZone = zoneEncounterUsed[battle.zoneId];
  const canThrowBall =
    battle.canCatch &&
    (!rules.firstEncounterOnly || !encounterUsedInZone);

  const itemsLockedInTrainer = battle.kind === 'TRAINER' && rules.noItemsInBattle;

  return (
    <div className="flex flex-col gap-3">
      {/* Battle Arena Frame */}
      <div className="relative overflow-hidden rounded-xl border-2 border-slate-700 bg-gradient-to-b from-[#111C31] via-[#15243D] to-[#0E1929] p-4 shadow-xl">
        {/* Battle Header Strip */}
        <div className="mb-3 flex items-center justify-between border-b border-slate-700/70 pb-2 text-xs text-slate-300">
          <div className="font-semibold">
            {battle.kind === 'TRAINER'
              ? `${battle.trainerTitle} ${battle.trainerName} · ${battle.enemyParty.filter((e) => !e.fainted).length}/${battle.enemyParty.length} Remaining`
              : `Wild Encounter · ${enemySpecies.name}`}
          </div>
          <div className="font-mono-nums text-sky-300">
            Turn {battle.turnNumber} · Cap Lv.{levelCap === 100 ? 'Off' : levelCap}
          </div>
        </div>

        {/* 2-Tier GBC Combat Stage */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end py-2">
          {/* Enemy Status Card (Top-Left on desktop) */}
          <div className="order-2 sm:order-1 rounded-lg border-2 border-slate-300 bg-[#F8FAFC] p-3 text-slate-900 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-bold">{enemyMon.nickname}</span>
                {battle.kind === 'WILD' && pokedexCaught.includes(enemyMon.speciesId) && (
                  <span className="text-[11px] font-bold text-sky-600" title="Species Caught">
                    ●
                  </span>
                )}
              </div>
              <span className="font-mono-nums text-xs font-bold text-slate-700">
                Lv.{enemyMon.level}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-600">
              <span>{enemySpecies.types.join(' / ')}</span>
              {enemyMon.status !== 'NONE' && (
                <>
                  <span>·</span>
                  <span className="font-mono-nums font-bold text-rose-700">
                    {enemyMon.status}
                  </span>
                </>
              )}
            </div>

            <div className="mt-2">
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-200">
                <div
                  className={`h-full transition-all duration-300 ${hpBarColor(enemyHpPct / 100)}`}
                  style={{ width: `${enemyHpPct}%` }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between font-mono-nums text-xs font-semibold text-slate-700">
                <span>HP</span>
                <span>
                  {enemyMon.currentHp}/{enemyMon.maxHp}
                </span>
              </div>
            </div>
          </div>

          {/* Enemy Sprite Platform (Top-Right) */}
          <div className="order-1 sm:order-2 flex flex-col items-center justify-center py-1">
            <div className="relative flex flex-col items-center">
              <CreatureSprite
                speciesId={enemyMon.speciesId}
                size={112}
                facing="left"
                anim={battle.enemyAnim}
                fainted={enemyMon.fainted}
              />
              <div className="-mt-3 h-4 w-32 rounded-full border border-sky-400/20 bg-slate-800/70" />
            </div>
          </div>

          {/* Player Sprite Platform (Bottom-Left) */}
          <div className="order-3 flex flex-col items-center justify-center py-1">
            <div className="relative flex flex-col items-center">
              <CreatureSprite
                speciesId={playerMon.speciesId}
                size={120}
                facing="right"
                anim={battle.playerAnim}
                fainted={playerMon.fainted}
              />
              <div className="-mt-3 h-4 w-36 rounded-full border border-emerald-400/20 bg-slate-800/70" />
            </div>
          </div>

          {/* Player Status Card (Bottom-Right) */}
          <div className="order-4 rounded-lg border-2 border-slate-300 bg-[#F8FAFC] p-3 text-slate-900 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-base font-bold">{playerMon.nickname}</span>
              <span className="font-mono-nums text-xs font-bold text-slate-700">
                Lv.{playerMon.level}
                {rules.levelCaps && playerMon.level >= levelCap ? ' (CAP)' : ''}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-600">
              <span>{playerSpecies.types.join(' / ')}</span>
              {playerMon.status !== 'NONE' && (
                <>
                  <span>·</span>
                  <span className="font-mono-nums font-bold text-rose-700">
                    {playerMon.status}
                  </span>
                </>
              )}
            </div>

            <div className="mt-2">
              <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-300 bg-slate-200">
                <div
                  className={`h-full transition-all duration-300 ${hpBarColor(playerHpPct / 100)}`}
                  style={{ width: `${playerHpPct}%` }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between font-mono-nums text-xs font-semibold text-slate-700">
                <span>HP</span>
                <span>
                  {playerMon.currentHp}/{playerMon.maxHp}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Battle Log */}
        <div className="mt-3 rounded-lg border-2 border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-slate-900">
          <div className="max-h-24 overflow-y-auto space-y-1 text-sm leading-snug">
            {battle.log.slice(-4).map((line, i) => (
              <p
                key={i}
                className={i === battle.log.slice(-4).length - 1 ? 'font-semibold' : 'text-slate-600'}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Command Deck */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/95 p-3">
        {activeMenu === 'MAIN' && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button
              type="button"
              disabled={battle.busy || playerMon.fainted}
              onClick={() => setSubMenu('FIGHT')}
              className="flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-500 disabled:opacity-40 whitespace-nowrap"
            >
              <Swords className="h-4 w-4" />
              Fight
            </button>
            <button
              type="button"
              disabled={battle.busy}
              onClick={() => setSubMenu('BAG')}
              className="flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-amber-500 disabled:opacity-40 whitespace-nowrap"
            >
              <Backpack className="h-4 w-4" />
              Bag
            </button>
            <button
              type="button"
              disabled={battle.busy}
              onClick={() => setSubMenu('PARTY')}
              className="flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-500 disabled:opacity-40 whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" />
              Party
            </button>
            <button
              type="button"
              disabled={battle.busy || battle.kind === 'TRAINER'}
              onClick={onRun}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-bold text-slate-200 transition hover:bg-slate-700 disabled:opacity-35 whitespace-nowrap"
            >
              <Footprints className="h-4 w-4" />
              Run
            </button>
          </div>
        )}

        {activeMenu === 'FIGHT' && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
                Choose a Move for {playerMon.nickname}
              </span>
              <button
                type="button"
                onClick={() => setSubMenu('MAIN')}
                className="text-xs font-semibold text-sky-400 hover:underline"
              >
                Back
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {playerMon.moves.map((slot, idx) => {
                const move = MOVES[slot.moveId];
                if (!move) return null;
                const typeStyle = TYPE_COLORS[move.type];
                const eff =
                  move.category === 'Status'
                    ? 1
                    : getTypeEffectiveness(move.type, enemySpecies.types);
                return (
                  <button
                    type="button"
                    key={slot.moveId}
                    disabled={battle.busy || slot.pp <= 0}
                    onClick={() => {
                      onUseMove(idx);
                      setSubMenu('MAIN');
                    }}
                    className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition hover:brightness-110 disabled:opacity-40 ${typeStyle.bg} ${typeStyle.border}`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-slate-50">
                        {move.name}
                      </span>
                      <span className="font-mono-nums text-xs text-slate-300">
                        PP {slot.pp}/{slot.maxPp}
                      </span>
                    </div>
                    <div className="mt-1 flex w-full items-center justify-between text-[11px] text-slate-300">
                      <span>
                        {move.type} · {move.category} ·{' '}
                        {move.power > 0 ? `Pwr ${move.power}` : 'Status'}
                      </span>
                      {move.category !== 'Status' && eff !== 1 && (
                        <span
                          className={`font-semibold ${
                            eff > 1
                              ? 'text-emerald-300'
                              : eff === 0
                                ? 'text-rose-400'
                                : 'text-amber-300'
                          }`}
                        >
                          {eff}x
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeMenu === 'BAG' && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
                Bag Supplies
                {itemsLockedInTrainer ? ' · Healing disabled in Trainer Battles (Hardcore)' : ''}
              </span>
              <button
                type="button"
                onClick={() => setSubMenu('MAIN')}
                className="text-xs font-semibold text-sky-400 hover:underline"
              >
                Back
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={battle.busy || !canThrowBall || bag.pokeBall <= 0}
                onClick={() => {
                  onUseBagItem('pokeBall');
                  setSubMenu('MAIN');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs transition hover:border-sky-500 disabled:opacity-40"
              >
                <div className="font-semibold text-slate-100">Poké Ball (x{bag.pokeBall})</div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {!battle.canCatch
                    ? 'Trainer battle'
                    : !canThrowBall
                      ? 'Route catch used'
                      : 'Standard catch'}
                </div>
              </button>

              <button
                type="button"
                disabled={battle.busy || !canThrowBall || bag.greatBall <= 0}
                onClick={() => {
                  onUseBagItem('greatBall');
                  setSubMenu('MAIN');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs transition hover:border-sky-500 disabled:opacity-40"
              >
                <div className="font-semibold text-slate-100">Great Ball (x{bag.greatBall})</div>
                <div className="mt-0.5 text-[11px] text-slate-400">1.5x catch rate</div>
              </button>

              <button
                type="button"
                disabled={battle.busy || itemsLockedInTrainer || bag.potion <= 0}
                onClick={() => {
                  onUseBagItem('potion');
                  setSubMenu('MAIN');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs transition hover:border-emerald-500 disabled:opacity-40"
              >
                <div className="font-semibold text-slate-100">Potion (x{bag.potion})</div>
                <div className="mt-0.5 text-[11px] text-slate-400">Restores 20 HP</div>
              </button>

              <button
                type="button"
                disabled={battle.busy || itemsLockedInTrainer || bag.superPotion <= 0}
                onClick={() => {
                  onUseBagItem('superPotion');
                  setSubMenu('MAIN');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs transition hover:border-emerald-500 disabled:opacity-40"
              >
                <div className="font-semibold text-slate-100">Super Potion (x{bag.superPotion})</div>
                <div className="mt-0.5 text-[11px] text-slate-400">Restores 50 HP</div>
              </button>

              <button
                type="button"
                disabled={battle.busy || itemsLockedInTrainer || bag.antidote <= 0}
                onClick={() => {
                  onUseBagItem('antidote');
                  setSubMenu('MAIN');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs transition hover:border-emerald-500 disabled:opacity-40"
              >
                <div className="font-semibold text-slate-100">Antidote (x{bag.antidote})</div>
                <div className="mt-0.5 text-[11px] text-slate-400">Cures Poison</div>
              </button>

              <button
                type="button"
                disabled={battle.busy || itemsLockedInTrainer || bag.paralyzeHeal <= 0}
                onClick={() => {
                  onUseBagItem('paralyzeHeal');
                  setSubMenu('MAIN');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs transition hover:border-emerald-500 disabled:opacity-40"
              >
                <div className="font-semibold text-slate-100">Paralyze Heal (x{bag.paralyzeHeal})</div>
                <div className="mt-0.5 text-[11px] text-slate-400">Cures Paralysis</div>
              </button>
            </div>
          </div>
        )}

        {activeMenu === 'PARTY' && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Shield className="h-3.5 w-3.5 text-sky-400" />
                {battle.mustSwitch
                  ? 'Select next living creature to send out!'
                  : 'Switch Active Party Member'}
              </span>
              {!battle.mustSwitch && (
                <button
                  type="button"
                  onClick={() => setSubMenu('MAIN')}
                  className="text-xs font-semibold text-sky-400 hover:underline"
                >
                  Back
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {party.map((mon, idx) => {
                const sp = SPECIES[mon.speciesId];
                const isCurrent = idx === battle.playerIndex;
                const disabled = battle.busy || mon.fainted || isCurrent;
                return (
                  <button
                    type="button"
                    key={mon.uid}
                    disabled={disabled}
                    onClick={() => {
                      onSwitchCreature(idx);
                      setSubMenu('MAIN');
                    }}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                      mon.fainted
                        ? 'border-rose-900/50 bg-rose-950/20 text-slate-500'
                        : isCurrent
                          ? 'border-sky-500 bg-sky-950/40 text-slate-100'
                          : 'border-slate-700 bg-slate-800 text-slate-100 hover:border-sky-500'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">
                        {mon.nickname}{' '}
                        <span className="font-mono-nums text-slate-400">Lv.{mon.level}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {sp.types.join(' / ')}
                        {mon.fainted ? ' · FALLEN' : mon.status !== 'NONE' ? ` · ${mon.status}` : ''}
                      </div>
                    </div>
                    <div className="font-mono-nums font-semibold">
                      {mon.currentHp}/{mon.maxHp} HP
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
