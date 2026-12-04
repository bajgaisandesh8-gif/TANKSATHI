---
name: "TankSathi Design System"
description: "Clean, trustworthy SaaS design system for TankSathi — Nepal's water tank and septic tank maintenance booking platform."
---

## Overview

TankSathi is a modern home and commercial maintenance service booking platform in Nepal connecting households, hotels, hostels, schools, and offices with verified water tank cleaning and septic tank maintenance providers. The design system embodies **Corporate / Modern** clarity and **Minimalism**: generous whitespace, crisp typographic hierarchy, pure white cards resting on a cool off-white canvas (`#F8FAFC`), and a grounded palette of Deep Navy (`#102A43`), Teal (`#0D9488`), and Fresh Aqua (`#5EEAD4`). Every interface feels like a funded, dependable utility startup—never cluttered, never decorative for its own sake.

## Colors

The palette anchors on **Deep Navy** (`#102A43`) for authority and primary navigation, **Teal** (`#0D9488` / `#0F766E`) for interactive service actions and progress states, and **Fresh Aqua** (`#5EEAD4`) for restrained highlights on dark navy surfaces. Neutral surfaces step cleanly from pure white cards (`#FFFFFF`) over an off-white background (`#F8FAFC`) with dark slate typography (`#0F172A` and `#475569`).

- **Primary (`#102A43`):** Deep Navy for primary CTAs, active navigation states, and brand anchors.
- **Brand Teal (`#0D9488`) & Secondary (`#0F766E`):** Secondary actions, verified badges, and active workflow steps (`#0F766E` ensures >= 4.5:1 contrast with white text).
- **Accent (`#5EEAD4`):** Fresh Aqua used sparingly for highlights on Deep Navy surfaces and subtle icon accents.
- **eSewa Green (`#60BB46`):** Recognizable eSewa payment option branding.
- **Semantic Status:** Emerald (`#047857`), Amber (`#B45309`), and Crimson (`#B91C1C`) with soft tinted containers for booking, verification, and payment statuses.

```yaml
colors:
  brand-navy: "#102A43"
  brand-teal: "#0D9488"
  accent: "#5EEAD4"
  on-accent: "#102A43"
  esewa: "#60BB46"
  on-esewa: "#3C3C3C"
  success: "#047857"
  on-success: "#FFFFFF"
  success-container: "#ECFDF5"
  on-success-container: "#065F46"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FFFBEB"
  on-warning-container: "#92400E"
  error: "#B91C1C"
  on-error: "#FFFFFF"
  error-container: "#FEF2F2"
  on-error-container: "#991B1B"
  info: "#0369A1"
  on-info: "#FFFFFF"
  info-container: "#F0F9FF"
  on-info-container: "#075985"
  light:
    primary: "#102A43"
    on-primary: "#FFFFFF"
    primary-container: "#E2E8F0"
    on-primary-container: "#102A43"
    secondary: "#0F766E"
    on-secondary: "#FFFFFF"
    secondary-container: "#CCFBF1"
    on-secondary-container: "#115E59"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#F8FAFC"
    on-surface: "#0F172A"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F5F9"
    surface-container: "#E2E8F0"
    surface-container-high: "#CBD5E1"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#E2E8F0"
```

## Typography

**Inter** is used across all display, headline, title, body, and label roles for crisp screen legibility and tabular numeric alignment (`tabular-nums`) in booking tables, pricing in NPR, and timestamps. **JetBrains Mono** is used for booking codes and eSewa transaction references. Every level larger than `32px` defines a `-mobile` counterpart.

Icons: Lucide

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

TankSathi uses a **Fixed-Max-Width Grid** (`1280px` max width) for marketing and discovery pages, and a **Fluid Workspace Grid** with a persistent `256px` left sidebar for Customer, Service Provider, and Admin dashboards on desktop (`lg:`), collapsing into a compact top bar and slide-over drawer on tablet and mobile. Spacing follows a strict `4px` / `8px` scale.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Cards sit on pure white (`#FFFFFF`) over the off-white (`#F8FAFC`) canvas, separated by crisp `1px` borders (`#E2E8F0`) and subtle ambient shadows (`0 1px 3px rgba(16, 42, 67, 0.06)`). Glassmorphism, backdrop blurs, and heavy drop shadows are avoided to preserve clarity and fast scanning.

## Shapes

Rounded corners are consistent and restrained: `8px` for buttons and form inputs, `12px` for cards and panels, `16px` for feature containers and modals, and `9999px` (`full`) for status badges and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Micro-interactions are understated and functional: button hover states, focus rings, and drawer transitions animate only `opacity`, `transform`, and `color` within `150ms–250ms`. No decorative looping animations.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is direct, plain-spoken, and trustworthy—written for Nepal households, property managers, and service technicians.

- **Capitalisation:** Sentence case for body copy, form labels, and descriptions; concise Title Case for navigation items and card headings.
- **Currency & Units:** Nepali Rupees formatted as `NPR 2,500`, tank capacities in liters (`1,000L`, `5,000L`), and locations using real Kathmandu Valley / Nepal municipalities (e.g., Lalitpur, Baneshwor, Patan, Pokhara).
- **Honesty & Verification:** Never display unverified providers as verified; clearly mark sample metrics or reviews as placeholders where real data is not yet connected.
- **Action Labels:** Verb-first labels such as `Book a Service`, `Explore Service`, `Pay with eSewa`, `Approve Provider`, and `Mark as Completed`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
