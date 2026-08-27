import { HelpCircle, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      id="rules-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="rules-modal-content"
        className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-3xl p-6 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="close-rules-btn"
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">How to Play 6-Dice Bet</h2>
            <p className="text-xs text-slate-400">Rules, Betting Rules, and Multiplier Schedule</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-300">
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
            <h3 className="font-bold text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-xs flex items-center justify-center font-bold">1</span>
              Choose Your Target Number
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed pl-7">
              Pick one single number between <strong>1 and 6</strong> that you predict will appear across the 6 rolled dice.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
            <h3 className="font-bold text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-xs flex items-center justify-center font-bold">2</span>
              Place Your Bet
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed pl-7">
              Select chip presets ($10, $25, $50, $100, $250, $500) or enter a custom amount up to your current balance.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
            <h3 className="font-bold text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-xs flex items-center justify-center font-bold">3</span>
              Roll 6 Dice & Multiplier Payouts
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed pl-7 mb-2">
              All 6 dice are rolled simultaneously. The payout multiplier is calculated strictly based on how many dice landed on your chosen number:
            </p>
            <div className="pl-7 grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span>0 Hits:</span>
                <span className="text-rose-400 font-bold">0× (Bet Lost)</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span>1 Hit:</span>
                <span className="text-rose-400 font-bold">0× (Bet Lost)</span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between text-emerald-300">
                <span>2 Hits:</span>
                <span className="font-bold text-amber-300">2× Payout</span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between text-emerald-300">
                <span>3 Hits:</span>
                <span className="font-bold text-amber-300">3× Payout</span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between text-emerald-300">
                <span>4 Hits:</span>
                <span className="font-bold text-amber-300">4× Payout</span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between text-emerald-300">
                <span>5 Hits:</span>
                <span className="font-bold text-amber-300">5× Payout</span>
              </div>
              <div className="col-span-2 p-2 rounded-xl bg-amber-950/40 border border-amber-500/60 flex items-center justify-between text-amber-300">
                <span className="font-bold">6 Hits (All Match!):</span>
                <span className="font-bold text-amber-200">6× Jackpot</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              If you ever run out of chips, click the <strong>"Reload $1,000"</strong> button at any time to replenish your virtual bankroll.
            </span>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            Got It, Let's Play!
          </button>
        </div>
      </div>
    </div>
  );
}
