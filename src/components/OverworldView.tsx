import React, { useEffect } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  HeartPulse,
  MapPin,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ZONES, getActiveLevelCap } from '../data/zones';
import { SaveState, TileType, ZoneId } from '../types/game';

interface OverworldViewProps {
  save: SaveState;
  message: string;
  onMove: (dx: number, dy: number) => void;
  onInteract: () => void;
  onQuickTravel: (zoneId: ZoneId) => void;
  onTriggerWildSearch: () => void;
  onHealParty: () => void;
}

const TILE_STYLE: Record<TileType, string> = {
  void: 'bg-slate-950',
  grass_ground: 'bg-[#2C6B43]',
  path: 'bg-[#C8B282]',
  tall_grass: 'bg-[#1D5433]',
  tree: 'bg-[#133A23]',
  wall: 'bg-[#334155]',
  water: 'bg-[#0284C7]',
  heal: 'bg-rose-950/90',
  pc: 'bg-sky-950/90',
  sign: 'bg-[#C8B282]',
  warp: 'bg-[#475569]',
  gym_floor: 'bg-[#1E293B]',
  gym_statue: 'bg-[#0F172A]',
};

export const OverworldView: React.FC<OverworldViewProps> = ({
  save,
  message,
  onMove,
  onInteract,
  onQuickTravel,
  onTriggerWildSearch,
  onHealParty,
}) => {
  const zone = ZONES[save.zoneId];
  const levelCap = getActiveLevelCap(save.badges, save.rules.levelCaps);
  const livingCount = save.party.filter((p) => !p.fainted).length;
  const encounterStatus = save.zoneEncounterUsed[zone.id];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (['ArrowUp', 'w', 'W'].includes(e.key)) {
        e.preventDefault();
        onMove(0, -1);
      } else if (['ArrowDown', 's', 'S'].includes(e.key)) {
        e.preventDefault();
        onMove(0, 1);
      } else if (['ArrowLeft', 'a', 'A'].includes(e.key)) {
        e.preventDefault();
        onMove(-1, 0);
      } else if (['ArrowRight', 'd', 'D'].includes(e.key)) {
        e.preventDefault();
        onMove(1, 0);
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        onInteract();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onMove, onInteract]);

  const unlockedTravelZones: { id: ZoneId; label: string; req: number }[] = [
    { id: 'new_bark', label: 'New Bark', req: 0 },
    { id: 'route_29', label: 'Route 29', req: 0 },
    { id: 'cherrygrove', label: 'Cherrygrove', req: 0 },
    { id: 'route_30', label: 'Route 30', req: 0 },
    { id: 'violet_gym', label: 'Violet Gym', req: 0 },
    { id: 'ilex_edge', label: 'Ilex Trail', req: 1 },
    { id: 'azalea_gym', label: 'Azalea Gym', req: 1 },
    { id: 'goldenrod_gym', label: 'Goldenrod Gym', req: 2 },
    { id: 'ecruteak_gym', label: 'Ecruteak Gym', req: 3 },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Zone Banner & Quick Travel Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
              {zone.name}
            </h2>
            <span className="text-xs text-slate-400">· {zone.subtitle}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="font-mono-nums text-sky-300">
              Active Cap: Lv.{levelCap === 100 ? 'None' : levelCap}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">
              Badges: {save.badges.length}/4
            </span>
            {zone.isWildZone && save.rules.firstEncounterOnly && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    encounterStatus
                      ? 'text-amber-300'
                      : 'text-emerald-300 font-medium'
                  }
                >
                  Nuzlocke Encounter:{' '}
                  {encounterStatus === 'CAUGHT'
                    ? 'Caught'
                    : encounterStatus === 'MISSED'
                      ? 'Used'
                      : 'Available'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {zone.isWildZone && (
            <button
              type="button"
              onClick={onTriggerWildSearch}
              disabled={livingCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-40 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Search Tall Grass
            </button>
          )}
          {(zone.isTown || zone.id === 'ilex_edge') && (
            <button
              type="button"
              onClick={onHealParty}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-500 whitespace-nowrap"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              Heal Living Party
            </button>
          )}
        </div>
      </div>

      {/* Main GBC Overworld Grid */}
      <div className="relative overflow-hidden rounded-xl border border-slate-700/80 bg-[#0A111D] p-3 shadow-lg">
        <div
          className="mx-auto grid gap-0.5 rounded-lg border-2 border-slate-700 bg-slate-950 p-1"
          style={{
            gridTemplateColumns: `repeat(${zone.width}, minmax(0, 1fr))`,
            maxWidth: '672px',
          }}
          role="grid"
          aria-label={`${zone.name} map`}
        >
          {zone.tiles.map((row, y) =>
            row.map((tile, x) => {
              const isPlayer = save.playerX === x && save.playerY === y;
              const npc = zone.npcs.find((n) => n.x === x && n.y === y);
              const warp = zone.warps.find((w) => w.x === x && w.y === y);
              const sign = zone.signs.find((s) => s.x === x && s.y === y);
              const defeated = npc ? save.defeatedTrainers.includes(npc.id) : false;

              return (
                <button
                  type="button"
                  key={`${x}-${y}`}
                  onClick={() => {
                    const dx = x - save.playerX;
                    const dy = y - save.playerY;
                    if (Math.abs(dx) + Math.abs(dy) === 1) {
                      if (npc) {
                        onMove(dx, dy);
                      } else {
                        onMove(dx, dy);
                      }
                    } else if (dx === 0 && dy === 0) {
                      onInteract();
                    }
                  }}
                  title={
                    npc
                      ? `${npc.title} ${npc.name}`
                      : warp
                        ? warp.label
                        : sign
                          ? sign.title
                          : tile
                  }
                  className={`relative aspect-square w-full overflow-hidden rounded-[3px] transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-sky-400 ${TILE_STYLE[tile]}`}
                >
                  {/* Tile graphics */}
                  {tile === 'tree' && (
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="h-3/4 w-3/4 rounded-full border border-emerald-950 bg-[#1B5E34] shadow-inner" />
                    </div>
                  )}
                  {tile === 'tall_grass' && (
                    <div className="flex h-full w-full items-end justify-around px-1 pb-1">
                      <span className="h-3/5 w-1 rounded-t bg-emerald-300/70" />
                      <span className="h-4/5 w-1 rounded-t bg-emerald-400/80" />
                      <span className="h-3/5 w-1 rounded-t bg-emerald-300/70" />
                    </div>
                  )}
                  {tile === 'water' && (
                    <div className="flex h-full w-full items-center justify-center opacity-60">
                      <div className="h-0.5 w-3/5 rounded bg-sky-200" />
                    </div>
                  )}
                  {tile === 'wall' && (
                    <div className="h-full w-full border border-slate-600/60 bg-gradient-to-b from-slate-600/50 to-slate-800/80" />
                  )}
                  {tile === 'gym_statue' && (
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="h-3/5 w-3/5 rounded-sm border border-sky-400/50 bg-sky-500/20" />
                    </div>
                  )}
                  {tile === 'heal' && (
                    <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-rose-200">
                      H
                    </div>
                  )}
                  {tile === 'pc' && (
                    <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-sky-200">
                      PC
                    </div>
                  )}
                  {tile === 'sign' && (
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="h-3/5 w-3/5 rounded-sm border border-amber-950 bg-amber-700 text-[9px] font-bold text-amber-100 flex items-center justify-center">
                        ?
                      </div>
                    </div>
                  )}
                  {warp && (
                    <div className="flex h-full w-full items-center justify-center">
                      <div className="h-2.5 w-2.5 rotate-45 border border-sky-300 bg-sky-400/60" />
                    </div>
                  )}

                  {/* NPC Sprite */}
                  {npc && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div
                        className={`flex h-4/5 w-4/5 flex-col items-center justify-center rounded-md border-2 ${
                          npc.isGymLeader
                            ? defeated
                              ? 'border-slate-500 bg-slate-700/80'
                              : 'border-amber-300 bg-amber-600'
                            : defeated
                              ? 'border-slate-500 bg-slate-700/80'
                              : 'border-rose-300 bg-rose-600'
                        }`}
                      >
                        <span className="text-[10px] font-extrabold leading-none text-white">
                          {npc.isGymLeader ? '★' : '!'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Player Sprite */}
                  {isPlayer && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-4/5 w-4/5 flex-col items-center justify-center rounded-md border-2 border-white bg-sky-500 shadow-md">
                        <div className="h-1.5 w-3 rounded-t-sm bg-rose-500" />
                        <div className="mt-0.5 flex gap-1">
                          <span className="h-1 w-1 rounded-full bg-slate-950" />
                          <span className="h-1 w-1 rounded-full bg-slate-950" />
                        </div>
                      </div>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Classic GBC Dialog Box + Controls Row */}
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto] items-center">
          <div className="min-h-[68px] rounded-lg border-2 border-slate-300 bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium leading-relaxed text-slate-900 shadow-inner">
            {message}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {/* Compact D-Pad */}
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button
                type="button"
                onClick={() => onMove(0, -1)}
                aria-label="Move Up"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 active:translate-y-0.5"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => onMove(-1, 0)}
                aria-label="Move Left"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 active:translate-y-0.5"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onMove(0, 1)}
                aria-label="Move Down"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 active:translate-y-0.5"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onMove(1, 0)}
                aria-label="Move Right"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 active:translate-y-0.5"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onInteract}
              className="flex h-12 px-4 items-center justify-center rounded-lg border border-sky-400/50 bg-sky-600 text-xs font-bold tracking-wide text-white shadow hover:bg-sky-500 active:translate-y-0.5 whitespace-nowrap"
            >
              Interact (Space)
            </button>
          </div>
        </div>
      </div>

      {/* Johto Fly / Quick Travel Strip */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
            <Compass className="h-3.5 w-3.5 text-sky-400" />
            Johto Fast Travel
          </span>
          <span>Use WASD / Arrows to walk, or jump directly to unlocked zones</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {unlockedTravelZones.map((item) => {
            const locked = save.badges.length < item.req;
            const active = save.zoneId === item.id;
            return (
              <button
                type="button"
                key={item.id}
                disabled={locked}
                onClick={() => onQuickTravel(item.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white'
                    : locked
                      ? 'border border-slate-800 bg-slate-950/60 text-slate-600 cursor-not-allowed'
                      : 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-500/60 hover:text-white'
                }`}
              >
                {item.label}
                {locked ? ` (${item.req}B)` : ''}
              </button>
            );
          })}
        </div>
        {livingCount === 0 && (
          <div className="mt-2 flex items-center gap-2 text-xs text-rose-400">
            <ShieldAlert className="h-4 w-4" />
            No living creatures in active party.
          </div>
        )}
      </div>
    </div>
  );
};
