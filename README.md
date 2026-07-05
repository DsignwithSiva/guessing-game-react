# Number Guessing Game — React + Vite

A pixel-faithful React/Vite port of the original Java Swing "Number Guessing Game"
(`GuessingGameJava.java`). Same layout, same colors, same purple/pink panels,
same game logic (attempts, highest score, MM:SS timer, 2-digit input limit).

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL (usually http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

**Option A — Vercel CLI**
```bash
npm install -g vercel
vercel
```

**Option B — Git + Vercel dashboard**
1. Push this folder to a GitHub repo.
2. Go to vercel.com → New Project → Import the repo.
3. Framework preset: Vite (auto-detected). Build command `npm run build`,
   output directory `dist` (already set in `vercel.json`).
4. Click Deploy.

No environment variables or backend are required — it's a fully static,
client-side game.

## What changed from the Java version

- `JFrame` / `JPanel` absolute `setBounds()` layout → CSS absolute positioning
  on a fixed 700×500 "stage" that scales responsively to fit any screen.
- `Timer` (Swing) → `setInterval` in a `useEffect` hook.
- `JOptionPane.showMessageDialog` → a small custom modal styled with the same
  blue background / white bold Comic-Sans-style text the Java `UIManager`
  settings requested.
- `JTextFieldCharLimit` (max 2 digits) → input `onChange` handler that strips
  non-digits and caps length at 2.
- `Toolkit.getDefaultToolkit().beep()` → a short WebAudio beep.
- All game logic (compare guess, track attempts, best score, win/give-up/new
  game) is preserved exactly.
