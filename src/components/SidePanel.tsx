import React, { useState } from 'react';
import {
  Archive,
  Award,
  BookOpen,
  Heart,
  ShoppingBag,
  Skull,
  Users,
} from 'lucide-react';
import { MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { GYM_PROGRESSION, ZONES, getActiveLevelCap } from '../data/zones';
import { BagItems, CreatureInstance, SaveState } from '../types/game';
import { CreatureSprite } from './CreatureSprite';

interface SidePanelProps {
  save: SaveState;
  inBattle: boolean;
  onMakeLead: (index: number) => void;
  onUseFieldPotion: (index: number, kind: 'potion' | 'superPotion') => void;
  onSwapFromBox: (boxIndex: number) => void;
  onMoveToBox: (partyIndex: number) => void;
  onBuyItem: (item: keyof BagItems, cost: number) => void;
}

type TabKey = 'PARTY' | 'MART' | 'BOX' | 'MEMORIAL' | 'DEX';

export const SidePanel: React.FC<SidePanelProps> = ({
  save,
  inBattle,
  onMakeLead,
  onUseFieldPotion,
  onSwapFromBox,
  onMoveToBox,
  onBuyItem,
}) => {
  const [tab, setTab] = useState<TabKey>('PARTY');
  const zone = ZONES[save.zoneId];
  const canManageBox = !inBattle && (zone.isTown || zone.id === 'ilex_edge');
  const levelCap = getActiveLevelCap(save.badges, save.rules.levelCaps);

  return (
    <aside className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
      {/* Badges & Money Summary */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Award className="h-3.5 w-3.5 text-sky-400" />
            Johto Badges ({save.badges.length}/4)
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
            {GYM_PROGRESSION.map((gym) => {
              const earned = save.badges.includes(gym.badgeId);
              return (
                <span
                  key={gym.badgeId}
                  title={`${gym.badgeName} (${gym.leaderName} · Cap ${gym.levelCap})`}
                  className={`rounded px-1.5 py-0.5 font-mono-nums ${
                    earned
                      ? 'bg-sky-500/20 text-sky-300 font-semibold'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {gym.badgeName.split(' ')[0]}
                </span>
              );
            })}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono-nums text-sm font-bold text-amber-300">
            ₽{save.money.toLocaleString()}
          </div>
          <div className="font-mono-nums text-[11px] text-slate-400">
            Cap: Lv.{levelCap === 100 ? 'Off' : levelCap}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-5 gap-1 rounded-lg bg-slate-950 p-1">
        <button
          type="button"
          onClick={() => setTab('PARTY')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold transition whitespace-nowrap ${
            tab === 'PARTY' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="h-3 w-3" />
          Party
        </button>
        <button
          type="button"
          onClick={() => setTab('MART')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold transition whitespace-nowrap ${
            tab === 'MART' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShoppingBag className="h-3 w-3" />
          Mart
        </button>
        <button
          type="button"
          onClick={() => setTab('BOX')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold transition whitespace-nowrap ${
            tab === 'BOX' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Archive className="h-3 w-3" />
          PC ({save.storageBox.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('MEMORIAL')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold transition whitespace-nowrap ${
            tab === 'MEMORIAL' ? 'bg-slate-800 text-rose-300' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Skull className="h-3 w-3" />
          ({save.memorialBox.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('DEX')}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold transition whitespace-nowrap ${
            tab === 'DEX' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="h-3 w-3" />
          Dex
        </button>
      </div>

      {/* Tab Content */}
      <div className="max-h-[460px] overflow-y-auto pr-0.5 space-y-2">
        {tab === 'PARTY' && (
          <>
            {save.party.map((mon: CreatureInstance, idx: number) => {
              const sp = SPECIES[mon.speciesId];
              const pct = Math.max(0, Math.min(100, (mon.currentHp / mon.maxHp) * 100));
              const needsHeal = !mon.fainted && mon.currentHp < mon.maxHp;

              return (
                <div
                  key={mon.uid}
                  className={`rounded-lg border p-2.5 ${
                    mon.fainted
                      ? 'border-rose-900/50 bg-rose-950/20 opacity-65'
                      : idx === 0
                        ? 'border-sky-500/50 bg-slate-800/80'
                        : 'border-slate-800 bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <CreatureSprite speciesId={mon.speciesId} size={42} fainted={mon.fainted} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-sm font-bold text-slate-100">
                          {mon.nickname}
                        </span>
                        <span className="font-mono-nums text-xs font-semibold text-sky-300">
                          Lv.{mon.level}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{sp.types.join(' / ')}</span>
                        <span className="font-mono-nums">
                          {mon.currentHp}/{mon.maxHp} HP
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          className={`h-full ${
                            pct > 50 ? 'bg-emerald-500' : pct > 22 ? 'bg-amber-400' : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Moves summary */}
                  <div className="mt-2 flex flex-wrap gap-1 text-[10px] text-slate-400">
                    {mon.moves.map((m) => (
                      <span key={m.moveId} className="rounded bg-slate-900 px-1.5 py-0.5">
                        {MOVES[m.moveId]?.name ?? m.moveId}
                      </span>
                    ))}
                  </div>

                  {/* Party Actions */}
                  {!inBattle && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {idx !== 0 && !mon.fainted && (
                        <button
                          type="button"
                          onClick={() => onMakeLead(idx)}
                          className="rounded bg-slate-700 px-2 py-1 text-[11px] font-medium text-slate-100 hover:bg-slate-600"
                        >
                          Make Lead
                        </button>
                      )}
                      {needsHeal && save.bag.potion > 0 && (
                        <button
                          type="button"
                          onClick={() => onUseFieldPotion(idx, 'potion')}
                          className="inline-flex items-center gap-1 rounded bg-emerald-700/80 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-600"
                        >
                          <Heart className="h-3 w-3" />
                          Potion ({save.bag.potion})
                        </button>
                      )}
                      {needsHeal && save.bag.superPotion > 0 && (
                        <button
                          type="button"
                          onClick={() => onUseFieldPotion(idx, 'superPotion')}
                          className="inline-flex items-center gap-1 rounded bg-emerald-700/80 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-600"
                        >
                          Super ({save.bag.superPotion})
                        </button>
                      )}
                      {canManageBox && save.party.filter((p) => !p.fainted).length > 1 && (
                        <button
                          type="button"
                          onClick={() => onMoveToBox(idx)}
                          className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                        >
                          Deposit
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {tab === 'MART' && (
          <div className="space-y-2">
            <p className="text-xs text-slate-400">
              {canManageBox
                ? 'Supply Mart open. Stock up before entering Gyms.'
                : 'Visit New Bark, Cherrygrove, or Ilex Trail to shop.'}
            </p>
            {(
              [
                { key: 'pokeBall', name: 'Poké Ball', desc: 'Catches wild creatures', price: 200 },
                { key: 'greatBall', name: 'Great Ball', desc: '1.5x catch modifier', price: 600 },
                { key: 'potion', name: 'Potion', desc: 'Restores 20 HP', price: 300 },
                { key: 'superPotion', name: 'Super Potion', desc: 'Restores 50 HP', price: 700 },
                { key: 'antidote', name: 'Antidote', desc: 'Cures Poison', price: 100 },
                { key: 'paralyzeHeal', name: 'Paralyze Heal', desc: 'Cures Paralysis', price: 200 },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/50 px-3 py-2"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-100">
                    {item.name} ·{' '}
                    <span className="font-mono-nums text-slate-400">Own {save.bag[item.key]}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{item.desc}</div>
                </div>
                <button
                  type="button"
                  disabled={!canManageBox || save.money < item.price}
                  onClick={() => onBuyItem(item.key, item.price)}
                  className="rounded-md bg-sky-600 px-2.5 py-1.5 font-mono-nums text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-40 whitespace-nowrap"
                >
                  ₽{item.price}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'BOX' && (
          <div className="space-y-2">
            <p className="text-xs text-slate-400">
              {canManageBox
                ? 'PC Storage Box ready. Withdraw up to 6 party members.'
                : 'Return to a Town or Ilex Field PC to withdraw.'}
            </p>
            {save.storageBox.length === 0 ? (
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 text-center text-xs text-slate-500">
                PC Storage Box is empty.
              </div>
            ) : (
              save.storageBox.map((mon, idx) => (
                <div
                  key={mon.uid}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/50 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <CreatureSprite speciesId={mon.speciesId} size={34} />
                    <div>
                      <div className="text-xs font-semibold text-slate-100">
                        {mon.nickname} <span className="font-mono-nums text-sky-300">Lv.{mon.level}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">Met at {mon.caughtZone}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canManageBox || save.party.length >= 6}
                    onClick={() => onSwapFromBox(idx)}
                    className="rounded bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-500 disabled:opacity-40"
                  >
                    Withdraw
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'MEMORIAL' && (
          <div className="space-y-2">
            <p className="text-xs text-slate-400">
              Fallen allies lost under Hardcore Permadeath rules.
            </p>
            {save.memorialBox.length === 0 ? (
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 text-center text-xs text-slate-500">
                No fallen allies yet. Stay sharp!
              </div>
            ) : (
              save.memorialBox.map((mon) => (
                <div
                  key={mon.uid}
                  className="flex items-center gap-2.5 rounded-lg border border-rose-900/40 bg-rose-950/20 px-3 py-2"
                >
                  <CreatureSprite speciesId={mon.speciesId} size={34} fainted />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-rose-200">
                      {mon.nickname} · Lv.{mon.level}
                    </div>
                    <div className="truncate text-[11px] text-rose-300/70">
                      {mon.faintedReason || 'Fell in Hardcore combat'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'DEX' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-1">
              <span>Seen: {save.pokedexSeen.length}</span>
              <span>Caught: {save.pokedexCaught.length}</span>
            </div>
            {Object.values(SPECIES)
              .sort((a, b) => a.dexNumber - b.dexNumber)
              .map((sp) => {
                const seen = save.pokedexSeen.includes(sp.id);
                const caught = save.pokedexCaught.includes(sp.id);
                return (
                  <div
                    key={sp.id}
                    className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-800/40 px-2.5 py-1.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-nums text-slate-500">
                        #{String(sp.dexNumber).padStart(3, '0')}
                      </span>
                      <span className={seen ? 'font-semibold text-slate-100' : 'text-slate-600'}>
                        {seen ? sp.name : '???'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {caught ? 'Caught' : seen ? 'Seen' : '—'}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </aside>
  );
};
