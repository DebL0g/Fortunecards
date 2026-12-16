```
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  ___  ___    _   ___ _    ___
 / _ \| _ \  /_\ / __| |  | __|
| (_) |   / / _ \ (__| |__| _|
 \___/|_|_\/_/ \_\___|____|___|

        F O R T U N E   C A R D S
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

> *let the water tell you something true*

A dreamy, watercolor-themed fortune card web app rebuilt with **React, TypeScript, Tailwind CSS v4, and Framer Motion**. Draw a card, shuffle the deck, pull a 3-card Past/Present/Future spread, collect all 24 cards in your Grimoire, and save your favorite readings to your personal Water Journal.

## Preview

![Oracle Fortune Card Drawn — Sunlit Watercolor](SS.png)

| Sanctuary Landing | Moonlit Pond · 3-Card Spread |
| :---: | :---: |
| ![Sanctuary Landing](screenshots/landing.png) | ![Moonlit 3-Card Spread](screenshots/moonlit-spread.png) |

### Deck Grimoire (Collectible Cards)

![Deck Grimoire](screenshots/deck-grimoire.png)

## Features

- **Modern Web Architecture**: Built with Vite, React 19, TypeScript, Tailwind CSS v4, Framer Motion, and Lucide icons.
- **24 Watercolor Oracle Cards**: Each card includes a Roman numeral, symbol, keyword, element, mood, and a cozy *Water's Gentle Advice* whisper.
- **Interactive 3D Card & Animations**:
  - Mouse-follow 3D tilt, gold-foil shimmer, and spring-physics 3D flip
  - Shuffle riffle animation + celebratory sparkle/bubble burst on draw
  - Ambient floating bubbles and stars layered over the watercolor artwork
- **Sunlit Watercolor & Moonlit Pond Themes**: Toggle smoothly between warm parchment daylight and cozy starry dusk.
- **Interactive Modes & Utilities**:
  - **Intention Whisperer**: Type a question or wish before drawing
  - **Mood Filter**: Draw from All Currents, Auspicious, Contemplative, Growth, or Whimsical
  - **Card of the Day**: Deterministic daily fortune seeded by today's date
  - **3-Card Spread**: Interactive 7-card fan to pick your Past, Present, and Future cards
  - **Deck Grimoire**: Track your card discovery progress (`X / 24`) and inspect card lore
  - **Water Journal**: Save, copy/share, and manage your past readings (persisted in `localStorage`)
  - **Gentle Wind-Chime Audio**: Optional Web Audio API pentatonic chimes on shuffle and card flip

## Project Structure

```
.
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── SS.png                        # Main preview screenshot
├── screenshots/                  # Additional preview screenshots
├── public/
│   └── assets/
│       ├── dream-clouds.jpg
│       ├── goldfish-girl.jpg
│       └── favicon.jpg
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css                 # Tailwind v4 + custom theme & animations
    ├── types/
    │   └── oracle.ts             # TypeScript interfaces
    ├── data/
    │   └── oracleData.ts         # 24 cards, moods, and fortune pools
    ├── hooks/
    │   └── useLocalStorage.ts    # Persistent state hook
    ├── utils/
    │   ├── daily.ts              # Seeded daily reading generator
    │   └── sound.ts              # Web Audio pentatonic chime synth
    └── components/
        ├── AmbientBackdrop.tsx   # Watercolor art + floating bubbles/stars
        ├── Navbar.tsx            # Floating glass nav, badges, sound & theme toggles
        ├── OracleCardView.tsx    # 3D tilt + flip card component
        ├── SparkleBurst.tsx      # Draw celebration particle burst
        ├── SingleDrawView.tsx    # Main draw sanctuary
        ├── SpreadView.tsx        # 3-Card Past / Present / Future spread
        ├── GalleryView.tsx       # Collectible Deck Grimoire
        └── JournalView.tsx       # Saved Water Journal
```

## Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Artwork & Image Credits

> **Disclaimer:** I do not own any of the illustrations used in this project (`dream-clouds.jpg`, `goldfish-girl.jpg`, `favicon.jpg`). All artwork was created by human artists and found on **Pinterest** and **X (formerly Twitter)**—no AI-generated art is used in this project.
>
> All rights belong strictly to their respective original artists. This repository is a **non-commercial, personal project** created for fun and learning. If you are the artist (or know who drew any of these pieces) and would like proper credit linked—or would like the artwork removed—please open an issue or reach out and I will update or remove it right away.

