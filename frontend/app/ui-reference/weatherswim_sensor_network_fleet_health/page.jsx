import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Sensor Network & Fleet Health | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Sensor Network & Fleet Health.",
};

const interactions = ["\n    const fleetTabs = document.querySelectorAll('.fleet-tab');\n    const fleetCards = document.querySelectorAll('.fleet-card');\n    fleetTabs.forEach((tab) => {\n      tab.addEventListener('click', () => {\n        const filter = tab.getAttribute('data-fleet');\n        fleetTabs.forEach((t) => {\n          t.setAttribute('aria-selected', 'false');\n          t.classList.remove('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n          t.classList.add('text-light-on-surface-variant');\n        });\n        tab.setAttribute('aria-selected', 'true');\n        tab.classList.add('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n        tab.classList.remove('text-light-on-surface-variant');\n        fleetCards.forEach((card) => {\n          const type = card.getAttribute('data-type');\n          const health = card.getAttribute('data-health');\n          const match = filter === 'all' || (filter === 'attention' && health === 'attention') || type === filter;\n          card.hidden = !match;\n        });\n      });\n    });\n\n    document.querySelectorAll('.recalibrate-btn').forEach((btn) => {\n      btn.addEventListener('click', () => {\n        const label = btn.querySelector('[data-design-text-token=\"label-md\"]');\n        if (label) label.textContent = 'Command Queued';\n      });\n    });\n  "];
const referenceStyles = "\n    .material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons {\n      display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle;\n    }\n    [hidden] { display: none !important; }\n  ";
const referenceFonts = ["https://fonts.googleapis.com/css2?family=Mulish:wght@600;700;800&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap", "https://fonts.googleapis.com/css2?family=Spline+Sans+Mono:wght@500&display=swap", "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"];

