# DESIGN.md

Visual system for AFD. The brief pins the direction: a full-screen map as the page background with frosted glass panels floating on top. Everything below serves that.

## 1. Design intent

- **Subject:** a live disaster picture for responders and the public worldwide, beginning with a Uganda pilot.
- **Primary job:** let someone see where, how bad, and what changed, in seconds, on a phone in sunlight.
- **Memorable element:** the time dial. One control that moves the whole page through the disaster's history. Everything else stays quiet.
- **Tone:** calm, factual, trustworthy. Not alarmist. Color is reserved for severity and verification, so it always means something.

## 2. Principles

1. **The map is the page.** Panels are small, translucent and movable out of the way.
2. **Color carries meaning only.** Red, orange and amber are hazard severity. Green is verified. Nothing decorative uses those hues.
3. **Say how sure we are.** Every number shows a label: Confirmed, Estimated or Unverified, plus source and age.
4. **Legible first.** Large numbers, 16 px minimum body text, high contrast over the map.
5. **One motion idea.** Radar pings on live events, and the dial. No scattered entrance animations.
6. **Works on cheap phones.** Glass effects degrade to solid panels. Small assets.

## 3. Color tokens

All colours live in `frontend/app/globals.css`, in three layers. Change colours only there.

1. **Palette** (`--palette-*`): the only raw colour values, for example `--palette-green-700: #006b2c`.
2. **Semantic tokens**: the standard shadcn set (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1..5`, `--sidebar-*`), each with a `-foreground` pair, plus AFD extensions named the same way: `--inverse`, `--success`, `--info`, `--unverified`, `--float` / `--float-border` / `--shadow-float`, `--glass*` and the hazard severities. Light values are on `:root`, dark values on `.dark`. Each points at a palette value.
3. **Aliases**: legacy names (`ink`, `water`, `mist`, `ash`, `line`, `ok`, `est`, `unv`, `brand`) resolve to semantic tokens so older code keeps working. New code uses the semantic names.

In components, use the Tailwind utilities generated from the semantic tokens (`bg-primary text-primary-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-inverse text-inverse-foreground`) and the `surface-float` utility for controls floating over a map. Never put hex values in components. shadcn components added with the CLI pick the tokens up automatically.

To retheme: change a palette value, or point a semantic token at a different palette value.

Brand (light theme):

| Token | Palette | Hex | Use |
|---|---|---|---|
| `--primary` | green-700 | `#006B2C` | Primary actions, links, focus ring, selected states |
| `--background` | neutral-25 | `#F6F8FA` | Page background: cool grey, only slightly darker than cards |
| `--card` / `--popover` | neutral-0 | `#FFFFFF` | Surfaces, menus |
| `--muted` | neutral-50 | `#F1F3F6` | Tinted surfaces, inputs |
| `--foreground` | neutral-900 | `#1A1D29` | Text |
| `--muted-foreground` | neutral-500 | `#6B7280` | Secondary text (4.6:1 on the page) |
| `--border` | neutral-100 + 4% green | `#ECEEF2` tinted | Dividers, borders: barely there |

Shadows: soft, wide blur, very low opacity. `shadow-card` for panels and cards, `shadow-pop` for menus, dialogs and controls floating over a map (`surface-float` uses it), `shadow-action-bar` for bars pinned to the bottom edge. Dark mode uses the ink ramp (`#0F1115` page, `#171A21` cards, `#1C2029` popovers) with stronger shadows.

Radius: one small radius (`--radius: 0.25rem`, Tailwind `rounded-sm`) for every panel, control, chip and button. All `rounded-*` steps and `--radius-panel/-control/-chip` resolve to it, so changing `--radius` re-rounds the whole UI. Only dots, avatars, icon badges and slider thumbs stay fully round.

Status colors (semantic only, same in light and dark):

| Meaning | Token | Hex |
|---|---|---|
| Watch | `--sev-watch` | `#E3B505` |
| Warning | `--sev-warning` | `#E8710A` |
| Critical | `--sev-critical` | `#C8261B` |
| Confirmed or verified | `--success` | `#1B7F4B` |
| Estimated | `--info` | `#1F6F8B` |
| Unverified | `--unverified` | `#6B7280` |

Glass falls back to a solid surface when `backdrop-filter` is unsupported or the user prefers reduced transparency.


Contrast rules: text over glass must reach 4.5:1 against the lightest and darkest map areas behind it. Use a slightly stronger glass (0.82) for text-heavy panels. Never place severity colors as text on severity-colored backgrounds.

## 4. Typography

- **Display and numbers:** Bricolage Grotesque (Google Fonts, open license). Used for the disaster title, stat numbers and dial label.
- **Body and UI:** Public Sans (Google Fonts, open license). Clear, humanitarian and government-friendly, with tabular figures for numbers.
- Self-host fonts with `font-display: swap` and subset to Latin. Provide system fallbacks.
- Use tabular numerals for all figures (`font-variant-numeric: tabular-nums`).

Scale (rem, 16 px base):

| Token | Size / line height | Use |
|---|---|---|
| `text-xs` | 0.8125 / 1.2 | Timestamps, source labels (never below 13 px) |
| `text-sm` | 0.9375 / 1.4 | Secondary text |
| `text-base` | 1 / 1.5 | Body |
| `text-lg` | 1.25 / 1.35 | Card titles |
| `text-xl` | 1.75 / 1.2 | Disaster title |
| `text-stat` | 2.25 to 3 / 1 | Stat numbers (Bricolage, semibold) |

Rules: sentence case. No all caps labels. Line length under 70 characters. Do not accent a single word in a heading.

## 5. Layout

Breakpoints: `sm` 0, `md` 768, `lg` 1200.

**Home dashboard (desktop):**
```
+--------------------------------------------------------------+
| logo   Overview  Map  Alerts  Report     search   [Subscribe] |  floating top bar
|                                                              |
|   [Live update strip: latest verified update]               |
|                                                              |
|          FULL-SCREEN MAPBOX MAP (radar pings, overlays)     |
|                                  [layers][zoom][locate]      |
|                                                              |
| +-----------------+ +--------------+ +--------------------+ |
| | Stats and trend | |  Time dial   | | Disaster cover     | |
| +-----------------+ +--------------+ +--------------------+ |
+--------------------------------------------------------------+
```

**Disaster page (desktop):** map fills the left 70 percent, right 30 percent is a glass side panel (cover image, gallery, updates). Bottom row holds stat buttons and the time dial.

**Mobile:** map full screen. Top strip: status pill and live update. Bottom sheet with three snap heights (peek, half, full) holds the cards as tabs: Stats, History, Disaster. The dial becomes a horizontal scrubber pinned above the sheet. Controls sit bottom right within thumb reach.

Alignment: left aligned text. Numbers right aligned in tables.

## 6. Components

**Glass panel**
- Background `--glass`, `backdrop-filter: blur(var(--glass-blur))`, 1 px `--line` border, radius `--radius-panel`, soft shadow only to separate from map.
- Different radii by role: panels 20 px, controls 12 px, chips full.

**Radar ping (map marker)**
- Core dot 14 px with 2 pulsing rings (scale 1 to 4, fade out over 2 s, second ring delayed 1 s).
- Color by severity. Critical pings faster (1.4 s), watch slower (2.6 s).
- Implemented as a canvas image in a symbol layer for performance. CSS markers only for the selected disaster.
- Past events (when the dial is in the past) draw as static dots with a faint ring.
- Respect `prefers-reduced-motion`: static ring, no animation.

**Time dial (signature element)**
- Rotary knob with a ridged edge and a pointer. Drag around, scroll, or use arrow keys. Snaps to snapshot times.
- Center shows the date and a short event label, for example "Day 3, 14:00. Flooding spreads".
- Outer ring has ticks for key events (first report, alert issued, peak, response arrives). Tick color follows severity.
- A `Live` button returns to now. When live, the center shows a small pulsing dot.
- Mobile: horizontal scrubber with the same ticks and a draggable thumb.
- Accessibility: `role="slider"`, `aria-valuetext` with the full date and label, keyboard arrows (step), PageUp and PageDown (day), Home and End (start and live).

**Stat button**
- Number in Bricolage, label in Public Sans, change since previous day with a small arrow.
- Verification label as a text chip: Confirmed, Estimated or Unverified (text plus shape, not color alone).
- Tap opens a breakdown sheet by district with a chart over time.

**Cover card**
- Image with disaster title, hazard, date range, status pill. Whole card is the link. Image has a dark gradient only behind text.

**Gallery**
- Horizontal strip, lazy loaded, tap for full-screen view with caption, location, credit and verification status. Blurred preview option for sensitive images with a "Show image" control.

**Status pill:** Unverified, Active, Contained, Recovery, Closed.

**Chart style:** line charts with one accent line, a vertical marker at `selectedTime`, forecast shown dashed, severity bands as faint background. No gradients as decoration.

**Alert banner:** appears at the top for critical alerts in the user's places. Plain text, area, time, one action.

## 7. Map styling

- Base: Mapbox Light (muted) so hazards stand out. Toggle to Satellite Streets. Check current style versions in Mapbox docs.
- Blast radius: filled polygon with a severity gradient from edge to core, 35 to 55 percent opacity, outline 1.5 px.
- Heat or risk layers use a single-hue ramp except severity zones.
- Labels for districts at low zoom, parishes at high zoom.
- Keep map controls minimal: layers, zoom, locate me.

## 8. Imagery and icons

- Lucide icons, 1.75 px stroke, 20 px default.
- Photos: compressed (WebP or AVIF), max 1600 px wide, with 400 px thumbnails. Strip location metadata on public copies.
- No stock disaster imagery as decoration. Use real, approved, credited photos only.

## 9. Motion

- Allowed: radar pings, dial movement, sheet snapping, chart marker follows the dial.
- Transitions answer user actions (open, expand, confirm), 150 to 250 ms ease-out.
- No staggered entrance animations. No hover effects on every card.
- Honor `prefers-reduced-motion`.

## 10. Content and voice

- Plain verbs, sentence case, active voice. Name things by what people understand.
- Buttons say what happens: "Send report", "Subscribe to alerts", "Approve and send".
- The same action keeps the same name in buttons, toasts and logs.
- Errors say what happened and how to fix it. No apologies, no vague text.
- Empty states invite action ("No reports yet. Send the first one.").
- Casualty language: factual and respectful. Use "people displaced", "people missing", "deaths".
- Always show source and age for figures: "Confirmed by Bundibugyo District Office, updated 2 hours ago".

## 11. Accessibility checklist

- WCAG 2.2 AA contrast, visible focus rings (2 px Water outline with offset).
- Everything on the map has a list alternative (events list, text summary).
- Do not rely on color alone for severity: add icon shape and text.
- Touch targets at least 44 px.
- Screen reader labels for the dial, stat buttons and map controls.
- Respect reduced motion and reduced transparency.
- Support 200 percent zoom and text scaling.

## 12. Low-bandwidth and low-end device rules

- Initial JS budget target under 200 KB gzipped before the map library.
- Lazy load Mapbox and gallery. Show a static preview image while the map loads.
- Fall back from blur to solid panels on devices that struggle (use a simple performance check or the reduced-transparency setting).
- Cache the last known disaster list for offline viewing of stale data with a clear "offline, last updated" label.
