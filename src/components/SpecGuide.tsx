import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  CHARM_SPECS,
  DEFERRED_NOTES,
  MECHANIC_SPECS,
  ROM_BUILD_INFO,
  TYPE_CHART_CHANGES,
} from '../data/emeraldSpec';

const GIT_PUSH_SNIPPET = `cd pokeemerald
git checkout ${ROM_BUILD_INFO.branch}
git remote add personal https://github.com/YOUR_USERNAME/hardcore-emerald.git
git push -u personal ${ROM_BUILD_INFO.branch}`;

export function SpecGuide() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(GIT_PUSH_SNIPPET);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="mt-16 space-y-16">
      {/* 6 Key-Item Charms */}
      <section id="charms" className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            01. Six Hardcore Charms in Hoenn
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            All six passive Key-Item Charms from Claude’s design doc are implemented in C and placed across Hoenn progression milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CHARM_SPECS.map((charm) => (
            <article
              key={charm.id}
              className="rounded-xl border border-slate-800 bg-[#0F1724] p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-base font-bold text-white">{charm.name}</h3>
                <span className="font-mono-nums text-xs font-semibold text-emerald-400">
                  {charm.multiplier}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-200">{charm.effect}</p>
              <p className="mt-2 text-xs text-slate-400">{charm.location}</p>
              <p className="mt-2 border-t border-slate-800/80 pt-2.5 text-xs leading-relaxed text-slate-400">
                {charm.notes}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Core Mechanics & Type Chart */}
      <section id="mechanics" className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              02. Applied Engine & Script Patches
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Compiled natively into the ARM7TDMI binary with agbcc and zero compiler warnings.
            </p>
          </div>

          <div className="divide-y divide-slate-800/90 rounded-xl border border-slate-800 bg-[#0F1724]">
            {MECHANIC_SPECS.map((item) => (
              <div key={item.title} className="p-5">
                <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.summary}</p>
                <p className="mt-2 font-mono-nums text-[11px] text-slate-500">{item.sourceFiles}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              03. Hardcore Type Chart Overrides
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Updated inside gTypeEffectiveness while keeping the 18-slot Gen 3 type table intact.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F1724]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Attacking</th>
                  <th className="px-4 py-3 font-semibold">Defending</th>
                  <th className="px-4 py-3 font-semibold text-right">Mod</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {TYPE_CHART_CHANGES.map((row) => (
                  <tr key={`${row.attacker}-${row.defender}`}>
                    <td className="px-4 py-3 font-medium text-slate-200">{row.attacker}</td>
                    <td className="px-4 py-3 text-slate-300">{row.defender}</td>
                    <td className="px-4 py-3 text-right font-mono-nums font-bold text-emerald-400">
                      {row.multiplier}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Git Branch & Scope Notes */}
      <section id="git" className="grid grid-cols-1 gap-8 border-t border-slate-800/90 pt-12 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-white">
            04. Local Git Branch & Push Instructions
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            All {ROM_BUILD_INFO.filesChanged} modified files are committed on local branch{' '}
            <span className="font-mono-nums text-slate-200">{ROM_BUILD_INFO.branch}</span> at commit{' '}
            <span className="font-mono-nums text-slate-200">{ROM_BUILD_INFO.commitShort}</span> inside{' '}
            <span className="font-mono-nums text-slate-200">pokeemerald/</span>.
          </p>

          <div className="rounded-xl border border-slate-800 bg-[#0B111C] p-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
              <span className="font-mono-nums text-xs text-slate-400">
                SHA-256 · {ROM_BUILD_INFO.sha256.slice(0, 16)}...
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono-nums text-xs leading-relaxed text-slate-200">
              {GIT_PUSH_SNIPPET}
            </pre>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-white">
            05. Emerald Adaptation Scope
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Items intentionally deferred or adapted when moving Claude’s Crystal design onto pret/pokeemerald:
          </p>
          <ul className="space-y-3 rounded-xl border border-slate-800 bg-[#0F1724] p-5 text-xs leading-relaxed text-slate-300">
            {DEFERRED_NOTES.map((note) => (
              <li key={note} className="border-b border-slate-800/70 pb-3 last:border-b-0 last:pb-0">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
