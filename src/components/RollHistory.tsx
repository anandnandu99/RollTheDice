import { RollResult } from '../types';
import { Trash2, History, TrendingUp, TrendingDown } from 'lucide-react';

interface RollHistoryProps {
  history: RollResult[];
  onClear: () => void;
}

export function RollHistory({ history, onClear }: RollHistoryProps) {
  if (history.length === 0) {
    return (
      <div
        id="roll-history"
        className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 text-center shadow-xl"
      >
        <div className="flex items-center justify-center gap-2 text-slate-400 mb-2">
          <History className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Roll History</h3>
        </div>
        <p className="text-xs text-slate-500 py-6">
          No rolls yet. Choose your target number, place your bet, and roll the 6 dice!
        </p>
      </div>
    );
  }

  return (
    <div
      id="roll-history"
      className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-xl flex flex-col"
    >
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            Recent Rolls ({history.length})
          </h3>
        </div>
        <button
          id="clear-history-btn"
          onClick={onClear}
          type="button"
          className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-slate-800/60"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>

      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {history.map((item) => {
          const isWin = item.netProfit > 0;
          return (
            <div
              key={item.id}
              className={`p-2.5 rounded-xl border transition-all text-xs ${
                isWin
                  ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
                  : 'bg-slate-950/50 border-slate-800/80 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-200">
                    Bet on #{item.targetNumber}
                  </span>
                  <span className="text-slate-500 font-mono">
                    (${item.betAmount})
                  </span>
                </div>
                <div className="flex items-center gap-1 font-mono font-bold">
                  {isWin ? (
                    <span className="text-emerald-400 flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      +${item.netProfit.toLocaleString()} ({item.multiplier}×)
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-0.5">
                      <TrendingDown className="w-3.5 h-3.5" />
                      -${item.betAmount.toLocaleString()} (0×)
                    </span>
                  )}
                </div>
              </div>

              {/* Mini Dice View */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                <div className="flex items-center gap-1">
                  {item.dice.map((d, i) => {
                    const match = d === item.targetNumber;
                    return (
                      <span
                        key={i}
                        className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[10px] font-mono border ${
                          match
                            ? 'bg-amber-400 border-amber-300 text-slate-950 shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                            : 'bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  {item.matches === 1 ? '1 hit' : `${item.matches} hits`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
