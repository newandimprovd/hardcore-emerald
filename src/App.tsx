import { Download } from 'lucide-react';
import { GbaConsole } from './components/GbaConsole';
import { SpecGuide } from './components/SpecGuide';
import { ROM_BUILD_INFO } from './data/emeraldSpec';

export function App() {
  const handleDownloadRom = () => {
    const a = document.createElement('a');
    a.href = ROM_BUILD_INFO.romUrl;
    a.download = ROM_BUILD_INFO.downloadName;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#090E17] text-slate-100 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-slate-800/90 bg-[#090E17]/95 backdrop-blur px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8">
          <a
            href="#play"
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Hardcore Emerald
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
            <a
              href="#play"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Play ROM
            </a>
            <a
              href="#charms"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Charms
            </a>
            <a
              href="#mechanics"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mechanics
            </a>
            <a
              href="#git"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Git Repo
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadRom}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Download .GBA
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <GbaConsole onDownloadRom={handleDownloadRom} />
        <SpecGuide />
      </main>

      <footer className="border-t border-slate-800/80 px-6 py-6 text-center text-xs text-slate-500">
        Built on pret/pokeemerald · Branch {ROM_BUILD_INFO.branch} · Commit {ROM_BUILD_INFO.commitShort}
      </footer>
    </div>
  );
}

export default App;
