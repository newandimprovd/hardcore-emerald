import { useCallback, useEffect, useRef, useState } from 'react';
import { Emulator, KEYS } from '@evenfall/gba';
import {
  BookmarkCheck,
  Download,
  FolderOpen,
  Pause,
  Play,
  RotateCcw,
  Save,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ROM_BUILD_INFO } from '../data/emeraldSpec';
import { blitBgr555ToImageData } from '../utils/bgr555';
import { loadBinaryBlob, saveBinaryBlob } from '../utils/storage';

type EmulatorPhase = 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'ERROR';

interface GbaConsoleProps {
  onDownloadRom: () => void;
}

const KEY_BINDINGS: Record<string, number> = {
  ArrowUp: KEYS.up,
  KeyW: KEYS.up,
  ArrowDown: KEYS.down,
  KeyS: KEYS.down,
  ArrowLeft: KEYS.left,
  KeyA: KEYS.left,
  ArrowRight: KEYS.right,
  KeyD: KEYS.right,
  KeyZ: KEYS.a,
  KeyJ: KEYS.a,
  KeyX: KEYS.b,
  KeyK: KEYS.b,
  Enter: KEYS.start,
  ShiftLeft: KEYS.select,
  ShiftRight: KEYS.select,
  Backspace: KEYS.select,
  KeyQ: KEYS.l,
  KeyE: KEYS.r,
};

