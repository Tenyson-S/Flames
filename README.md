# 🐻 FLAMES Love Game

A beautifully designed, kawaii-styled FLAMES relationship game website with cute bear mascot, smooth animations, and Google AdSense integration.

---

## 📁 Project Structure

```
Flames/
├── index.html                  ← Main HTML entry point
├── README.md                   ← This file
│
└── assets/
    ├── css/
    │   ├── style.css           ← Design system, layout, all components
    │   ├── animations.css      ← All @keyframes & animation utilities
    │   └── bear.css            ← Bear character states & FLAMES result colors
    │
    ├── js/
    │   ├── flames.js           ← Pure game logic (engine, no DOM)
    │   ├── particles.js        ← Background particle system & confetti
    │   ├── ui.js               ← UI helpers (bear states, renderers, toast)
    │   └── app.js              ← Main app controller (events, state machine)
    │
    ├── images/
    │   ├── bear.png            ← Kawaii bear mascot image
    │   └── flames-banner.png   ← FLAMES decorative banner
    │
    └── fonts/                  ← Reserved for any self-hosted fonts
```

---

## 🎮 How the Game Works

1. **Enter two names** (e.g. "Hariharan" and "Harini")
2. **Common letters removed**: The algorithm finds letters common to both names and cancels them out one pair at a time.
   - Example: "Hariharan" + "Harini" → Remove common "H, A, R, I, N, I" → Remaining letters are counted
3. **Count remaining letters** across both names
4. **Run FLAMES**: Count through the letters F-L-A-M-E-S using the remaining count, eliminating one letter each round (wrapping around), until only one remains.
5. **Result** is the last surviving letter:
   - **F** → Friend
   - **L** → Love
   - **A** → Affection
   - **M** → Marriage
   - **E** → Enemy
   - **S** → Soul Mate

---

## 🌟 Features

- ✅ Accurate FLAMES algorithm with step-by-step visualization
- ✅ Cute kawaii bear mascot with emotion states
- ✅ Animated letter elimination display
- ✅ Step-by-step or Auto-Play mode for FLAMES animation
- ✅ Confetti burst on result reveal
- ✅ Share result via clipboard
- ✅ Floating particle background
- ✅ Smooth scroll-reveal animations
- ✅ Fully responsive (mobile-first)
- ✅ Google AdSense ready (placeholder slots included)
- ✅ Accessible (ARIA labels, semantic HTML, focus management)
- ✅ SEO optimized (meta tags, OG tags, semantic headings)

---

## 📢 Google AdSense Setup

Three ad slots are included in `index.html`:

1. **Top Banner** (after hero) — `.ad-top`
2. **Middle Banner** (between game and how-it-works) — `.ad-middle`
3. **Bottom Banner** (before about) — `.ad-bottom`

### To activate ads:

1. Sign up at [Google AdSense](https://adsense.google.com)
2. Get your **Publisher ID** (`ca-pub-XXXXXXXXXXXXXXXXX`)
3. In `index.html`, uncomment the AdSense script in `<head>`:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-YOUR_PUBLISHER_ID" crossorigin="anonymous"></script>
   ```
4. Uncomment each `<ins class="adsbygoogle" ...>` block and replace:
   - `ca-pub-YOUR_PUBLISHER_ID` → your publisher ID
   - `YOUR_AD_SLOT_ID` → your ad unit slot IDs
5. Remove the `<div class="ad-placeholder">` elements

---

## 🚀 Running Locally

No build step required! Simply open `index.html` in a browser:

```bash
# Option 1: Direct file open
start index.html

# Option 2: Use a simple HTTP server (recommended)
npx serve .
# or
python -m http.server 8080
```

---

## 🎨 Design System

The design uses CSS custom properties for easy theming. Key tokens in `style.css`:

| Token | Value | Usage |
|-------|-------|-------|
| `--clr-primary` | `#ff7eb3` | Main pink |
| `--clr-accent` | `#a78bfa` | Purple accent |
| `--clr-secondary` | `#ff9f68` | Orange secondary |
| `--clr-peach` | `#ffcba4` | Bear/peach color |
| `--font-heading` | Pacifico | Titles & FLAMES letters |
| `--font-body` | Nunito | Body text |
| `--font-alt` | Quicksand | Labels, buttons |

---

## 📱 Browser Support

| Browser | Support |
|---------|---------|
| Chrome 90+ | ✅ Full |
| Firefox 88+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Edge 90+ | ✅ Full |
| Mobile Chrome/Safari | ✅ Full |

---

## 📄 License

Made with 💖 for fun. For entertainment purposes only!
