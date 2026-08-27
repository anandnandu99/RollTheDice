interface PaytableCardProps {
  currentMatches?: number | null;
  betAmount: number;
}

export function PaytableCard({ currentMatches, betAmount }: PaytableCardProps) {
  const tableData = [
    { matches: 0, multiplier: '0×', payoutFactor: 0, chance: '33.5%', desc: 'No match - Bet lost' },
    { matches: 1, multiplier: '0×', payoutFactor: 0, chance: '40.2%', desc: '1 match - No payout' },
    { matches: 2, multiplier: '2×', payoutFactor: 2, chance: '20.1%', desc: 'Double your bet' },
    { matches: 3, multiplier: '3×', payoutFactor: 3, chance: '5.4%', desc: 'Triple your bet' },
    { matches: 4, multiplier: '4×', payoutFactor: 4, chance: '0.8%', desc: 'Quadruple your bet' },
    { matches: 5, multiplier: '5×', payoutFactor: 5, chance: '0.06%', desc: '5x Return' },
    { matches: 6, multiplier: '6×', payoutFactor: 6, chance: '0.002%', desc: 'Grand 6x Jackpots' },
  ];

  return (
    <div
      id="paytable-card"
      className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-xl"
    >
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            Multiplier Paytable
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-400">
          6 Dice Rolled
        </span>
      </div>

      <div className="space-y-1.5">
        {tableData.map((row) => {
          const isActive = currentMatches !== null && currentMatches === row.matches;
          const isWin = row.payoutFactor > 0;
          const calculatedPayout = betAmount * row.payoutFactor;

          return (
            <div
              key={row.matches}
              className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all duration-200 ${
                isActive
                  ? isWin
                    ? 'bg-emerald-500/20 border border-emerald-500/60 text-emerald-300 font-bold shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                    : 'bg-rose-500/20 border border-rose-500/50 text-rose-300 font-bold'
                  : 'bg-slate-950/40 text-slate-300 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[11px] ${
                    isActive
                      ? isWin
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-rose-500 text-white'
                      : isWin
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {row.matches}
                </span>
                <span className="font-medium text-slate-300">
                  {row.matches === 1 ? '1 Match' : `${row.matches} Matches`}
                </span>
              </div>

              <div className="flex items-center gap-3 font-mono">
                <span className="text-[11px] text-slate-500 hidden sm:inline">
                  {row.chance}
                </span>
                <span
                  className={`font-black text-sm px-2 py-0.5 rounded-md ${
                    isWin
                      ? 'text-amber-300 bg-amber-400/10'
                      : 'text-slate-500'
                  }`}
                >
                  {row.multiplier}
                </span>
                <span className="text-slate-400 min-w-14 text-right">
                  {isWin ? (
                    <span className="text-emerald-400 font-bold">
                      ${calculatedPayout.toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-slate-500">$0</span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