export default function ReferencePage() {
  return (
    <ReferenceScreen bodyClass={"bg-light-background text-light-on-background font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"} interactions={interactions} styles={referenceStyles} fonts={referenceFonts}>
      {/* Source page content converted to JSX. */}
      <div className="min-h-[1024px] w-full flex flex-col bg-light-background" data-stitch-vh={"min-h-[1024px]===min-h-screen"}>
        <header className="relative z-20 flex flex-wrap lg:flex-nowrap items-center justify-between gap-gutter-sm px-gutter-lg pt-gutter-md pb-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <a href={"/ui-reference/weatherswim_dashboard"} className="flex items-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-xs py-gutter-xs shrink-0">
              <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface tracking-tight">
                {"Weather"}
                <span className="text-light-primary">
                  {"Swim"}
                </span>
              </span>
              {" "}
            </a>
            {" "}
            <nav aria-label={"Primary"} className="shrink-0">
              <div data-component-id={"tabs-horizontal"} data-component-type={"tabs"} data-component-variant={"horizontal"}>
                <div role={"tablist"} aria-label={"Primary navigation"} className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface/90 backdrop-blur-md p-gutter-xs shadow-sm border border-light-outline-variant/40">
                  <a href={"/ui-reference/weatherswim_dashboard"} className="nav-tab whitespace-nowrap rounded-full text-light-on-surface-variant px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Dashboard"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                  <a href={"/ui-reference/weatherswim_disputed_items"} className="nav-tab whitespace-nowrap rounded-full text-light-on-surface-variant px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Disputed Items"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                  <a href={"/ui-reference/weatherswim_action_plan"} className="nav-tab whitespace-nowrap rounded-full text-light-on-surface-variant px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Action Plan"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                  <a href={"/ui-reference/weatherswim_documents"} className="nav-tab whitespace-nowrap rounded-full text-light-on-surface-variant px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Documents"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                  <a href={"/ui-reference/weatherswim_research"} className="nav-tab whitespace-nowrap rounded-full text-light-on-surface-variant px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Research"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                  <a href={"/ui-reference/weatherswim_about_us"} className="nav-tab whitespace-nowrap rounded-full text-light-on-surface-variant px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"About Us"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </nav>
            {" "}
          </div>
          {" "}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <form data-component-id={"searchbar-standard"} data-component-type={"searchbar"} data-component-variant={"standard"} role={"search"} className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface/90 backdrop-blur-md px-gutter-md py-gutter-sm border border-light-outline-variant/50 shadow-sm w-36">
              <span className="material-symbols-outlined text-title-sm text-light-on-surface-variant" aria-hidden={"true"}>
                {"search"}
              </span>
              {" "}
              <input id={"sensor-search"} type={"search"} aria-label={"Search sensor nodes or drones"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
              {" "}
              <button type={"submit"} aria-label={"Filter results"} className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface">
                <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                  {"filter_alt"}
                </span>
                {" "}
              </button>
              {" "}
            </form>
            {" "}
            <a href={"/ui-reference/weatherswim_public_alert_broadcasts"} data-component-id={"button-icon"} data-component-type={"button"} data-component-variant={"icon"} aria-label={"Notifications"} className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface/90 backdrop-blur-md text-light-on-surface border border-light-outline-variant/50 shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
              <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
                {"notifications"}
              </span>
              {" "}
            </a>
            {" "}
            <a href={"/ui-reference/weatherswim_system_settings_thresholds"} data-component-id={"button-icon"} data-component-type={"button"} data-component-variant={"icon"} aria-label={"Settings"} className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface/90 backdrop-blur-md text-light-on-surface border border-light-outline-variant/50 shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
              <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
                {"settings"}
              </span>
              {" "}
            </a>
            {" "}
            <a href={"/ui-reference/weatherswim_profile"} aria-label={"Cansaas Agency profile"} className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface/90 backdrop-blur-md pl-1.5 pr-gutter-md py-1.5 border border-light-outline-variant/50 shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
              <span className="w-8 h-8 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary shrink-0">
                <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                  {"asterisk"}
                </span>
                {" "}
              </span>
              {" "}
              <span className="flex flex-col items-start text-left">
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface leading-tight">
                  {"Cansaas Agency"}
                </span>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant leading-tight">
                  {"cansaas.weather.com"}
                </span>
                {" "}
              </span>
              {" "}
              <span className="material-symbols-outlined text-title-sm text-light-on-surface-variant ml-1" aria-hidden={"true"}>
                {"keyboard_arrow_down"}
              </span>
              {" "}
            </a>
            {" "}
          </div>
          {" "}
        </header>
        {" "}
        <main className="flex-1 px-gutter-lg pb-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto">
          <section className="rounded-xl bg-light-surface p-gutter-xl shadow-lg border border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low px-gutter-sm py-0.5 border border-light-secondary-container">
                  <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Mesh Healthy"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"46 / 48 UNITS ONLINE"}
                  </span>
                  {" "}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"98.7% UPTIME (30D)"}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"Sensor Network & Fleet Health"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"Monitor battery reserves, LoRaWAN signal strength, and remote recalibration across field stations and patrol drones."}
              </p>
              {" "}
            </div>
            {" "}
            <div data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className="rounded-lg bg-dark-card text-on-dark-card px-gutter-lg py-gutter-md shadow-md flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-brand-green/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-brand-mint" aria-hidden={"true"}>
                  {"sensors"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col">
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                  {"Telemetry Latency"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-brand-mint tabular-nums">
                  {"180 ms "}
                  <span className="font-body text-body-sm text-dark-card-muted">
                    {"Avg Ping"}
                  </span>
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div data-component-id={"tabs-with-icon"} data-component-type={"tabs"} data-component-variant={"with-icon"}>
                <div role={"tablist"} aria-label={"Fleet category"} className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low p-gutter-xs">
                  <button type={"button"} data-fleet={"all"} aria-selected={"true"} className="fleet-tab inline-flex items-center rounded-full bg-light-surface text-light-on-surface shadow-sm px-gutter-sm py-gutter-xs">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"ALL UNITS (6)"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button type={"button"} data-fleet={"station"} aria-selected={"false"} className="fleet-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"STATIONS"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button type={"button"} data-fleet={"drone"} aria-selected={"false"} className="fleet-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"DRONES"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button type={"button"} data-fleet={"attention"} aria-selected={"false"} className="fleet-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"ATTENTION (2)"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <a href={"/ui-reference/weatherswim_disputed_items"} data-component-id={"button-with-icon"} data-component-type={"button"} data-component-variant={"with-icon"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-xs shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined text-title-sm text-light-primary" aria-hidden={"true"}>
                  {"fact_check"}
                </span>
                {" "}
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Audit Disputed Readings"}
                </span>
                {" "}
              </a>
              {" "}
            </div>
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              <article data-type={"station"} data-health={"ok"} className="fleet-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Node #04 · Air & Hydro"}
                    </h3>
                    {" "}
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Ang Mo Kio Central"}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"ONLINE"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-3 gap-gutter-xs text-left">
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Battery"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"94%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Signal"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"-68 dBm"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Drift"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {"0.2%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <button type={"button"} className="recalibrate-btn w-full rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Run Remote Calibration"}
                  </span>
                  {" "}
                </button>
                {" "}
              </article>
              {" "}
              <article data-type={"station"} data-health={"attention"} className="fleet-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-error/30 flex flex-col justify-between gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Node #11 · Canal Gauge"}
                    </h3>
                    {" "}
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Paya Lebar Basin"}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-error">
                    {"DRIFT ALERT"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-3 gap-gutter-xs text-left">
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Battery"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"61%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Signal"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"-89 dBm"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Drift"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-error tabular-nums">
                      {"+4.8%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <button type={"button"} className="recalibrate-btn w-full rounded-full bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xs transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Recalibrate Zero-Point"}
                  </span>
                  {" "}
                </button>
                {" "}
              </article>
              {" "}
              <article data-type={"drone"} data-health={"ok"} className="fleet-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Drone 01 · Canal Recon"}
                    </h3>
                    {" "}
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Ang Mo Kio Sector"}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"AIRBORNE"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-3 gap-gutter-xs text-left">
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Battery"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"78%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Link"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"5G Mesh"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Flight"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"22 min"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <button type={"button"} className="recalibrate-btn w-full rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Sync Telemetry Stream"}
                  </span>
                  {" "}
                </button>
                {" "}
              </article>
              {" "}
              <article data-type={"station"} data-health={"ok"} className="fleet-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Node #07 · Pluviometer"}
                    </h3>
                    {" "}
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Bukit Timah Ridge"}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"ONLINE"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-3 gap-gutter-xs text-left">
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Battery"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"99%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Signal"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"-61 dBm"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Drift"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {"0.0%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <button type={"button"} className="recalibrate-btn w-full rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Run Remote Calibration"}
                  </span>
                  {" "}
                </button>
                {" "}
              </article>
              {" "}
              <article data-type={"drone"} data-health={"attention"} className="fleet-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-error/30 flex flex-col justify-between gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Drone 03 · Haze Sampler"}
                    </h3>
                    {" "}
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Jurong Industrial Pad"}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-error">
                    {"LOW BATTERY"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-3 gap-gutter-xs text-left">
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Battery"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-error tabular-nums">
                      {"18%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Link"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"Docking"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Flight"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"RTB"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <button type={"button"} className="recalibrate-btn w-full rounded-full bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xs transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Dispatch Swap Unit"}
                  </span>
                  {" "}
                </button>
                {" "}
              </article>
              {" "}
              <article data-type={"station"} data-health={"ok"} className="fleet-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Node #19 · Marina Barrage"}
                    </h3>
                    {" "}
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"South Coastal Gate"}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"ONLINE"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-3 gap-gutter-xs text-left">
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Battery"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"AC + UPS"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Signal"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {"Fiber"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div>
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant block">
                      {"Drift"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {"0.1%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <button type={"button"} className="recalibrate-btn w-full rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Run Remote Calibration"}
                  </span>
                  {" "}
                </button>
                {" "}
              </article>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
