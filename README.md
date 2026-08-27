# 🎲 6-Dice Roll & Multiplier Betting Game

An interactive 3D 6-dice multiplier betting game built with **React 19**, **TypeScript**, **Tailwind CSS**, and **Motion**. Predict which number will appear across 6 rolling dice and win escalating multipliers based on your total hits!

---

## 🌐 Live Deployment Links

- **Shared Production Link:** [https://ais-pre-dbjzhl63cl4untc7eyamr4-142470475043.asia-east1.run.app](https://ais-pre-dbjzhl63cl4untc7eyamr4-142470475043.asia-east1.run.app)
- **Development Preview:** [https://ais-dev-dbjzhl63cl4untc7eyamr4-142470475043.asia-east1.run.app](https://ais-dev-dbjzhl63cl4untc7eyamr4-142470475043.asia-east1.run.app)

---

## 📜 Game Rules & Paytable

The game uses standard **6-sided dice** (numbered 1 through 6). In each round, 6 dice are rolled simultaneously.

### How Payouts Work:
1. Select a **Target Number** between **1 and 6**.
2. Place your **Wager / Bet Amount** ($10 up to your balance).
3. Roll all **6 dice**.
4. The game counts how many of the 6 dice landed on your chosen target number:
   - **0 or 1 Match:** **No Payout (0×)** — Wager is lost.
   - **2 Matches:** **2× Multiplier** (e.g., $50 bet returns $100 total payout / +$50 net profit).
   - **3 Matches:** **3× Multiplier** (e.g., $50 bet returns $150 total payout / +$100 net profit).
   - **4 Matches:** **4× Multiplier** (e.g., $50 bet returns $200 total payout / +$150 net profit).
   - **5 Matches:** **5× Multiplier** (e.g., $50 bet returns $250 total payout / +$200 net profit).
   - **6 Matches (JACKPOT):** **6× Multiplier** (e.g., $50 bet returns $300 total payout / +$250 net profit).

| Matches on Target | Multiplier | Probability | Net Profit ($50 Bet) |
| :---: | :---: | :---: | :---: |
| 0 Matches | 0× (Loss) | ~33.5% | -$50 |
| 1 Match | 0× (Loss) | ~40.2% | -$50 |
| **2 Matches** | **2×** | **~20.1%** | **+$50** |
| **3 Matches** | **3×** | **~5.4%** | **+$100** |
| **4 Matches** | **4×** | **~0.8%** | **+$150** |
| **5 Matches** | **5×** | **~0.06%** | **+$200** |
| **6 Matches (Jackpot)** | **6×** | **~0.002%** | **+$250** |

---

## 🕹️ Instructions: How to Play

1. **Pick Your Number:** Click any number from **1 to 6** in Step 1.
2. **Choose Your Bet:** Click casino chips ($10, $25, $50, $100, $250, $500), quick adjustment buttons (`1/2`, `2×`, `Max`), or type a custom wager.
3. **Roll the Dice:** Press the **ROLL 6 3D DICE** button or hit the **Spacebar** on desktop.
4. **Watch the 3D Tumble:** The dice roll in 3D perspective across the casino felt table and land on their randomized faces.
5. **Win or Loss Result:** Winning dice are highlighted with glowing gold badges. If you hit 2 or more matches, celebration confetti and sound effects trigger.
6. **Bankroll Reloading:** You start with **$1,000**. If your balance ever drops to **$0**, a **Reload $1,000** button activates instantly to get you back in the game!

---

## ✨ Features

- **3D Physics & Dice Rotations:** Realistic 3D cubes with proper pip patterns and responsive roll tumble animations powered by Motion.
- **Audio Synthesizer (Web Audio API):** Built-in realistic sound effects for dice rolling, table impact, chip handling, wins, and losses (with instant mute/unmute toggle).
- **Strict Bankroll Rules:** Start with $1,000. Incremental additions are disabled, and a $1,000 reload option becomes available when chips reach zero.
- **Detailed Session Analytics:** Track total rolls, wagered amounts, payouts, net profit, win/loss rates, and a full match distribution chart.
- **Interactive Roll History:** Real-time history table recording previous bets, targets, roll outcomes, and balance progression.
- **Mobile-First Responsive Layout:** Dedicated mobile tabs (Bet & Roll, Paytable, History) and a 3×2 dice grid for smooth single-hand play on phones.

---

## 🚀 Local Development Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (version 18 or higher)
- [npm](https://www.npmjs.com/)

### 2. Clone or Extract the Repository
```bash
git clone https://github.com/<your-username>/6-dice-bet-game.git
cd 6-dice-bet-game
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

### 5. Build for Production
```bash
npm run build
```

---

## 📦 Deployment Instructions

### Option A: Google Cloud Run (AI Studio)
- In Google AI Studio, click **Deploy** from the top right navigation menu.

### Option B: Vercel / Netlify
1. Import your GitHub repository on Vercel or Netlify.
2. Build Command: `npm run build`
3. Output / Publish Directory: `dist`
4. Deploy!

---

## 🛠️ Tech Stack

- **Framework:** React 19 + Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Motion
- **Icons:** Lucide React
- **Confetti FX:** Canvas Confetti
- **Audio:** Web Audio API
