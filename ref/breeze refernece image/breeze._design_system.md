---
name: "Breeze."
description: "Bright, crisp, delivery-only consumer food app design system with warm paper surfaces, pitch-black ink, Blaze Tangerine actions, Crisp Emerald Green pricing and savings, and Saffron Yellow die-cut stickers."
---

## Overview

Breeze. is a bold, witty consumer food delivery brand built to eliminate checkout bloat. The visual language pairs uniform 2-column dish-first grids, cutout category tiles with tilted entry-price stamps, expressive display typography, interactive bill-peel comparisons, and a city food map—with zero self-pickup or walking options. The aesthetic is bright, editorial, high-contrast, and effortless to read.

### Do's and Don'ts (Mandatory Constraints)

- **ZERO MONOSPACE / TYPEWRITER FONTS ANYWHERE:** Never use Space Mono, JetBrains Mono, or Courier. Use `Bricolage Grotesque` for display/banner headlines and `Plus Jakarta Sans` with `tabular-nums` for all UI, dish names, prices, and bill rows.
- **ZERO PINK ANYWHERE:** No coral-pink, magenta, or rose anywhere in the system.
- **ALL PRICING & SAVINGS IN CRISP EMERALD GREEN (`#15803D`):** Use `#15803D` (`light-secondary`) for all dish prices, savings badges, "saved" headlines, and zero-fee callouts, paired with `#ECFDF5` (`light-secondary-tint`) when a light tint surface is needed.
- **ZERO SELF-PICKUP / WALKING OPTIONS:** Delivery-only across all 40 screens. No Walk & Grab, no Pickup Pass, no Delivery/Pickup toggles.
- **ZERO EMOJIS:** Never use emojis in copy, headings, buttons, empty states, or placeholders.
- **ZERO PULSING OR STATUS DOTS:** No blinking lights, pulsing dots, status dots, notification dots, or colored presence indicators anywhere.
- **ZERO LIVE/SYNCED LABELS:** Never use "Live", "Live Status", "Connected", "Online", "Synced", "Syncing", "Real-time", or "Updated just now".
- **ZERO SPARKLES OR CONFETTI:** No sparkle icons, glowing neon gradients, confetti explosions, or low-contrast faded gray text.

## Colors

Breeze. uses a strict light-mode-first warm paper palette with pitch-black ink, high-contrast slate secondary ink, Crisp Emerald Green for all pricing and savings, Blaze Tangerine for primary CTAs, and Saffron Yellow for die-cut stickers.

- **Canvas Primary (Warm Paper):** `#F8F6F1` (`light.surface`)
- **Card / Surface (Pure White):** `#FFFFFF` (`light.surface-container`)
- **Primary Ink (Pitch Black):** `#111111` (`light.on-surface`)
- **Secondary Ink (High-Contrast Slate):** `#3F3F46` (`light.on-surface-variant`)
- **Subtle Meta Ink:** `#52525B` (`muted`)
- **Hairline Divider:** `#E5E2DA` (`outline`)
- **Pricing & Savings Accent (Crisp Emerald Green):** `#15803D` (`light.secondary`, paired with `#FFFFFF` `on-secondary`)
- **Savings Tint Surface:** `#ECFDF5` (`light.secondary-tint`)
- **Primary Action CTA (Blaze Tangerine):** `#FF5500` (`light.primary`, paired with `#111111` `on-primary`)
- **Sticker Highlight (Saffron Yellow):** `#FFC700` (`light.tertiary`, paired with `#111111` `on-tertiary`)

```yaml
colors:
  muted: "#52525B"
  outline: "#E5E2DA"
  ink: "#111111"
  on-ink: "#FFFFFF"
  light:
    primary: "#FF5500"
    on-primary: "#111111"
    secondary: "#15803D"
    on-secondary: "#FFFFFF"
    secondary-tint: "#ECFDF5"
    tertiary: "#FFC700"
    on-tertiary: "#111111"
    surface: "#F8F6F1"
    on-surface: "#111111"
    surface-container: "#FFFFFF"
    on-surface-variant: "#3F3F46"
```

## Typography

Breeze. pairs **Bricolage Grotesque** (ExtraBold 800, tight `-0.02em` tracking) for kinetic hero banners, section headers, and stickers with **Plus Jakarta Sans** (500, 600, 700, 800) for all UI controls, dish titles, secondary copy, prices, and bill rows—using `tabular-nums` on every number so rupee columns align cleanly.

```yaml
typography:
  display-xl:
    fontFamily: "Bricolage Grotesque"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.02em
  display-xl-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 26px
    letterSpacing: -0.02em
  price-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.02em
  price-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: -0.01em
  price-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0em
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0em
  title-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0em
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0em
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.01em
```

## Layout & Spacing

Mobile-first 390px viewport with strict `16px` left/right page margins on every screen, a `12px` column gap on 2-column dish grids, identical `56px` top header height, and identical `64px` 4-tab bottom bar height across all main screens. Every spacing step follows the 8px scale (`8, 12, 16, 24, 32px`).

```yaml
spacing:
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
  header-h: 56px
  bottom-nav-h: 64px
```

## Elevation & Depth

Flat editorial precision. Cards use Pure White (`#FFFFFF`) on Warm Paper (`#F8F6F1`) with a crisp `1px solid #E5E2DA` border and zero blurry shadows. Thermal receipts and comparison splits use dashed `1px` `#E5E2DA` rules. Tilted die-cut stickers (`-4deg`) use flat `#FFC700` or `#111111` fills with crisp contrast.

## Shapes

Cards use `16px` (`rounded-lg`) corners; top 3:4 hero stage banners use `20px` (`rounded-xl`) corners; primary CTA buttons and search pills use `9999px` (`rounded-full`) or `12px` (`rounded-md`) for action bars; die-cut stamps use sharp `4px` (`rounded-sm`) corners.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, tactile state feedback. Steppers, tab underlines, and bottom sheets transition cleanly without bouncing or looping. Nothing pulses, blinks, or animates continuously.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Sharp, witty, direct consumer copy that exposes checkout bloat without sounding corporate.
- **Tone:** Confident, plain-spoken, zero fluff.
- **Capitalisation:** Sentence case for UI copy and dish names; ALL CAPS for tilted die-cut stamps (`UNDER ₹99`, `NO APP TAX`, `NO MARKUP`).
- **Action Labels:** Specific verb-first actions (`Drop Here`, `Add Door Details & Pay`, `Order Again`, `Ping me when you land`).
- **Numbers:** Tabular `Plus Jakarta Sans` (`tabular-nums`) for all `₹` amounts, ETAs, distances, and `Kitchen Name · Elsewhere ₹185` comparisons.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
