# General Assembly Hub — Design System

## Design Principles

| Principle                | Expression                                                    |
| ------------------------ | ------------------------------------------------------------- |
| **Elegant**              | Serif display type, generous whitespace, refined gold accents |
| **Premium**              | Cinematic shadows, glass surfaces, gradient CTAs              |
| **Spiritual but modern** | Deep midnight palette, sage tones, calm motion                |
| **Cinematic**            | Hero gradients, glow effects, staggered entrance animations   |
| **Minimal**              | Restrained component set, no visual noise                     |
| **Mobile-first**         | Bottom tab bar, fixed mobile CTA, sticky hero patterns        |

## Design Tokens

Import tokens programmatically:

```ts
import { colors, spacing, typography, motion, radius } from "@gah/ui";
```

CSS custom properties are available globally via `@gah/ui/styles.css`.

### Color Palette

| Token          | Hex       | Usage                     |
| -------------- | --------- | ------------------------- |
| `midnight-900` | `#0B1020` | Primary backgrounds, text |
| `ivory-100`    | `#FAF8F4` | Page background           |
| `gold-400`     | `#C9A962` | Primary accent, CTAs      |
| `mist-500`     | `#6B7D8F` | Muted text                |
| `sage-400`     | `#8B9A8B` | Secondary accent          |
| `wine-500`     | `#4A2C40` | Rare emphasis             |

### Typography

| Variant         | Font               | Size (mobile)  |
| --------------- | ------------------ | -------------- |
| `display-xl`    | Cormorant Garamond | 48px           |
| `display-lg`    | Cormorant Garamond | 40px           |
| `h1`–`h3`       | Display / Sans     | 32–20px        |
| `body-lg/md/sm` | DM Sans            | 18–14px        |
| `overline`      | DM Sans            | 11px uppercase |

Load fonts in the web app via `next/font/google` (see `apps/web/src/app/layout.tsx`).

### Spacing (8pt grid)

`8 · 16 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128 · 160`

CSS: `--gah-space-1` through `--gah-space-20`

## Motion Guidelines

| Pattern        | Duration | Easing      | Usage               |
| -------------- | -------- | ----------- | ------------------- |
| Page enter     | 700ms    | `cinematic` | Hero content reveal |
| Card hover     | 200ms    | `gentle`    | Elevation lift      |
| Button press   | 100ms    | `standard`  | Scale feedback      |
| Skeleton pulse | 1000ms   | `standard`  | Loading shimmer     |
| Success reveal | 400ms    | `enter`     | Confirmation states |

**Rules:**

- Motion must feel intentional, never decorative
- All animations respect `prefers-reduced-motion`
- Use `gah-animate-delay-*` for staggered hero sequences

## Components

```tsx
import {
  Button,
  ButtonLink,
  Text,
  Card,
  CardHeader,
  CardBody,
  Navigation,
  TabBar,
  BottomMobileCTA,
  HeroCTA,
  StickyHeroBar,
  Skeleton,
  SkeletonText,
  SkeletonCard,
  EmptyState,
  SuccessState,
  Page,
  Container,
  Hero,
  Section,
} from "@gah/ui";
```

### Buttons

Variants: `gold` (default) · `primary` · `secondary` · `ghost` · `inverse`

Sizes: `sm` · `md` · `lg`

### Cards

Variants: `elevated` · `flat` · `glass` · `dark`

### Navigation

- `Navigation` — sticky top bar (desktop links + mobile brand)
- `TabBar` — fixed bottom tabs (mobile only, hidden ≥768px)

### CTAs

- `BottomMobileCTA` — fixed bottom action bar with safe-area support
- `HeroCTA` — sticky actions within hero sections
- `StickyHeroBar` — compact bar below nav during scroll

### States

- `Skeleton` / `SkeletonText` / `SkeletonCard` — loading placeholders
- `EmptyState` — zero-data with optional cinematic glow
- `SuccessState` — confirmation with ring animation
