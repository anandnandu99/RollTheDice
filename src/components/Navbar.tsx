import {
  Volume2,
  VolumeX,
  BarChart3,
  HelpCircle,
  Dices,
  Plus,
  RotateCcw,
} from 'lucide-react';

interface NavbarProps {
  balance: number;
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenStats: () => void;
  onOpenRules: () => void;
  onReloadBankroll: () => void;
  onResetGame: () => void;
}

export function Navbar({
  balance,
  soundOn,
  onToggleSound,
  onOpenStats,
  onOpenRules,
  onReloadBankroll,
  onResetGame,
}: NavbarProps) {
  return (
    <header
      id="main-navbar"
      className="sticky top-0 z-40 w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-6 py-2.5 transition-all"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-300 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/20">
            <Dices className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black tracking-tight flex items-center gap-1.5 leading-none">
              <span>6-DICE</span>
              <span className="text-amber-400 font-extrabold">BET</span>
            </h1>
            <span className="text-[10px] text-slate-400 font-medium hidden xs:inline-block leading-tight">
              3D Multiplier Game
            </span>
          </div>
        </div>

        {/* Bankroll Capsule */}
        <div className="flex items-center gap-1 sm:gap-2">
          <div
            id="navbar-bankroll-pill"
            className="flex items-center bg-slate-900 border border-slate-700/80 rounded-full px-3 py-1 shadow-inner gap-2"
          >
            <div className="flex flex-col">
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold leading-none hidden sm:block">
                Chips
              </span>
              <span className="text-xs sm:text-sm font-black font-mono text-emerald-400 leading-tight">
                ${balance.toLocaleString()}
              </span>
            </div>

            {balance === 0 && (
              <button
                id="navbar-reload-btn"
                type="button"
                onClick={onReloadBankroll}
                title="Reload $1,000 (Balance is $0)"
                className="px-2.5 py-0.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] shadow-md transition-transform active:scale-95 cursor-pointer animate-pulse"
              >
                Reload $1,000
              </button>
            )}
          </div>

          {/* Quick Action Navigation Icons */}
          <div className="flex items-center gap-1">
            <button
              id="navbar-sound-btn"
              type="button"
              onClick={onToggleSound}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
              title={soundOn ? 'Mute Audio' : 'Unmute Audio'}
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-slate-200" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            <button
              id="navbar-stats-btn"
              type="button"
              onClick={onOpenStats}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
              title="Statistics"
            >
              <BarChart3 className="w-4 h-4" />
            </button>

            <button
              id="navbar-rules-btn"
              type="button"
              onClick={onOpenRules}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
              title="Game Rules & Payouts"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              id="navbar-reset-btn"
              type="button"
              onClick={onResetGame}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer hidden md:flex"
              title="Reset Game"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
