# SunTrap AI — Cartoonish Neubrutalism Theme Spec

> **Design Direction:** **Click Camp 17 Cosmic Arcade × Cartoonish Neubrutalism**  
> **Reference:** [hackathon-clickcamp17.vercel.app](https://hackathon-clickcamp17.vercel.app/)  
> Keep Click Camp 17's exact cosmic purple sky, warm gold-orange arcade energy, `Unbounded` + `Prompt` + `JetBrains Mono` typography, and die-cut sticker charm — then level it up with **bold comic-ink borders (`3px–4px`), hard offset shadows (`0px` blur), bouncy hover/press physics, and halftone accents**.

---

## 1. Visual Vibe Cheat Sheet

| Element | Click Camp 17 Reference | Our Neubrutalist Cartoon Upgrade |
| --- | --- | --- |
| **Canvas** | Deep purple sky gradient (`#a463f2 → #45208f`) + stars & glow | Same purple sky **+** subtle comic halftone dots, crisp twinkling 4-point stars, bold white clouds |
| **Cards** | White gradient cards with soft lilac ring | Crisp `#FAF7FB` / `#FFFFFF` paper cards with **`3px–4px` solid `#1E0B4B` ink border** + **hard offset shadow `6px 6px 0 #1E0B4B`** |
| **Buttons** | Glossy gold pill with soft bevel | Chunky pill/rounded-rect buttons with **`3px solid #1E0B4B`** + **`4px 4px 0 #1E0B4B`** that **physically snap down** on click (`translate(4px, 4px)`) |
| **Mascot / Icons** | White-outlined die-cut cyber-pig sticker | Every icon/badge/sticker wears a **die-cut white halo (`3px–5px #FFFFFF`) + outer black ink outline (`3px #1E0B4B`)** |
| **Typography** | `Unbounded` display + `Prompt` Thai body | Same fonts **+** skewed 3D comic-extruded headings (`text-shadow: 3px 3px 0 #1E0B4B`) |
| **Energy Heatmap** | Gold / orange / green semantic colors | Playful **toon heat-ramp** (Ice Sky → Mint Cool → Sun Gold → Lava Orange → Heat-Trap Red-Pink) |

---

## 2. Exact Color Palette Tokens

### Brand & Canvas (from Click Camp 17)
```css
:root {
  /* Cosmic Purple Sky Scale */
  --ink-black:   #1e0b4b;  /* Primary Neubrutalist border & hard shadow color (richer than pure black!) */
  --p900:        #2a0f63;  /* Primary text on light cards & deep panels */
  --p800:        #3d1a85;
  --p700:        #4a2399;
  --p600:        #5b2bb5;
  --p500:        #7a45cf;
  --p300:        #9b58ea;
  --p200:        #c9a8f5;
  --lilac:       #e4cdf8;  /* Secondary sticker/tag surface */
  --lilac-soft:  #f3e9fd;  /* Subtle zebra rows / inner boxes */
  --paper:       #faf7fb;  /* Main crisp light card surface */
  --pure-white:  #ffffff;

  /* Hero & Arcade Accents */
  --gold:        #ffd76a;  /* Primary CTA fill & active highlight */
  --gold-deep:   #ffb547;  /* Hover / pressed gold & bevel */
  --orange:      #ff7a59;  /* Warning / peak-demand accent */
  --pink:        #ff8ae2;  /* Sticker kicker / playful pop */
  --sky:         #86d4ff;  /* Cooling / air-flow / morning sun */
  --mint:        #2fbf86;  /* Savings / ECO pass / Label No. 5 win */
  --mint-soft:   #d9f7ea;
  --danger-red:  #ff4f7b;  /* Heat Trap alert! */
  --amber-soft:  #fff3c9;

  /* Neubrutalist Borders & Hard Shadows */
  --border-ink:  3px solid var(--ink-black);
  --border-bold: 4px solid var(--ink-black);
  --shadow-sm:   3px 3px 0px var(--ink-black);
  --shadow-md:   5px 5px 0px var(--ink-black);
  --shadow-lg:   8px 8px 0px var(--ink-black);
  --shadow-gold: 5px 5px 0px #c45a1f;
  --sticker-ring: 0 0 0 4px #ffffff, 0 0 0 7px var(--ink-black), 6px 6px 0 7px var(--ink-black);
}
```

### SunTrap Heatmap Color Ramp (For Floor Plan & Peak Curve)
| Heat Level | Label | Fill Color | Border / Stroke |
| --- | --- | --- | --- |
| **Cool (0–25%)** | Safe / Pre-cooled | `#86d4ff` (Sky) | `#1e0b4b` |
| **Comfortable (25–45%)** | Efficient (`เบอร์ 5`) | `#2fbf86` (Mint) | `#1e0b4b` |
| **Warming (45–65%)** | Morning Sun | `#ffd76a` (Gold) | `#1e0b4b` |
| **Hot (65–85%)** | Afternoon Load | `#ff9d4d` (Orange) | `#1e0b4b` |
| **Peak Heat Trap (85–100%)** | `แดดบ่ายเข้าเต็มๆ!` | `#ff4f7b` (Alert Coral-Pink) | `#1e0b4b` |

### Sky Backdrop Gradient
```css
body {
  background-color: #45208f;
  background-image:
    radial-gradient(circle at 12% 10%, rgba(255, 138, 226, 0.34), transparent 36%),
    radial-gradient(circle at 88% 12%, rgba(226, 180, 255, 0.28), transparent 34%),
    radial-gradient(circle at 82% 55%, rgba(255, 180, 80, 0.18), transparent 38%),
    radial-gradient(circle at 16% 85%, rgba(92, 200, 255, 0.20), transparent 40%),
    /* Subtle comic halftone dot texture */
    radial-gradient(rgba(255, 255, 255, 0.10) 1.5px, transparent 1.5px),
    linear-gradient(170deg, #a463f2 0%, #7a45cf 30%, #5b2bb5 62%, #45208f 100%);
  background-size: auto, auto, auto, auto, 22px 22px, auto;
}
```

---

## 3. Typography (Thai + English)

Load from Google Fonts:
```html
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700;800&family=Prompt:wght@400;500;600;700;800&family=Unbounded:wght@600;700;800;900&display=swap" rel="stylesheet">
```

| Role | Font Family | Weight | Style Notes |
| --- | --- | --- | --- |
| **Hero / Logo / Numbers** | `"Unbounded", "Prompt", sans-serif` | `800–900` | Uppercase kickers (`0.14em` tracking), bold skewed arcade titles with `#1e0b4b` 3D shadow |
| **Thai & English Body** | `"Prompt", system-ui, sans-serif` | `400–700` | Clean, friendly, rounded Thai letterforms that match cartoon Neubrutalism |
| **Clock / kWh / Codes / CSV** | `"JetBrains Mono", monospace` | `700–800` | Time slider (`14:00`), KPI readouts (`-2.4 kW`), EGAT CSV IDs |

### Comic Extruded Heading CSS
```css
.title-comic {
  font-family: "Unbounded", "Prompt", sans-serif;
  font-weight: 900;
  color: #ffd76a;
  -webkit-text-stroke: 2px #1e0b4b;
  text-shadow:
    3px 3px 0 #c45a1f,
    6px 6px 0 #1e0b4b;
  transform: skewX(-4deg);
}
```

---

## 4. Component Design Rules (Cartoon Neubrutalism)

### A. Chunky Paper Card (`.neo-card`)
- **Surface:** `#ffffff` or `#faf7fb` (never dull flat gray).
- **Border:** `3px solid #1e0b4b` (or `4px` on the main Floor Plan Studio canvas).
- **Radius:** `20px–24px` (softer than sharp brutalism so it feels cartoonish & friendly).
- **Shadow:** `6px 6px 0 #1e0b4b`.
- **Optional Playful Header Ribbon:** Colored top strip (`#ffd76a`, `#ff8ae2`, `#86d4ff`, or `#2fbf86`) with `border-bottom: 3px solid #1e0b4b`.
- **Micro-Tilt (Sparingly):** Preset chips or callout stickers can tilt `-1.5deg` or `+1.5deg` and straighten on hover!

### B. Pressable Arcade Button (`.neo-btn`)
```css
.neo-btn {
  font-family: "Prompt", sans-serif;
  font-weight: 800;
  border: 3px solid #1e0b4b;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffe27a 0%, #ffb547 100%);
  color: #1e0b4b;
  box-shadow: 0 5px 0 #1e0b4b;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.neo-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 0 #1e0b4b;
}
.neo-btn:active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 #1e0b4b;
}
```
- **Button Variants:**
  - **Primary (Action / Play Sun):** Gold (`#ffd76a` → `#ffb547`)
  - **Save / Before→After ON:** Mint (`#2fbf86`, white or `#1e0b4b` bold text)
  - **Alert / Peak Heat:** Coral-Red (`#ff4f7b`, white text)
  - **Secondary / Ghost:** Crisp White (`#ffffff`) or Lilac (`#e4cdf8`)

### C. Die-Cut Sticker Badge (`.neo-sticker`)
- Used for **kickers**, **"EGAT CSV" source tags**, **"แดดบ่าย!" warnings**, and the **SunTrap mascot**.
- White border `3px solid #ffffff` wrapped by `3px solid #1e0b4b` + hard drop shadow `4px 4px 0 #1e0b4b`.
- Rounded pill (`999px`) for text badges; circular/organic SVG path for mascot stickers.

### D. Sun-Slider & Compass Dial
- **Slider Track:** Thick `18px` pill bar with `3px solid #1e0b4b`, filled with a gradient from **Morning Sky (`#86d4ff`) → Noon Gold (`#ffd76a`) → Afternoon Red-Orange (`#ff4f7b`)**.
- **Slider Thumb:** Big chunky cartoon **Sun Coin (`36px`)** with `3px solid #1e0b4b`, hard shadow `3px 3px 0 #1e0b4b`, radiating mini ticks!
- **Compass Dial:** Looks like a **game radar/sticker dial** with bold N/E/S/W comic labels and a spinning orange-gold pointer arrow.

### E. Toggle Switches (Mitigation Simulator)
- Chunky pill toggles (`58px × 32px`, `3px solid #1e0b4b`).
- **OFF:** Soft lilac (`#e4cdf8`) with white knob.
- **ON:** Bright Mint (`#2fbf86`) with gold star/check knob — snaps playfully with spring easing.

### F. Before vs. After Chart (Peak Electricity Curve)
- **Before (Heat Trap):** Bold dashed or jagged `#ff4f7b` stroke (`4px`) with comic red-striped **"13:00–16:00 PEAK DANGER"** shaded zone.
- **After (SunTrap Optimized):** Smooth thick `#2fbf86` stroke (`4px`) with soft mint area fill and `#1e0b4b` dot markers.
- Chart card uses crisp white background, chunky `#1e0b4b` axis lines, and `JetBrains Mono` labels.

### G. AI Energy Agent Drawer
- Styled like a **comic chat console**:
  - **Bot avatar:** Cute die-cut **Sun + Lightning Bolt / AC Owl** sticker.
  - **Chat bubbles:** Solid `#ffffff` (bot) and `#ffd76a` (user) speech bubbles with `3px solid #1e0b4b`, hard offset shadow `4px 4px 0 #1e0b4b`, and a tiny comic speech-bubble tail!
  - **Quick-ask chips:** Tilted lilac/pink pill buttons (`-1deg / +1deg`).

---

## 5. Layout Structure (1280–1440px Projector-First)

1. **Sticky Cosmic Navbar (`rgba(42,15,99,0.82)` + `3px solid #1e0b4b` bottom edge):**
   - Left: Die-cut **SunTrap AI** sticker logo.
   - Center: Room preset pills (`Condo` · `Townhouse` · `Mahidol Class` · `Café` · `+ Upload CV Plan`).
   - Right: Province selector + **EN / TH toggle** + **EGAT Data** badge button.
2. **Main Hero Split (2-Column Studio):**
   - **Left (60%):** **Interactive 2D Floor Plan Heatmap Card** (`4px solid #1e0b4b`, `8px 8px 0 #1e0b4b`) with live sun rays, glowing heat-trap windows, **Play/Pause Sun-Slider (`06:00 → 18:00`)**, and **Compass Dial**.
   - **Right (40%):** **Mitigation Toggle Panel** (4 chunky cartoon switches) + **Before vs. After KPI Grid** (`kW Shaved`, `฿/mo Saved`, `kWh/yr`, `kg CO₂/yr`).
3. **Middle Row (2-Column Analytics):**
   - **Left:** **Peak Heat Demand Curve (`00:00–23:00`)** powered by Open-Meteo Thai hourly temp.
   - **Right:** **National Impact Scale Slider** (`1 → 100,000 Thai buildings`) with big `Unbounded` cartoon counters.
4. **Bottom / Floating Corner:** **Comic AI Energy Agent** panel with 3 one-click demo question chips.
5. **Footer:** Crisp white cloud divider + visible **EGAT CSV Source Citations** (`gls.egat.co.th/knowledge`, `labelno5.egat.co.th/home/`, `gls.egat.co.th/calculator`).

---

## 6. Tailwind CSS Drop-In Snippet

```js
// tailwind.config.js (extend section)
export default {
  theme: {
    extend: {
      colors: {
        ink: '#1e0b4b',
        cc: {
          900: '#2a0f63',
          800: '#3d1a85',
          700: '#4a2399',
          600: '#5b2bb5',
          500: '#7a45cf',
          300: '#9b58ea',
          200: '#c9a8f5',
          lilac: '#e4cdf8',
          soft: '#f3e9fd',
          paper: '#faf7fb',
        },
        gold: { DEFAULT: '#ffd76a', deep: '#ffb547' },
        heat: {
          cool: '#86d4ff',
          safe: '#2fbf86',
          warn: '#ffd76a',
          hot: '#ff9d4d',
          peak: '#ff4f7b',
        },
        pop: { pink: '#ff8ae2', orange: '#ff7a59' },
      },
      fontFamily: {
        display: ['Unbounded', 'Prompt', 'sans-serif'],
        sans: ['Prompt', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        neo: '5px 5px 0px #1e0b4b',
        'neo-sm': '3px 3px 0px #1e0b4b',
        'neo-lg': '8px 8px 0px #1e0b4b',
        'neo-btn': '0px 5px 0px #1e0b4b',
        sticker: '0 0 0 4px #ffffff, 0 0 0 7px #1e0b4b, 6px 6px 0 7px #1e0b4b',
      },
      borderWidth: {
        3: '3px',
        4: '4px',
      },
      borderRadius: {
        neo: '22px',
      },
    },
  },
};
```

---

## 7. Quick Guardrails (So It Looks Pro, Not Messy)
- **Use `#1e0b4b` (deep cosmic indigo) instead of pure `#000000`** for borders & hard shadows — stays 100% cohesive with Click Camp 17's purple world.
- **High contrast always:** Dark `#1e0b4b` text on `#ffffff`, `#ffd76a`, `#e4cdf8`, and `#86d4ff`; crisp `#ffffff` text on `#2a0f63` and `#ff4f7b`.
- **Keep shadows sharp (`blur = 0px`)** on every card, button, badge, and input — never mix blurry drop shadows with hard comic shadows.
- **Limit tilt (`-2deg` to `+2deg`)** to stickers, kickers, and floating speech bubbles; keep main charts, floor plans, and KPI grids straight and crisp for projector readability.
- **Add subtle bounce transitions** (`cubic-bezier(0.34, 1.56, 0.64, 1)`) on toggles, preset switches, and heat-alert popups so the UI feels alive and joyful.
