import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Dices,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  History,
  Table,
  BarChart2,
  Layers,
  PlusCircle,
} from 'lucide-react';
import { RollResult, GameStats, ChipValue } from './types';
import { Navbar } from './components/Navbar';
import { DiceView } from './components/DiceView';
import { Chip } from './components/Chip';
import { PaytableCard } from './components/PaytableCard';
import { RollHistory } from './components/RollHistory';
import { GameStatsModal } from './components/GameStatsModal';
import { RulesModal } from './components/RulesModal';
import { WinLossModal, RollModalData } from './components/WinLossModal';
import {
  playDiceRollSound,
  playDiceImpactSound,
  playWinSound,
  playLossSound,
  playChipSound,
  setSoundEnabled,
} from './utils/audio';

const INITIAL_BALANCE = 1000;
const CHIP_PRESETS: ChipValue[] = [10, 25, 50, 100, 250, 500];

type MobileTab = 'play' | 'paytable' | 'history';

export default function App() {
  // Game State
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem('dice_balance');
    return saved !== null ? Number(saved) : INITIAL_BALANCE;
  });

  const [selectedTarget, setSelectedTarget] = useState<number>(1);
  const [betAmount, setBetAmount] = useState<number>(50);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollCount, setRollCount] = useState<number>(0);
  const [diceValues, setDiceValues] = useState<[number, number, number, number, number, number]>([
    1, 2, 3, 4, 5, 6,
  ]);
  const [currentMatches, setCurrentMatches] = useState<number | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>('play');

  const [lastRollOutcome, setLastRollOutcome] = useState<{
    matches: number;
    multiplier: number;
    payout: number;
    profit: number;
    message: string;
    type: 'win' | 'loss' | 'idle';
  }>({
    matches: 0,
    multiplier: 0,
    payout: 0,
    profit: 0,
    message: 'Select a number (1-6), set your bet, and roll 6 dice!',
    type: 'idle',
  });

  // History & Statistics
  const [history, setHistory] = useState<RollResult[]>(() => {
    try {
      const saved = localStorage.getItem('dice_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem('dice_stats');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      totalRolls: 0,
      totalWagered: 0,
      totalPayout: 0,
      netProfit: 0,
      wins: 0,
      losses: 0,
      biggestWin: 0,
      matchDistribution: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    };
  });

  // Modals & Preferences
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [rollModalData, setRollModalData] = useState<RollModalData | null>(null);
  const [autoShowPopups, setAutoShowPopups] = useState<boolean>(() => {
    const saved = localStorage.getItem('dice_auto_popups');
    return saved !== null ? saved === 'true' : true;
  });
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [customBetInput, setCustomBetInput] = useState<string>('50');

  // Persistence
  useEffect(() => {
    localStorage.setItem('dice_balance', balance.toString());
  }, [balance]);

  useEffect(() => {
    localStorage.setItem('dice_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('dice_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('dice_auto_popups', autoShowPopups.toString());
  }, [autoShowPopups]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleReloadBankroll = () => {
    if (balance > 0) return;
    playChipSound();
    setBalance(INITIAL_BALANCE);
    setBetAmount(50);
    setCustomBetInput('50');
    setLastRollOutcome({
      matches: 0,
      multiplier: 0,
      payout: 0,
      profit: 0,
      message: 'Reloaded $1,000 bankroll (out of chips). Good luck!',
      type: 'idle',
    });
  };

  const handleResetGame = () => {
    if (window.confirm('Reset bankroll to $1,000 and clear history?')) {
      setBalance(INITIAL_BALANCE);
      setHistory([]);
      setStats({
        totalRolls: 0,
        totalWagered: 0,
        totalPayout: 0,
        netProfit: 0,
        wins: 0,
        losses: 0,
        biggestWin: 0,
        matchDistribution: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      });
      setLastRollOutcome({
        matches: 0,
        multiplier: 0,
        payout: 0,
        profit: 0,
        message: 'Game reset. Ready for your next roll!',
        type: 'idle',
      });
    }
  };

  const handleChipClick = (val: number) => {
    setBetAmount((prev) => {
      const next = prev + val;
      const capped = Math.min(next, balance > 0 ? balance : val);
      setCustomBetInput(capped.toString());
      return capped;
    });
  };

  const handleSetBet = (amount: number) => {
    playChipSound();
    const valid = Math.max(1, Math.min(amount, balance));
    setBetAmount(valid);
    setCustomBetInput(valid.toString());
  };

  const handleCustomBetChange = (valStr: string) => {
    setCustomBetInput(valStr);
    const num = parseInt(valStr, 10);
    if (!isNaN(num) && num > 0) {
      setBetAmount(Math.min(num, Math.max(1, balance)));
    }
  };

  // Roll Execution
  const rollIntervalRef = useRef<number | null>(null);

  const executeRoll = useCallback((overrideBet?: number) => {
    if (isRolling) return;

    const currentWager = overrideBet !== undefined ? overrideBet : betAmount;
    if (currentWager <= 0) return;
    if (balance < currentWager) {
      setLastRollOutcome({
        matches: 0,
        multiplier: 0,
        payout: 0,
        profit: 0,
        message: 'Insufficient balance! Lower bet or reload bankroll.',
        type: 'idle',
      });
      return;
    }

    setIsRolling(true);
    setRollCount((prev) => prev + 1);
    setCurrentMatches(null);

    // Deduct bet immediately
    setBalance((prev) => prev - currentWager);
    playDiceRollSound();

    const rollDuration = 1200;

    rollIntervalRef.current = window.setInterval(() => {
      setDiceValues([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ]);
    }, 70);

    setTimeout(() => {
      if (rollIntervalRef.current) {
        clearInterval(rollIntervalRef.current);
      }

      // Generate Final 6 Dice
      const finalDice: [number, number, number, number, number, number] = [
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ];

      setDiceValues(finalDice);
      playDiceImpactSound();

      // Count exact matches with selected target number
      const matchCount = finalDice.filter((val) => val === selectedTarget).length;
      setCurrentMatches(matchCount);

      // Payout multiplier: 2+ matches pay matchCount x
      let multiplier = 0;
      if (matchCount >= 2) {
        multiplier = matchCount;
      }

      const payout = currentWager * multiplier;
      const netProfit = payout - currentWager;
      const newBalance = balance - currentWager + payout;

      setBalance(newBalance);
      setIsRolling(false);

      const rollResult: RollResult = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: Date.now(),
        betAmount: currentWager,
        targetNumber: selectedTarget,
        dice: finalDice,
        matches: matchCount,
        multiplier,
        payout,
        netProfit,
        balanceAfter: newBalance,
      };

      setHistory((prev) => [rollResult, ...prev.slice(0, 49)]);

      setStats((prev) => {
        const nextDist = { ...prev.matchDistribution };
        const key = Math.min(6, Math.max(0, matchCount)) as keyof typeof nextDist;
        nextDist[key] = (nextDist[key] || 0) + 1;

        return {
          totalRolls: prev.totalRolls + 1,
          totalWagered: prev.totalWagered + currentWager,
          totalPayout: prev.totalPayout + payout,
          netProfit: prev.netProfit + netProfit,
          wins: prev.wins + (multiplier > 0 ? 1 : 0),
          losses: prev.losses + (multiplier === 0 ? 1 : 0),
          biggestWin: Math.max(prev.biggestWin, payout),
          matchDistribution: nextDist,
        };
      });

      const modalPayload: RollModalData = {
        isOpen: true,
        type: multiplier >= 2 ? 'win' : 'loss',
        targetNumber: selectedTarget,
        betAmount: currentWager,
        matches: matchCount,
        multiplier,
        payout,
        profit: netProfit,
        dice: finalDice,
        balance: newBalance,
      };

      if (multiplier >= 2) {
        playWinSound(multiplier);
        const winMessage =
          matchCount === 6
            ? `JACKPOT! All 6 matched #${selectedTarget}! Won $${payout.toLocaleString()} (${multiplier}×)`
            : `WINNER! ${matchCount} dice matched #${selectedTarget}! Won $${payout.toLocaleString()} (${multiplier}×)`;

        setLastRollOutcome({
          matches: matchCount,
          multiplier,
          payout,
          profit: netProfit,
          message: winMessage,
          type: 'win',
        });
      } else {
        playLossSound();
        const lossMessage =
          matchCount === 1
            ? `1 match on #${selectedTarget} - No payout (need 2+). Lost $${currentWager.toLocaleString()}.`
            : `0 matches on #${selectedTarget}. Lost $${currentWager.toLocaleString()}.`;

        setLastRollOutcome({
          matches: matchCount,
          multiplier: 0,
          payout: 0,
          profit: -currentWager,
          message: lossMessage,
          type: 'loss',
        });
      }

      if (autoShowPopups) {
        setRollModalData(modalPayload);
      }
    }, rollDuration);
  }, [isRolling, betAmount, balance, selectedTarget, autoShowPopups]);

  // Spacebar to roll
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !isRolling &&
        !rollModalData?.isOpen &&
        !showStatsModal &&
        !showRulesModal &&
        balance >= betAmount &&
        !(e.target instanceof HTMLInputElement)
      ) {
        e.preventDefault();
        executeRoll();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [executeRoll, isRolling, balance, betAmount, rollModalData, showStatsModal, showRulesModal]);

  const handleDoubleAndRoll = () => {
    const doubled = Math.min(balance, betAmount * 2);
    setBetAmount(doubled);
    setCustomBetInput(doubled.toString());
    setTimeout(() => {
      executeRoll(doubled);
    }, 150);
  };

  const handleReopenLastPopup = () => {
    if (history.length === 0) return;
    const latest = history[0];
    setRollModalData({
      isOpen: true,
      type: latest.multiplier >= 2 ? 'win' : 'loss',
      targetNumber: latest.targetNumber,
      betAmount: latest.betAmount,
      matches: latest.matches,
      multiplier: latest.multiplier,
      payout: latest.payout,
      profit: latest.netProfit,
      dice: latest.dice,
      balance: latest.balanceAfter,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-400 selection:text-slate-950 font-sans antialiased pb-12 lg:pb-0">
      {/* Top Navbar */}
      <Navbar
        balance={balance}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onOpenStats={() => setShowStatsModal(true)}
        onOpenRules={() => setShowRulesModal(true)}
        onReloadBankroll={handleReloadBankroll}
        onResetGame={handleResetGame}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-5 lg:p-6 flex flex-col gap-4 sm:gap-6">
        {/* Felt Dice Table Section */}
        <section
          id="dice-felt-table"
          className="relative bg-gradient-to-b from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-800/40 sm:border-2 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-[0_12px_36px_rgba(0,0,0,0.7)] flex flex-col items-center justify-between overflow-hidden"
        >
          {/* Subtle Ambient Background Decor */}
          <div className="absolute inset-2 sm:inset-3 rounded-xl sm:rounded-2xl border border-dashed border-emerald-500/15 pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

          {/* Outcome Banner */}
          <div className="w-full flex flex-col items-center z-10 mb-2">
            <button
              id="outcome-status-banner"
              type="button"
              onClick={handleReopenLastPopup}
              className={`w-full sm:w-auto px-3 sm:px-5 py-2 rounded-xl sm:rounded-full border transition-all text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                lastRollOutcome.type === 'win'
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.25)]'
                  : lastRollOutcome.type === 'loss'
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  : 'bg-slate-900/90 border-slate-800 text-slate-300'
              }`}
            >
              {lastRollOutcome.type === 'win' ? (
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
              ) : lastRollOutcome.type === 'loss' ? (
                <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 shrink-0" />
              ) : (
                <Dices className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
              )}
              <span className="truncate">
                {isRolling ? 'Rolling 6 3D dice across the felt...' : lastRollOutcome.message}
              </span>
              {history.length > 0 && !isRolling && (
                <span className="text-[10px] font-mono bg-slate-800/80 px-1.5 py-0.5 rounded text-slate-300 border border-slate-700 hidden sm:inline">
                  Popup
                </span>
              )}
            </button>
          </div>

          {/* 6 3D Dice Display - Responsive 3x2 on mobile, 6 in row on larger screens */}
          <div className="w-full py-3 sm:py-6 grid grid-cols-3 sm:flex sm:justify-center items-center gap-1 sm:gap-4 md:gap-6 z-10">
            {diceValues.map((val, idx) => {
              const isMatch = !isRolling && currentMatches !== null && val === selectedTarget;
              return (
                <DiceView
                  key={idx}
                  index={idx}
                  value={val}
                  isRolling={isRolling}
                  isMatch={isMatch}
                  rollTriggerCount={rollCount}
                />
              );
            })}
          </div>

          {/* Live Bet & Target Status Bar */}
          <div className="z-10 w-full sm:w-auto flex items-center justify-around sm:justify-center gap-2 sm:gap-4 text-xs text-slate-300 bg-slate-950/85 backdrop-blur-md border border-slate-800/90 px-3 sm:px-5 py-2 rounded-xl shadow-lg mt-1">
            <div>
              <span className="text-slate-400">Target:</span>
              <strong className="text-amber-400 font-mono text-sm ml-1">
                #{selectedTarget}
              </strong>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">Bet:</span>
              <strong className="text-emerald-400 font-mono text-sm ml-1">
                ${betAmount.toLocaleString()}
              </strong>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">Min 2× Win:</span>
              <strong className="text-slate-200 font-mono text-sm ml-1">
                ${(betAmount * 2).toLocaleString()}
              </strong>
            </div>
          </div>
        </section>

        {/* Mobile View Tab Switcher (Visible on Mobile/Tablet < lg) */}
        <div className="lg:hidden flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1">
          <button
            type="button"
            onClick={() => setActiveMobileTab('play')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMobileTab === 'play'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Bet & Roll</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMobileTab('paytable')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMobileTab === 'paytable'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Paytable</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMobileTab('history')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMobileTab === 'history'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>History ({history.length})</span>
          </button>
        </div>

        {/* Controls & Tables Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Main Betting Console (Col 7 on Desktop, Active tab on mobile) */}
          <div
            className={`lg:col-span-7 flex flex-col gap-4 sm:gap-5 ${
              activeMobileTab !== 'play' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Step 1: Target Number Selection */}
            <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-xl">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  Pick Target Number
                </h2>
                <span className="text-[11px] text-slate-400 font-medium">1 choice per roll</span>
              </div>

              {/* 6 Target Numbers Touch Grid */}
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                {[1, 2, 3, 4, 5, 6].map((num) => {
                  const isSelected = selectedTarget === num;
                  return (
                    <button
                      key={num}
                      id={`target-num-${num}`}
                      type="button"
                      disabled={isRolling}
                      onClick={() => {
                        playChipSound();
                        setSelectedTarget(num);
                      }}
                      className={`min-h-[50px] sm:min-h-[58px] rounded-xl sm:rounded-2xl font-black text-xl sm:text-2xl font-mono flex flex-col items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-50 active:scale-95 ${
                        isSelected
                          ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.4)] border-2 border-amber-200 scale-102 ring-2 ring-amber-400/40'
                          : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <span>{num}</span>
                      <span
                        className={`text-[9px] sm:text-[10px] font-sans font-semibold uppercase ${
                          isSelected ? 'text-slate-900' : 'text-slate-500'
                        }`}
                      >
                        #{num}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Bet & Chips Selection */}
            <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-xl">
              <div className="flex items-center justify-between mb-2.5 flex-wrap gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  Select Bet Amount
                </h2>

                {/* Quick Bet Adjustment Pills */}
                <div className="flex items-center gap-1">
                  <button
                    id="bet-min-btn"
                    type="button"
                    disabled={isRolling}
                    onClick={() => handleSetBet(10)}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer active:scale-95"
                  >
                    $10
                  </button>
                  <button
                    id="bet-half-btn"
                    type="button"
                    disabled={isRolling}
                    onClick={() => handleSetBet(Math.max(10, Math.floor(betAmount / 2)))}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer active:scale-95"
                  >
                    1/2
                  </button>
                  <button
                    id="bet-double-btn"
                    type="button"
                    disabled={isRolling}
                    onClick={() => handleSetBet(Math.min(balance, betAmount * 2))}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer active:scale-95"
                  >
                    2×
                  </button>
                  <button
                    id="bet-max-btn"
                    type="button"
                    disabled={isRolling}
                    onClick={() => handleSetBet(balance)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-colors font-bold cursor-pointer active:scale-95"
                  >
                    Max
                  </button>
                  <button
                    id="bet-clear-btn"
                    type="button"
                    disabled={isRolling}
                    onClick={() => handleSetBet(10)}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors cursor-pointer active:scale-95"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Casino Chips row */}
              <div className="flex items-center justify-between gap-1.5 sm:gap-3 py-1.5 overflow-x-auto">
                {CHIP_PRESETS.map((chipVal) => (
                  <Chip
                    key={chipVal}
                    value={chipVal}
                    disabled={isRolling || balance < chipVal}
                    onClick={handleChipClick}
                  />
                ))}
              </div>

              {/* Numeric Wager Input */}
              <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <label htmlFor="custom-bet-input" className="text-xs text-slate-400 shrink-0 font-medium">
                    Wager:
                  </label>
                  <div className="relative flex-1 max-w-[150px]">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm">
                      $
                    </span>
                    <input
                      id="custom-bet-input"
                      type="number"
                      min={1}
                      max={balance}
                      disabled={isRolling}
                      value={customBetInput}
                      onChange={(e) => handleCustomBetChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl py-1.5 pl-6 pr-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase">Total Bet</span>
                  <span className="text-base sm:text-lg font-black font-mono text-amber-300">
                    ${betAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Action Button: ROLL 6 3D DICE */}
            <div>
              {balance <= 0 ? (
                <button
                  id="zero-balance-reload-btn"
                  type="button"
                  onClick={handleReloadBankroll}
                  className="w-full py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider shadow-xl transition-all duration-150 cursor-pointer flex items-center justify-center gap-2.5 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 text-slate-950 hover:brightness-110 shadow-emerald-500/20 active:scale-98 animate-pulse border border-emerald-300"
                >
                  <PlusCircle className="w-5 h-5 stroke-[2.5]" />
                  <span>Out of Chips! Reload $1,000</span>
                </button>
              ) : (
                <button
                  id="roll-dice-btn"
                  type="button"
                  disabled={isRolling || balance < betAmount || betAmount <= 0}
                  onClick={() => executeRoll()}
                  className={`w-full py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg uppercase tracking-wider shadow-xl transition-all duration-150 cursor-pointer flex items-center justify-center gap-2.5 active:scale-98 ${
                    isRolling
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                      : balance < betAmount
                      ? 'bg-rose-950/60 border border-rose-800 text-rose-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-slate-950 hover:brightness-110 shadow-amber-500/20 border border-amber-200'
                  }`}
                >
                  {isRolling ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
                      <span>Rolling Dice...</span>
                    </>
                  ) : balance < betAmount ? (
                    <span>Insufficient Balance (${balance})</span>
                  ) : (
                    <>
                      <Dices className="w-5 h-5" />
                      <span>ROLL 6 3D DICE (${betAmount.toLocaleString()})</span>
                    </>
                  )}
                </button>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 px-1 font-mono">
                <span className="hidden sm:inline">Spacebar to roll</span>
                <span className="flex items-center gap-1 ml-auto">
                  <Layers className="w-3 h-3 text-amber-400" />
                  Auto Popups: {autoShowPopups ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column on Desktop (Col 5) / Active Tabs on Mobile */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
            {/* Paytable */}
            <div className={`${activeMobileTab === 'paytable' ? 'block' : 'hidden lg:block'}`}>
              <PaytableCard
                currentMatches={currentMatches}
                betAmount={betAmount}
              />
            </div>

            {/* Roll History */}
            <div className={`${activeMobileTab === 'history' ? 'block' : 'hidden lg:block'}`}>
              <RollHistory
                history={history}
                onClear={() => setHistory([])}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-3.5 text-center text-xs text-slate-500 font-mono mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>6-Dice Roll & Multiplier Betting Engine</span>
          <div className="flex items-center gap-3 text-[11px]">
            <span>2 Hits: 2×</span>
            <span>3 Hits: 3×</span>
            <span>4 Hits: 4×</span>
            <span>5 Hits: 5×</span>
            <span className="text-amber-400 font-bold">6 Hits: 6×</span>
          </div>
        </div>
      </footer>

      {/* Win / Loss Result Popup Modal */}
      <WinLossModal
        data={rollModalData}
        onClose={() => setRollModalData(null)}
        onRollAgain={() => executeRoll()}
        onDoubleAndRoll={handleDoubleAndRoll}
        onReloadBankroll={handleReloadBankroll}
        autoShowPopups={autoShowPopups}
        onToggleAutoShow={setAutoShowPopups}
      />

      {/* Session Stats Modal */}
      <GameStatsModal
        isOpen={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        stats={stats}
      />

      {/* Rules & Help Modal */}
      <RulesModal
        isOpen={showRulesModal}
        onClose={() => setShowRulesModal(false)}
      />
    </div>
  );
}
