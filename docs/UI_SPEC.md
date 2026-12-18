# UI_SPEC.md

Screens, routes, components, states and behavior. Visual tokens are in DESIGN.md. Data contracts are in SPECS.md.

## 1. Routes

| Route | Screen | Access |
|---|---|---|
| `/` | Home dashboard | public |
| `/d/[slug]` | Disaster details | public |
| `/report` | Report an incident | public |
| `/report/[code]` | Report status | public (with code) |
| `/alerts` | Subscribe and manage alerts | public, OTP login |
| `/my` | My places and subscriptions | subscriber |
| `/staff` | Staff home (queue, drafts) | staff |
| `/staff/reports` | Review queue | verifier |
| `/staff/d/[id]` | Edit disaster, figures, media | verifier, editor |
| `/staff/alerts` | Drafts and approvals | alert_approver |
| `/admin` | Users, orgs, keys, sources | admin |
| `/developers` | API docs and keys | org_admin |
| `/about`, `/privacy`, `/terms` | Static | public |

URL state: `?t=<ISO time>` is the selected time. `?layers=` for toggles. `#<name>` only for simple named views.

## 2. Global state

```ts
type UIState = {
  selectedTime: string | 'live';  // single source of truth for the dial
  activeDisasterId?: string;
  layers: Record<string, boolean>;
  sheetSnap: 'peek' | 'half' | 'full'; // mobile
  baseStyle: 'light' | 'satellite';
};
```
- Server data lives in TanStack Query. UI state in a small store (for example Zustand) synced to the URL for `selectedTime` and `layers`.
- Changing `selectedTime` invalidates snapshot, figures and chart queries for the active disaster. Prefetch neighbors.

## 3. Home dashboard

Elements:
1. **Top bar:** logo, nav (Overview, Alerts, Report), search (places and disasters), Subscribe button, account.
2. **Live update strip:** latest verified update ("Water level rising in Bundibugyo, 14:20"). Tap opens the disaster.
3. **Map:** Mapbox full-screen. Radar pings for verified events. Click a ping to preview the disaster in the cover card.
4. **Alert badge** on the map: "6 districts affected" or count of active alerts.
5. **Bottom cards:**
   - **Stats and trend card:** key figures for the selected disaster or region, line chart over time, tabs (Live, Week, Month, Year). Marker follows `selectedTime`.
   - **Time dial card:** the dial and Live button.
   - **Disaster cover card:** cover image, title, status, date range. Carousel when several disasters are active. Tap opens `/d/[slug]`.
6. **Map controls:** layers, zoom, locate me.

States:
- Loading: static map preview, skeleton cards.
- Empty: "No active disasters right now. Report an incident or subscribe for alerts."
- Error: "Could not load updates. Showing data from 14:10. Retry."
- Offline: banner "You are offline. Showing last saved data."
- Live socket disconnected: small "Reconnecting" chip, polling continues.

## 4. Disaster details page `/d/[slug]`

Layout (desktop): map left, side panel right, bottom row for stat buttons and dial.

**Header:** title, hazard, status pill, location, start date, Share and Export (sitrep) buttons.

**Map:** blast radius polygon for `selectedTime`, pings for events and reports, facilities layer toggle, affected district outlines. Layers: Satellite, Rainfall, Facilities, Population.

**Side panel (top to bottom):**
1. Cover image.
2. Gallery strip with count.
3. Latest updates feed (time, text, source, verification label).
4. Response summary (who is responding, resources) from Neo4j data when available.
5. Report an update button.

**Stat buttons:** Deaths, Missing, Injured, Displaced, Homeless, Houses damaged, Districts affected.
- Each shows the number at `selectedTime`, change vs previous day, verification chip, "updated 2 h ago".
- Tap opens a sheet: breakdown by district, chart over time, source list.

**Dial:** controls `selectedTime`. Ticks for key events from `/timeline`. Event label updates in the center.

**Time travel behavior:**
- When `selectedTime` is in the past, show a banner: "Viewing 14 Mar, 14:00. Return to live".
- Radar pings become static for past events.
- Stats, blast radius, gallery (items taken before that time), and updates all filter to that time.

**Mobile:** map full screen, header collapses to title and status. Bottom sheet tabs: Overview, Stats, Gallery, Updates. Scrubber above the sheet.

## 5. Report flow `/report`

Steps (single page, progressive):
1. **What happened:** hazard chips (Flood, Fire, Landslide, Storm, Earthquake, Drought, Other), short text.
2. **Where:** use my location, or search a place, or tap the map. Show "Approximate location is fine".
3. **Photos:** optional, up to 4, compressed in the browser, location metadata handled per privacy rules.
4. **Contact:** optional phone for follow-up. Explain how it is used.
5. **Send report** button (Turnstile check). Success screen shows the tracking code and what happens next.

Rules:
- Works with poor connectivity: queue the submission and retry, show "Saved, will send when online".
- Do not require login.
- Never show other people's reports before verification.

