import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  X,
  RotateCw,
  Coins,
  TrendingUp,
  AlertCircle,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface RollModalData {
  isOpen: boolean;
  type: 'win' | 'loss';
  targetNumber: number;
  betAmount: number;
  matches: number;
  multiplier: number;
  payout: number;
  profit: number;
  dice: [number, number, number, number, number, number];
  balance: number;
}

interface WinLossModalProps {
  data: RollModalData | null;
  onClose: () => void;
  onRollAgain: () => void;
  onDoubleAndRoll: () => void;
  onReloadBankroll: () => void;
  autoShowPopups: boolean;
  onToggleAutoShow: (val: boolean) => void;
}

export function WinLossModal({
  data,
  onClose,
  onRollAgain,
  onDoubleAndRoll,
  onReloadBankroll,
  autoShowPopups,
  onToggleAutoShow,
}: WinLossModalProps) {
  useEffect(() => {
    if (data?.isOpen && data.type === 'win') {
      const count = data.matches >= 4 ? 140 : 80;
      confetti({
        particleCount: count,
        spread: data.matches >= 4 ? 90 : 60,
        origin: { y: 0.55 },
        colors: ['#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#a78bfa'],
      });
    }
  }, [data]);

  if (!data || !data.isOpen) return null;

  const isWin = data.type === 'win';
  const canDouble = data.balance >= data.betAmount * 2;
  const isOutOfChips = data.balance <= 0;

  // Title header text by match count
  const getWinTitle = (m: number) => {
    switch (m) {
      case 6:
        return 'GRAND JACKPOT!';
      case 5:
        return 'MEGA 5× WIN!';
      case 4:
        return 'HUGE 4× WIN!';
      case 3:
        return 'SUPER 3× WIN!';
      case 2:
        return 'DOUBLE 2× WIN!';
      default:
        return 'YOU WON!';
    }
  };

  return (
    <AnimatePresence>
      <div
        id="win-loss-modal-backdrop"
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          id="win-loss-modal-card"
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 10 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 relative overflow-hidden text-slate-100 ${
            isWin
              ? 'bg-gradient-to-b from-slate-900 via-emerald-950/70 to-slate-950 border-amber-400/50 shadow-[0_0_50px_rgba(251,191,36,0.25)]'
              : 'bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-rose-900/50 shadow-[0_0_40px_rgba(244,63,94,0.15)]'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top ambient glow */}
          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 rounded-full blur-3xl pointer-events-none ${
              isWin ? 'bg-amber-400/20' : 'bg-rose-500/10'
            }`}
          />

          {/* Close button */}
          <button
            id="close-win-loss-modal-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Result Icon & Header */}
          <div className="flex flex-col items-center text-center mt-2 mb-5 relative z-10">
            <div
              className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-3 shadow-lg ${
                isWin
                  ? 'bg-gradient-to-tr from-amber-400 to-amber-200 text-slate-950 shadow-amber-500/30 ring-4 ring-amber-400/20'
                  : 'bg-slate-800 border border-slate-700 text-rose-400'
              }`}
            >
              {isWin ? (
                <Trophy className="w-9 h-9 stroke-[2.2] animate-bounce" />
              ) : (
                <AlertCircle className="w-8 h-8 stroke-[2]" />
              )}
            </div>

            <span
              className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border mb-1.5 ${
                isWin
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {isWin ? `${data.multiplier}× Multiplier Hit` : 'No Payout (0×)'}
            </span>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {isWin ? getWinTitle(data.matches) : 'Better Luck Next Roll!'}
            </h2>

            <p className="text-xs text-slate-300 mt-1 max-w-xs leading-relaxed">
              {isWin ? (
                <span>
                  <strong>{data.matches} of 6 dice</strong> matched your target number{' '}
                  <strong className="text-amber-300 font-mono">#{data.targetNumber}</strong>!
                </span>
              ) : data.matches === 1 ? (
                <span>
                  Only <strong>1 die matched #{data.targetNumber}</strong>. (A payout requires{' '}
                  <strong className="text-amber-300">2 or more matches</strong>).
                </span>
              ) : (
                <span>
                  <strong>0 dice matched #{data.targetNumber}</strong> this roll.
                </span>
              )}
            </p>
          </div>

          {/* Dice Results Ribbon */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-3 mb-5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-2">
              <span>Dice Roll Results:</span>
              <span className="text-amber-300">
                Target: #{data.targetNumber}
              </span>
            </div>
            <div className="flex items-center justify-center gap-2">
              {data.dice.map((dieVal, i) => {
                const match = dieVal === data.targetNumber;
                return (
                  <div
                    key={i}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-sm border transition-all ${
                      match
                        ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.6)] scale-110'
                        : 'bg-slate-800/90 border-slate-700 text-slate-300'
                    }`}
                  >
                    {dieVal}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 mb-5 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-slate-400 font-sans">
                <Coins className="w-3.5 h-3.5" /> Wager Placed:
              </span>
              <span>${data.betAmount.toLocaleString()}</span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 text-slate-400 font-sans">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Multiplier:
              </span>
              <span className="font-bold text-amber-300">{data.multiplier}×</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="flex items-center gap-1.5 text-slate-200 font-sans font-bold">
                {isWin ? 'Total Return:' : 'Amount Lost:'}
              </span>
              {isWin ? (
                <span className="text-emerald-400 font-black text-base">
                  +${data.payout.toLocaleString()}
                </span>
              ) : (
                <span className="text-rose-400 font-bold text-sm">
                  -${data.betAmount.toLocaleString()}
                </span>
              )}
            </div>

            {isWin && (
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span className="font-sans flex items-center gap-1 text-emerald-400">
                  <TrendingUp className="w-3 h-3" /> Net Profit:
                </span>
                <span className="text-emerald-300 font-bold">+${data.profit.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            {isOutOfChips ? (
              <button
                id="modal-reload-btn"
                type="button"
                onClick={() => {
                  onReloadBankroll();
                  onClose();
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:brightness-110 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Reload $1,000 Bankroll</span>
              </button>
            ) : (
              <>
                <button
                  id="modal-roll-again-btn"
                  type="button"
                  onClick={() => {
                    onClose();
                    onRollAgain();
                  }}
                  className={`w-full py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    isWin
                      ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 hover:brightness-110 shadow-lg shadow-amber-500/20'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-700/20'
                  }`}
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Roll Again (Bet ${data.betAmount.toLocaleString()})</span>
                </button>

                {isWin && canDouble && (
                  <button
                    id="modal-double-roll-btn"
                    type="button"
                    onClick={() => {
                      onClose();
                      onDoubleAndRoll();
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-amber-400/30"
                  >
                    <span>Double Bet & Roll (${(data.betAmount * 2).toLocaleString()})</span>
                  </button>
                )}
              </>
            )}

            <button
              id="modal-dismiss-btn"
              type="button"
              onClick={onClose}
              className="w-full py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer text-center"
            >
              Continue Playing
            </button>
          </div>

          {/* Footer Preference Toggle */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Show popups after every roll</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="toggle-popup-pref"
                type="checkbox"
                checked={autoShowPopups}
                onChange={(e) => onToggleAutoShow(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
