```
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  ___  ___    _   ___ _    ___
 / _ \| _ \  /_\ / __| |  | __|
| (_) |   / / _ \ (__| |__| _|
 \___/|_|_\/_/ \_\___|____|___|

      W A T E R   F O R T U N E   S H R I N E
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

> *let the water tell you something true*

**Oracle** is a **personal passion project** — a serene, Buddhist & Zen-inspired watercolor fortune card sanctuary and interactive koi pond built with **React 19, TypeScript, Tailwind CSS v4, Framer Motion, and HTML5 Canvas**.

Draw from **48 cards** paired with **120+ quotes** from ancient Buddhist, Nepalese/Himalayan, Chinese, Japanese, and Korean philosophers (the Buddha, Sun Tzu, Miyamoto Musashi, Lao Tzu, Zhuangzi, Dōgen Zenji, Master Wonhyo, Yi Hwang, Shantideva, Ryōkan, Matsuo Bashō, and more), send ripples across a living procedural koi & lotus pond, ring a Tibetan singing bowl, or flip into **Ultra-High-Res ASCII Art Mode**.

## Preview

### Sunlit Watercolor · Lotus & Koi Pond
![Oracle Sunlit Watercolor Sanctuary](SS.png)

### Warm Twilight Dusk
![Oracle Warm Twilight Dusk](screenshots/dusk-pond.png)

### Ultra-High-Resolution ASCII Art Mode (Sunlit & Dusk)
| Sunlit Cobalt Halftone ASCII | Twilight Temple-Dusk ASCII |
| :---: | :---: |
| ![Oracle ASCII Sunlit Mode](screenshots/ascii-sunlit.png) | ![Oracle ASCII Dusk Mode](screenshots/ascii-dusk.png) |

## Features

- **48 Watercolor Oracle Cards & 120+ Eastern Philosophy Quotes**:
  - Spanning four currents: *Auspicious*, *Contemplative*, *Tender Growth*, and *Whimsical*.
  - Curated wisdom from Nepalese/Buddhist, Chinese, Japanese, and Korean thinkers alongside gentle card-specific advice.
- **Interactive Buddhist Koi & Lotus Pond (`KoiPondCanvas`)**:
  - Procedurally articulated koi fish swimming on a flow field with floating sacred lotus flowers, lily pads, and drifting petals.
  - Click anywhere on the water to create ripples that call the koi, or click **`Bell`** to ring a synthesized Tibetan singing bowl.
- **Ultra-High-Resolution ASCII Art Mode**:
  - One-click switch (`ASCII` or press `A`) transforms the entire site into a **45,000+ character halftone ASCII canvas**, high-density procedural ASCII card art, swimming ASCII koi (`~><(((º>`), ASCII lotus pads, and 100% pure ASCII UI icons.
- **Interactive Intention Terminal (`~/oracle/intent.sh`)**:
  - **Ask the Water (`Enter`)**: Type any question or feeling to draw a thematically matched card.
  - **Release Worry (`Release`)**: Dissolve a heavy thought into the pond with a singing-bowl chime and golden ripple.
  - **Slash Commands**: Try `/bell`, `/feed`, `/daily`, `/shuffle`, or `/clear`.
- **Tactile Physics & Hyprland-Style Tiling Layout (`OracleWM`)**:
  - Includes **Toggle to Squash**, **Magnetic Buttons**, **Skeleton Handoff**, **Tap Pill Glide**, **Origin-Aware Menus**, **Velocity Tilt** 3D cards, and keyboard shortcuts (`1–4` workspaces, `A` ASCII, `T` Dusk/Sunlit, `M` mute).
- **4 Workspaces**:
  - `1:draw` — Single Draw Sanctuary & Card of the Day
  - `2:spread` — Interactive 7-card fan for **Past · Present · Future** 3-Card Spreads
  - `3:deck` — Collectible 48-Card Deck Grimoire with discovery progress
  - `4:log` — Persistent Water Journal (`localStorage`)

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

## Passion Project & Artwork Credits

> **Note:** This is a **non-commercial passion project** built for fun, mindfulness, and creative coding exploration.
>
> **Artwork Disclaimer:** I do not own any of the background illustrations or favicon artwork used in this project (`dream-clouds.jpg`, `goldfish-girl.jpg`, `favicon.jpg`). All illustrations were created by human artists and found on **Pinterest** and **X (formerly Twitter)** — no AI-generated art is used here. All rights belong strictly to their respective original artists. If you are the creator of any artwork featured here (or know the original artist) and would like proper attribution linked or the image removed, please open an issue or reach out and it will be updated or removed right away.