**Report status page:** shows Received, Under review, Linked to disaster, or Not published, with a short plain explanation.

## 6. Alerts and subscriptions `/alerts`

1. Enter phone number, Turnstile, receive OTP.
2. Choose places (search, use my location, or pick district and parish). Explain that approximate areas protect privacy.
3. Choose hazards, minimum severity, language, channels (SMS, WhatsApp, web push), quiet hours.
4. Consent text with version, then **Subscribe to alerts**.
5. `/my` lets them edit places and preferences and **Delete my data**.

Show an example alert in the chosen language before confirming.

## 7. Staff console

**Review queue `/staff/reports`:**
- Table (TanStack Table): time, hazard, place, channel, confidence, AI summary, photos.
- Row opens a split view: report details left, map and nearby disasters right.
- Actions: Link to disaster, Create disaster, Mark duplicate, Reject (reason required).
- AI fields are labeled "Suggested" with confidence. Staff edit before accepting.
- Keyboard shortcuts for speed (next, link, reject).

**Disaster editor `/staff/d/[id]`:**
- Status, severity, summary, cover image.
- Figures form: metric, value, area, verification level, source, as-of time. Saving appends a new row. History list shows previous values and who changed them.
- Media: upload, AI flags shown, approve or reject, caption and credit required.
- Updates: write a public update, choose to publish.
- Sitrep: Generate draft, edit, approve, export PDF.

**Alert drafts `/staff/alerts`:**
- Draft list with source (risk rule, user, AI suggestion).
- Detail: map of target area, estimated recipients, text in each language, cost estimate.
- Two-person approval for critical alerts when two approvers exist.
- **Approve and send** with TOTP step-up. After sending, show progress (queued, sent, delivered, failed).
- **Correction** action creates a linked correction draft.

**Admin `/admin`:** users and roles with area scope, organizations, API keys, sources health and thresholds, audit log viewer.

## 8. Component inventory

| Component | Notes |
|---|---|
| `MapShell` | Mapbox instance, style toggle, layers, resize handling |
| `PingLayer` | Canvas pulse symbol layer, severity speeds, reduced-motion fallback |
| `BlastRadiusLayer` | Polygon fill and outline for a snapshot |
| `TimeDial` | Rotary and linear variants, snaps to snapshot times, ticks |
| `GlassPanel` | Panel with blur and fallback |
| `StatsCard` | Figures, trend chart, tabs |
| `StatButton` | Number, change, verification chip, source and age |
| `FigureSheet` | Breakdown by district with chart |
| `CoverCard` | Image, title, status, link |
| `Gallery` | Lazy strip, lightbox, sensitive image blur |
| `UpdateFeed` | Timeline of updates |
| `StatusPill`, `SeverityChip`, `VerificationChip` | Text plus shape plus color |
| `BottomSheet` | Mobile, three snap points, drag handle, keyboard accessible |
| `LiveStrip` | Latest update |
| `AlertBanner` | Critical alert for my places |
| `ReportForm` | Multi-step with offline queue |
| `PlacePicker` | Search, map tap, district and parish picker |
| `ReviewTable`, `ReportDetail` | Staff queue |
| `FigureForm`, `MediaReview`, `AlertDraftEditor` | Staff tools |
| `ConnectionStatus` | Socket and offline state |

## 9. Real-time behavior in the UI

- Connect the socket after first paint. Subscribe to `global:critical`, `disaster:{id}` for the open page, and `user:{id}` if logged in.
- On `event.created` add a ping with a one-time highlight, and update the live strip.
- On `snapshot.new` update the latest snapshot. If the user is viewing the past, do not move the dial, show a "New update, return to live" chip.
- On `alert.published` for the user's place show the alert banner.
- On reconnect call resume or refetch.

## 10. Empty, loading and error copy (examples)

- Report sent: "Report sent. Your tracking code is AFD-7Q4K2M. A reviewer will check it."
- Rejected report: "This report was not published. It did not match a verified incident."
- Offline: "You are offline. You can still send a report. It will go out when you reconnect."
- Figure label help: "Estimated means calculated from population data. Confirmed means verified by an official source."
- Alert sent confirmation: "Alert sent to about 2,400 people in Bundibugyo."
- Time travel banner: "Viewing 14 Mar, 14:00. Return to live."

## 11. Analytics and privacy in the UI

- Privacy-friendly analytics only (page views, feature use). No tracking of report content or locations.
- Cookie notice only if non-essential cookies are used.
- Consent text versioned and stored with the subscription.

## 12. Test checklist for UI

- Dial changes map, stats, chart, gallery and updates together.
- Dial works with touch, mouse, keyboard and screen reader.
- Mobile sheet usable one-handed. Controls reachable by thumb.
- Reduced motion and reduced transparency modes look correct.
- Verification labels visible on every figure.
- Works on a mid-range Android on 3G. Offline report queue works.
- Staff cannot approve their own alert if a second approver is required.