export function GbaConsole({ onDownloadRom }: GbaConsoleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const emulatorRef = useRef<Emulator | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);
  const keyMaskRef = useRef<number>(0);
  const activePointersRef = useRef<Map<number, number>>(new Map());
  const romHashRef = useRef<string>('hardcore_emerald');
  const speedRef = useRef<number>(1);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const savInputRef = useRef<HTMLInputElement | null>(null);

  const [phase, setPhase] = useState<EmulatorPhase>('IDLE');
  const [romLabel, setRomLabel] = useState<string>('Hardcore Emerald (compiled .gba)');
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [muted, setMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.75);
  const [hasSavedState, setHasSavedState] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>('Click Start Game to boot the 16 MB GBA cartridge.');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    speedRef.current = speed;
    if (workletRef.current) {
      workletRef.current.port.postMessage({ speed });
    }
    if (emulatorRef.current && (phase === 'PLAYING' || phase === 'PAUSED')) {
      emulatorRef.current.setSpeed(speed).catch(() => {});
    }
  }, [speed, phase]);

  useEffect(() => {
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setValueAtTime(muted ? 0 : volume, audioCtxRef.current.currentTime);
    }
  }, [muted, volume]);

  const flushSramSave = useCallback(async () => {
    const emu = emulatorRef.current;
    if (!emu) return;
    try {
      const saveBytes = await emu.exportSave();
      if (saveBytes && saveBytes.length > 0) {
        await saveBinaryBlob(`sram_${romHashRef.current}`, saveBytes);
      }
    } catch {
      // Ignore save export failure during teardown
    }
  }, []);

  // Periodic SRAM auto-save while playing
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      void flushSramSave();
    }, 6000);
    return () => window.clearInterval(id);
  }, [phase, flushSramSave]);

  // Dispose on unmount
  useEffect(() => {
    return () => {
      void flushSramSave();
      emulatorRef.current?.terminate();
      emulatorRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [flushSramSave]);

  const ensureAudioPipeline = useCallback(async (): Promise<number> => {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      await ctx.audioWorklet.addModule('/evenfall-audio-worklet.js');
      const worklet = new AudioWorkletNode(ctx, 'evenfall-audio', {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      });
      const gain = ctx.createGain();
      gain.gain.value = muted ? 0 : volume;
      worklet.connect(gain);
      gain.connect(ctx.destination);
      audioCtxRef.current = ctx;
      workletRef.current = worklet;
      gainRef.current = gain;
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    return audioCtxRef.current.sampleRate;
  }, [muted, volume]);

  const bootRomBytes = useCallback(
    async (romBytes: Uint8Array, label: string, overrideSave?: Uint8Array) => {
      setPhase('LOADING');
      setErrorMessage(null);
      setNotice(`Loading ${label}...`);

      try {
        const sampleRate = await ensureAudioPipeline();

        if (emulatorRef.current) {
          await flushSramSave();
          emulatorRef.current.terminate();
          emulatorRef.current = null;
        }

        const emu = await Emulator.create({ diagnosticsIntervalMs: 250 });
        emulatorRef.current = emu;

        emu.addEventListener('frame', (ev) => {
          const { pixels, audio } = ev.detail;
          const canvas = canvasRef.current;
          if (canvas && pixels && pixels.length === 240 * 160) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              if (!imageDataRef.current) {
                imageDataRef.current = ctx.createImageData(240, 160);
              }
              blitBgr555ToImageData(pixels, imageDataRef.current);
              ctx.putImageData(imageDataRef.current, 0, 0);
            }
          }
          if (audio && audio.length > 0 && workletRef.current) {
            const copy = new Int16Array(audio);
            workletRef.current.port.postMessage(
              { samples: copy, speed: speedRef.current },
              [copy.buffer]
            );
          }
          emu.recyclePresentation(pixels, audio);
        });

        emu.addEventListener('error', (ev) => {
          setErrorMessage(ev.detail.message || 'Emulator worker error');
          setPhase('ERROR');
        });

        // Probe first to learn ROM hash or pass known save
        let savedBytes = overrideSave ?? (await loadBinaryBlob(`sram_${romHashRef.current}`));
        const snap = await emu.load(romBytes, {
          saveType: 'flash128',
          rtc: true,
          sampleRate,
          ...(savedBytes ? { save: savedBytes } : {}),
        });
        romHashRef.current = snap.romHash || 'hardcore_emerald';

        // If the ROM hash differed from initial fallback, check if a matching SRAM exists
        if (!overrideSave && snap.romHash) {
          const exactSave = await loadBinaryBlob(`sram_${snap.romHash}`);
          if (exactSave && exactSave.length > 0 && !savedBytes) {
            await emu.resetWithSave(exactSave);
          }
        }

        const existingState = await loadBinaryBlob(`state_${romHashRef.current}`);
        setHasSavedState(Boolean(existingState));

        await emu.setSpeed(speedRef.current);
        await emu.play();
        setRomLabel(label);
        setPhase('PLAYING');
        setNotice('Running with Flash 128K + RTC · Save in-game or use Quick Save.');
        consoleRef.current?.focus();
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Failed to start GBA core');
        setPhase('ERROR');
      }
    },
    [ensureAudioPipeline, flushSramSave]
  );

  const handleStartDefaultRom = useCallback(async () => {
    if (phase === 'PAUSED' && emulatorRef.current) {
      await ensureAudioPipeline();
      await emulatorRef.current.play();
      setPhase('PLAYING');
      setNotice('Resumed.');
      consoleRef.current?.focus();
      return;
    }
    setPhase('LOADING');
    setNotice('Fetching Hardcore Emerald (16.0 MB)...');
    try {
      const resp = await fetch(ROM_BUILD_INFO.romUrl);
      if (!resp.ok) {
        throw new Error(`ROM fetch failed (${resp.status})`);
      }
      const buffer = new Uint8Array(await resp.arrayBuffer());
      await bootRomBytes(buffer, 'Hardcore Emerald (compiled .gba)');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to fetch ROM');
      setPhase('ERROR');
    }
  }, [bootRomBytes, ensureAudioPipeline, phase]);

  const handleTogglePause = useCallback(async () => {
    const emu = emulatorRef.current;
    if (!emu) return;
    if (phase === 'PLAYING') {
      await emu.pause();
      await flushSramSave();
      workletRef.current?.port.postMessage({ clear: true });
      setPhase('PAUSED');
      setNotice('Paused · Cartridge SRAM synced to browser storage.');
    } else if (phase === 'PAUSED') {
      await ensureAudioPipeline();
      await emu.play();
      setPhase('PLAYING');
      setNotice('Playing.');
      consoleRef.current?.focus();
    }
  }, [ensureAudioPipeline, flushSramSave, phase]);

  const handleReset = useCallback(async () => {
    const emu = emulatorRef.current;
    if (!emu) return;
    workletRef.current?.port.postMessage({ clear: true });
    await emu.reset();
    if (phase === 'PAUSED') {
      await emu.play();
      setPhase('PLAYING');
    }
    setNotice('Console reset.');
    consoleRef.current?.focus();
  }, [phase]);

  const handleQuickSaveState = useCallback(async () => {
    const emu = emulatorRef.current;
    if (!emu) return;
    try {
      const stateBytes = await emu.saveState();
      await saveBinaryBlob(`state_${romHashRef.current}`, stateBytes);
      await flushSramSave();
      setHasSavedState(true);
      setNotice(`Quick State saved (${Math.round(stateBytes.byteLength / 1024)} KB).`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save state failed');
    }
  }, [flushSramSave]);

  const handleQuickLoadState = useCallback(async () => {
    const emu = emulatorRef.current;
    if (!emu) return;
    try {
      const stateBytes = await loadBinaryBlob(`state_${romHashRef.current}`);
      if (!stateBytes) {
        setNotice('No Quick State found yet.');
        return;
      }
      workletRef.current?.port.postMessage({ clear: true });
      await emu.loadState(stateBytes);
      setNotice('Quick State loaded.');
      consoleRef.current?.focus();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Load state failed');
    }
  }, []);

  const handleExportSav = useCallback(async () => {
    const emu = emulatorRef.current;
    let bytes: Uint8Array | null = null;
    if (emu) {
      bytes = await emu.exportSave();
      await saveBinaryBlob(`sram_${romHashRef.current}`, bytes);
    } else {
      bytes = await loadBinaryBlob(`sram_${romHashRef.current}`);
    }
    if (!bytes || bytes.length === 0) {
      setNotice('No in-game SRAM save found yet.');
      return;
    }
    const copy = new Uint8Array(bytes);
    const blob = new Blob([copy], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hardcore-emerald.sav';
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Exported 128 KB cartridge save (.sav).');
  }, []);

  const handleImportSav = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const bytes = new Uint8Array(await file.arrayBuffer());
      await saveBinaryBlob(`sram_${romHashRef.current}`, bytes);
      if (emulatorRef.current) {
        workletRef.current?.port.postMessage({ clear: true });
        await emulatorRef.current.resetWithSave(bytes);
        setPhase('PLAYING');
        setNotice(`Imported ${file.name} and rebooted cartridge.`);
      } else {
        setNotice(`Stored ${file.name} for next boot.`);
      }
    },
    []
  );

  const handleCustomRomFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      const bytes = new Uint8Array(await file.arrayBuffer());
      await bootRomBytes(bytes, file.name);
    },
    [bootRomBytes]
  );

  const syncKeys = useCallback((mask: number) => {
    keyMaskRef.current = mask;
    if (emulatorRef.current) {
      emulatorRef.current.setKeys(mask).catch(() => {});
    }
  }, []);

  // Keyboard listener scoped cleanly when playing
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const bit = KEY_BINDINGS[e.code];
      if (!bit) return;
      e.preventDefault();
      if ((keyMaskRef.current & bit) === 0) {
        syncKeys(keyMaskRef.current | bit);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const bit = KEY_BINDINGS[e.code];
      if (!bit) return;
      e.preventDefault();
      if ((keyMaskRef.current & bit) !== 0) {
        syncKeys(keyMaskRef.current & ~bit);
      }
    };

    const onBlur = () => {
      activePointersRef.current.clear();
      syncKeys(0);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      syncKeys(0);
    };
  }, [phase, syncKeys]);

  const recomputePointerKeys = useCallback(
    (keyboardMask: number) => {
      let combined = keyboardMask;
      for (const bit of activePointersRef.current.values()) {
        combined |= bit;
      }
      if (emulatorRef.current) {
        emulatorRef.current.setKeys(combined).catch(() => {});
      }
    },
    []
  );

  const pressVirtualButton = (bit: number) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    activePointersRef.current.set(e.pointerId, bit);
    recomputePointerKeys(keyMaskRef.current);
  };

  const releaseVirtualButton = (e: React.PointerEvent) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.delete(e.pointerId);
    recomputePointerKeys(keyMaskRef.current);
  };

  return (
    <section id="play" className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      {/* Main GBA Viewport Column */}
      <div
        ref={consoleRef}
        tabIndex={0}
        className="rounded-2xl border border-slate-800 bg-[#0F1724] p-4 sm:p-6 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        {/* Screen Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              Hardcore Emerald
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              {romLabel} · {phase === 'PLAYING' ? `Playing ${speed}×` : phase === 'PAUSED' ? 'Paused' : phase === 'LOADING' ? 'Booting' : 'Ready'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {phase === 'IDLE' || phase === 'ERROR' ? (
              <button
                type="button"
                onClick={handleStartDefaultRom}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                Start Game
              </button>
            ) : (
              <button
                type="button"
                onClick={handleTogglePause}
                disabled={phase === 'LOADING'}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {phase === 'PLAYING' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {phase === 'PLAYING' ? 'Pause' : 'Resume'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
              className={`rounded-lg border px-3 py-2 font-mono-nums text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                speed === 2
                  ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {speed}× Speed
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={phase === 'IDLE' || phase === 'LOADING'}
              aria-label="Reset console"
              className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3:2 GBA LCD Screen */}
        <div className="relative mx-auto aspect-[3/2] w-full max-w-[720px] overflow-hidden rounded-xl border border-slate-700/80 bg-black">
          <canvas
            ref={canvasRef}
            width={240}
            height={160}
            onClick={() => consoleRef.current?.focus()}
            className="h-full w-full block cursor-pointer [image-rendering:pixelated]"
          />

          {phase === 'IDLE' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B12]/90 px-6 text-center">
              <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Pokeemerald · Hardcore Edition
              </p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                Built from pret/pokeemerald with Physical/Special split, 6 Charms, trainer death loot, and paid PokéCenters.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleStartDefaultRom}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
                >
                  <Play className="h-4 w-4" />
                  Start Game
                </button>
                <button
                  type="button"
                  onClick={onDownloadRom}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  Download .GBA
                </button>
              </div>
            </div>
          )}

          {phase === 'LOADING' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80">
              <p className="font-mono-nums text-sm font-medium text-emerald-300">Booting cartridge...</p>
            </div>
          )}

          {phase === 'ERROR' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 px-6 text-center">
              <p className="text-sm font-semibold text-rose-400">Emulator Error</p>
              <p className="mt-1 max-w-md text-xs text-slate-300">{errorMessage}</p>
              <button
                type="button"
                onClick={handleStartDefaultRom}
                className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Retry Boot
              </button>
            </div>
          )}
        </div>

        {/* Status Line + Audio Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/90 pt-4">
          <p className="text-xs text-slate-400">{notice}</p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              aria-label="Audio volume"
              onChange={(e) => {
                setMuted(false);
                setVolume(Number(e.target.value));
              }}
              className="h-1.5 w-24 accent-emerald-500"
            />
          </div>
        </div>

        {/* On-Screen Touch / Click GBA Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-t border-slate-800/90 pt-4">
          {/* D-Pad */}
          <div className="grid grid-cols-3 gap-1.5 w-36 select-none touch-none">
            <div />
            <button
              type="button"
              onPointerDown={pressVirtualButton(KEYS.up)}
              onPointerUp={releaseVirtualButton}
              onPointerLeave={releaseVirtualButton}
              onPointerCancel={releaseVirtualButton}
              className="flex h-11 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 active:bg-emerald-600"
              aria-label="D-Pad Up"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={pressVirtualButton(KEYS.left)}
              onPointerUp={releaseVirtualButton}
              onPointerLeave={releaseVirtualButton}
              onPointerCancel={releaseVirtualButton}
              className="flex h-11 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 active:bg-emerald-600"
              aria-label="D-Pad Left"
            >
              ◀
            </button>
            <div className="flex h-11 items-center justify-center rounded-md bg-slate-950/80 text-[10px] text-slate-500">
              PAD
            </div>
            <button
              type="button"
              onPointerDown={pressVirtualButton(KEYS.right)}
              onPointerUp={releaseVirtualButton}
              onPointerLeave={releaseVirtualButton}
              onPointerCancel={releaseVirtualButton}
              className="flex h-11 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 active:bg-emerald-600"
              aria-label="D-Pad Right"
            >
              ▶
            </button>
            <div />
            <button
              type="button"
              onPointerDown={pressVirtualButton(KEYS.down)}
              onPointerUp={releaseVirtualButton}
              onPointerLeave={releaseVirtualButton}
              onPointerCancel={releaseVirtualButton}
              className="flex h-11 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 active:bg-emerald-600"
              aria-label="D-Pad Down"
            >
              ▼
            </button>
            <div />
          </div>

          {/* Center Start / Select + L / R */}
          <div className="flex flex-col items-center gap-2.5 select-none touch-none">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={pressVirtualButton(KEYS.l)}
                onPointerUp={releaseVirtualButton}
                onPointerLeave={releaseVirtualButton}
                onPointerCancel={releaseVirtualButton}
                className="h-10 min-w-[54px] rounded-md border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-300 active:bg-emerald-600 active:text-white"
              >
                L
              </button>
              <button
                type="button"
                onPointerDown={pressVirtualButton(KEYS.r)}
                onPointerUp={releaseVirtualButton}
                onPointerLeave={releaseVirtualButton}
                onPointerCancel={releaseVirtualButton}
                className="h-10 min-w-[54px] rounded-md border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-300 active:bg-emerald-600 active:text-white"
              >
                R
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={pressVirtualButton(KEYS.select)}
                onPointerUp={releaseVirtualButton}
                onPointerLeave={releaseVirtualButton}
                onPointerCancel={releaseVirtualButton}
                className="h-10 rounded-md border border-slate-700 bg-slate-900 px-3 text-[11px] font-semibold text-slate-300 active:bg-emerald-600 active:text-white"
              >
                Select
              </button>
              <button
                type="button"
                onPointerDown={pressVirtualButton(KEYS.start)}
                onPointerUp={releaseVirtualButton}
                onPointerLeave={releaseVirtualButton}
                onPointerCancel={releaseVirtualButton}
                className="h-10 rounded-md border border-slate-700 bg-slate-900 px-3 text-[11px] font-semibold text-slate-300 active:bg-emerald-600 active:text-white"
              >
                Start
              </button>
            </div>
          </div>

          {/* B / A Face Buttons */}
          <div className="flex items-center gap-3 select-none touch-none">
            <button
              type="button"
              onPointerDown={pressVirtualButton(KEYS.b)}
              onPointerUp={releaseVirtualButton}
              onPointerLeave={releaseVirtualButton}
              onPointerCancel={releaseVirtualButton}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-900 font-display text-sm font-bold text-slate-100 active:bg-emerald-600"
            >
              B
            </button>
            <button
              type="button"
              onPointerDown={pressVirtualButton(KEYS.a)}
              onPointerUp={releaseVirtualButton}
              onPointerLeave={releaseVirtualButton}
              onPointerCancel={releaseVirtualButton}
              className="flex h-12 w-12 -translate-y-2 items-center justify-center rounded-full border border-emerald-500/60 bg-emerald-950/80 font-display text-sm font-bold text-emerald-200 active:bg-emerald-600 active:text-white"
            >
              A
            </button>
          </div>
        </div>
      </div>

      {/* Right Rail: Save Management, Controls, & Cartridge Metadata */}
      <aside className="space-y-6 rounded-2xl border border-slate-800 bg-[#0F1724] p-5">
        <div>
          <h2 className="font-display text-base font-bold text-white">Save & Cartridge</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            In-game saves use Flash 128K + RTC and sync automatically to your browser.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleQuickSaveState}
              disabled={phase !== 'PLAYING' && phase !== 'PAUSED'}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              Save State
            </button>
            <button
              type="button"
              onClick={handleQuickLoadState}
              disabled={!hasSavedState || (phase !== 'PLAYING' && phase !== 'PAUSED')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              Load State
            </button>
            <button
              type="button"
              onClick={handleExportSav}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export .sav
            </button>
            <button
              type="button"
              onClick={() => savInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .sav
            </button>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-900 whitespace-nowrap"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Load Local .gba File
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".gba,.zip"
            className="hidden"
            onChange={(e) => {
              void handleCustomRomFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <input
            ref={savInputRef}
            type="file"
            accept=".sav"
            className="hidden"
            onChange={(e) => {
              void handleImportSav(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        <div className="border-t border-slate-800 pt-4">
          <h3 className="font-display text-sm font-bold text-white">Keyboard Mapping</h3>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <dt className="text-slate-400">D-Pad</dt>
              <dd className="font-mono-nums font-medium">Arrows / WASD</dd>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <dt className="text-slate-400">A Button</dt>
              <dd className="font-mono-nums font-medium">Z / J</dd>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <dt className="text-slate-400">B Button</dt>
              <dd className="font-mono-nums font-medium">X / K</dd>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <dt className="text-slate-400">Start / Select</dt>
              <dd className="font-mono-nums font-medium">Enter / Shift</dd>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <dt className="text-slate-400">L / R Bumpers</dt>
              <dd className="font-mono-nums font-medium">Q / E</dd>
            </div>
          </dl>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <h3 className="font-display text-sm font-bold text-white">ROM Details</h3>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">Header Title</dt>
              <dd className="font-mono-nums text-slate-200">{ROM_BUILD_INFO.title}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">Game Code</dt>
              <dd className="font-mono-nums text-slate-200">{ROM_BUILD_INFO.gameCode}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">Cartridge Size</dt>
              <dd className="font-mono-nums text-slate-200">{ROM_BUILD_INFO.sizeLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">Git Branch</dt>
              <dd className="font-mono-nums text-emerald-300">{ROM_BUILD_INFO.branch}</dd>
            </div>
          </dl>
        </div>
      </aside>
    </section>
  );
}
