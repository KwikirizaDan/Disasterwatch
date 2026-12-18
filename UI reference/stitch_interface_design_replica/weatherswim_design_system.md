---
name: "WeatherSwim"
description: "Environmental telemetry and air quality monitoring dashboard with a light glassmorphic map canvas and high-contrast data cards."
---

## Overview

WeatherSwim is an environmental intelligence and carbon-monitoring platform designed for sustainability agencies and urban operations teams. The interface pairs a full-bleed, light-toned geographic map canvas with floating frosted-glass telemetry pills and crisp white analytics cards. The mood is calm, technical, and authoritative: generous breathing room, restrained typography, and semantic color encoding reserved strictly for environmental metrics (air quality, CO₂ concentration, wind flow, and carbon offset).

## Colors

The palette anchors on a deep botanical green (`#006B2C`) for primary environmental actions and brand identity, paired with crisp white surfaces (`#FFFFFF`) and deep charcoal-green ink (`#171D16`) for high-legibility telemetry. Mode-agnostic telemetry accents encode specific environmental signals (humidity, temperature, moderate pollution, high CO₂ concentration, and live green offset).

```yaml
colors:
  brand-green: "#1CA64D"
  brand-mint: "#43C265"
  cyan-humidity: "#0EA5E9"
  orange-temp: "#F97316"
  amber-warning: "#EAB308"
  coral-high: "#EF4444"
  dark-card: "#141816"
  on-dark-card: "#FFFFFF"
  dark-card-muted: "#9CA3AF"
  light:
    primary: "#006B2C"
    on-primary: "#FFFFFF"
    primary-container: "#00873A"
    on-primary-container: "#F7FFF2"
    secondary: "#3B6842"
    on-secondary: "#FFFFFF"
    secondary-container: "#BAECBC"
    on-secondary-container: "#406C46"
    tertiary: "#A72D51"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F4FCF0"
    on-background: "#171D16"
    surface: "#FFFFFF"
    surface-dim: "#D5DCD1"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF6EA"
    surface-container: "#E9F0E5"
    surface-container-high: "#E3EADF"
    surface-container-highest: "#DDE5D9"
    on-surface: "#171D16"
    surface-variant: "#D9E6D5"
    on-surface-variant: "#3E4A3D"
    outline: "#6E7B6C"
    outline-variant: "#BDCABA"
    inverse-surface: "#171D16"
    inverse-on-surface: "#FFFFFF"
    inverse-primary: "#62DF7D"
```

## Typography

**Mulish** provides clean geometric clarity for headlines, KPI numerals, and brand marks. **Instrument Sans** handles all navigation, labels, and chart annotations with high legibility at small sizes. **Spline Sans Mono** is reserved for tabular timestamps and sensor codes. All numeric metrics use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Mulish"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop dashboard uses a full-bleed viewport-anchored map canvas (`1280px+`) with floating top navigation and a 12-column bottom analytics dock (`gap: 16px`, `page-margin: 24px`). A strict 4px/8px spacing scale governs internal card padding and element gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  page-margin: 24px
```

## Elevation & Depth

Floating UI over the map uses **Glassmorphism** (`bg-light-surface/90 backdrop-blur-md`) paired with soft ambient shadows (`0 8px 30px rgba(23, 29, 22, 0.08)`) and subtle hairline borders (`border-light-outline-variant/40`). Bottom analytics cards sit on solid crisp white (`bg-light-surface`) with diffused elevation so charts remain high-contrast and scannable over the underlying map contours.

## Shapes

Pill geometry (`rounded-full`) defines navigation tabs, search inputs, map action buttons, and circular floating map telemetry badges. Analytics cards use generous rounded corners (`rounded-xl`, `20px`) while nested dark callout cards step down to `rounded-lg` (`14px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 14px
  lg: 18px
  xl: 22px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Tab switches, map control hovers, and tooltip appearances settle within `150ms` using an ease-out curve. Nothing loops decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, factual, and calm. Sensor metrics lead with the value and unit (`23 °C`, `84 %`, `7.5 km/hours`), followed by an uppercase micro-label (`TEMPERATURE`, `HUMIDITY`).
- **Capitalisation:** Title Case for card headings (`Pollution Trend Analysis`, `Air Flow Status`, `Carbon Monitoring`) and navigation items; uppercase micro-labels for map sensor categories and time-range pills (`REAL TIME`, `WEEKLY`, `MONTHLY`, `YEARLY`).
- **Numbers, dates, and units:** Tabular figures throughout; dates formatted as `March 24, 2026` and 24-hour timestamps (`06:00`–`20:00`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
