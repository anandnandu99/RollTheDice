import { GameStats } from '../types';
import { BarChart3, X, Trophy, Coins, Target } from 'lucide-react';

interface GameStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
}

export function GameStatsModal({ isOpen, onClose, stats }: GameStatsModalProps) {
  if (!isOpen) return null;

  const winRate = stats.totalRolls > 0 ? ((stats.wins / stats.totalRolls) * 100).toFixed(1) : '0.0';
  const totalMatchesRecorded = Object.values(stats.matchDistribution).reduce((a, b) => a + b, 0);

  return (
    <div
      id="stats-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="stats-modal-content"
        className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="close-stats-btn"
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Game Statistics</h2>
            <p className="text-xs text-slate-400">Live session roll performance and hit metrics</p>
          </div>
        </div>

        {/* Primary Metric Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-2xl">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
              <Target className="w-3.5 h-3.5 text-blue-400" />
              <span>Total Rolls</span>
            </div>
            <p className="text-xl font-bold font-mono text-slate-100">{stats.totalRolls}</p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-2xl">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Win Rate</span>
            </div>
            <p className="text-xl font-bold font-mono text-amber-300">{winRate}%</p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-2xl">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
              <Coins className="w-3.5 h-3.5 text-emerald-400" />
              <span>Net Profit</span>
            </div>
            <p
              className={`text-xl font-bold font-mono ${
                stats.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {stats.netProfit >= 0 ? `+$${stats.netProfit.toLocaleString()}` : `-$${Math.abs(stats.netProfit).toLocaleString()}`}
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-2xl">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
              <Trophy className="w-3.5 h-3.5 text-purple-400" />
              <span>Biggest Win</span>
            </div>
            <p className="text-xl font-bold font-mono text-purple-300">
              ${stats.biggestWin.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Match Count Distribution Chart */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center justify-between">
            <span>Hit Distribution</span>
            <span className="text-[11px] font-normal text-slate-500">
              Count of exact matching dice per roll
            </span>
          </h3>

          <div className="space-y-2.5">
            {([0, 1, 2, 3, 4, 5, 6] as const).map((matchNum) => {
              const count = stats.matchDistribution[matchNum] || 0;
              const pct = totalMatchesRecorded > 0 ? (count / totalMatchesRecorded) * 100 : 0;
              const isWinTier = matchNum >= 2;

              return (
                <div key={matchNum} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="flex items-center gap-1.5 font-medium text-slate-300">
                      <span
                        className={`w-4 h-4 rounded text-[10px] flex items-center justify-center font-bold ${
                          isWinTier ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {matchNum}
                      </span>
                      <span>
                        {matchNum === 1 ? '1 Match (0x)' : `${matchNum} Matches (${matchNum === 0 ? '0x' : `${matchNum}x`})`}
                      </span>
                    </span>
                    <span className="text-slate-400">
                      {count} times <span className="text-slate-500 font-normal">({pct.toFixed(1)}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isWinTier ? 'bg-gradient-to-r from-amber-500 to-amber-300' : 'bg-slate-600'
                      }`}
                      style={{ width: `${Math.max(pct, count > 0 ? 3 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
