# Action For Disaster brand

## Brand idea
A location pin marks where a hazard is happening; the rising arrow signals timely, coordinated action. The mark draws the pin as a risk contour, with an inner contour ring and a hazard point at its centre, like the risk zones on the map. The orange action arrow rises from the hazard point through the rings. The mark uses the AFD design palette and keeps orange reserved for the action cue. The platform serves communities worldwide, with special care for places where connectivity, devices, and response resources are limited.

## Name and message
- Full name: Action For Disaster
- Short name: AFD
- Tagline: See risk. Take action.
- Audience: communities, responders, and aid organizations worldwide.
- Product promise: verified disaster information and practical alerts designed to work across different levels of connectivity and resources.
- Voice: calm, factual, clear, and useful to both the public and responders.

## Color palette
Theme colours are defined once in `frontend/app/globals.css`; see docs/DESIGN.md §3.
- Primary green: `#006B2C` — brand, mark tile, primary actions and links
- Background: `#F4FCF0` — page background
- Text: `#171D16` — text
- Warning orange: `#E8710A` — semantic warning/action cue only

## Logo files
- `frontend/public/brand/afd-mark.svg` — scalable mark for app icon and small placements.
- `frontend/components/layout/Logo.jsx` renders the same mark from theme tokens. The site header shows the mark only, without the name; its link carries the accessible name "Action For Disaster, home".

Keep the mark legible at small sizes. Do not add gradients, decorative hazard colors, or effects that compete with severity indicators.
