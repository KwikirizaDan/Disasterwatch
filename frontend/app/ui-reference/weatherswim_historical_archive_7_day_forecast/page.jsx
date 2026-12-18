import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Historical Archive & 7-Day Forecast | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Historical Archive & 7-Day Forecast.",
};

const interactions = ["\n    const archiveTabs = document.querySelectorAll('.archive-tab');\n    const archiveRows = document.querySelectorAll('.archive-row');\n    archiveTabs.forEach((tab) => {\n      tab.addEventListener('click', () => {\n        const filter = tab.getAttribute('data-event');\n        archiveTabs.forEach((t) => {\n          t.setAttribute('aria-selected', 'false');\n          t.classList.remove('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n          t.classList.add('text-light-on-surface-variant');\n        });\n        tab.setAttribute('aria-selected', 'true');\n        tab.classList.add('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n        tab.classList.remove('text-light-on-surface-variant');\n        archiveRows.forEach((row) => {\n          const kind = row.getAttribute('data-kind');\n          row.hidden = !(filter === 'all' || kind === filter);\n        });\n      });\n    });\n  "];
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
              <input id={"archive-search"} type={"search"} aria-label={"Search historical events"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
                  <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Model Active"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"HYDRO-MET MODEL v4.2 · CALIBRATED"}
                  </span>
                  {" "}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"HORIZON: DEC 18–24, 2026"}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"Historical Archive & 7-Day Forecast"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"Review past monsoon surges and haze episodes alongside predictive 7-day flood and AQI risk projections."}
              </p>
              {" "}
            </div>
            {" "}
            <div data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className="rounded-lg bg-dark-card text-on-dark-card px-gutter-lg py-gutter-md shadow-md flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-brand-green/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-brand-mint" aria-hidden={"true"}>
                  {"query_stats"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col">
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                  {"7-Day Surge Confidence"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-brand-mint tabular-nums">
                  {"91.4% "}
                  <span className="font-body text-body-sm text-dark-card-muted">
                    {"Ensemble"}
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
              <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                {"7-Day Predictive Flood & AQI Risk"}
              </h2>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"Peak monsoon surge projected Saturday–Sunday"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-sm items-stretch">
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-primary/40 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-primary">
                  {"Fri 18"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {"45 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-error tabular-nums">
                  {"HIGH · AQI 48"}
                </span>
                {" "}
              </article>
              {" "}
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-error/30 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Sat 19"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-error tabular-nums">
                  {"62 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-error tabular-nums">
                  {"SURGE · AQI 39"}
                </span>
                {" "}
              </article>
              {" "}
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Sun 20"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {"38 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"MOD · AQI 41"}
                </span>
                {" "}
              </article>
              {" "}
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Mon 21"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {"19 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {"LOW · AQI 44"}
                </span>
                {" "}
              </article>
              {" "}
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Tue 22"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {"8 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {"LOW · AQI 52"}
                </span>
                {" "}
              </article>
              {" "}
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Wed 23"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {"12 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {"LOW · AQI 56"}
                </span>
                {" "}
              </article>
              {" "}
              <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Thu 24"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {"24 mm"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"MOD · AQI 49"}
                </span>
                {" "}
              </article>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                {"Historical Incident Archive"}
              </h2>
              {" "}
              <div data-component-id={"tabs-with-icon"} data-component-type={"tabs"} data-component-variant={"with-icon"}>
                <div role={"tablist"} aria-label={"Archive category"} className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low p-gutter-xs">
                  <button type={"button"} data-event={"all"} aria-selected={"true"} className="archive-tab inline-flex items-center rounded-full bg-light-surface text-light-on-surface shadow-sm px-gutter-sm py-gutter-xs">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"ALL EVENTS"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button type={"button"} data-event={"flood"} aria-selected={"false"} className="archive-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"MONSOON FLOOD"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button type={"button"} data-event={"haze"} aria-selected={"false"} className="archive-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"AIR & HAZE"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="flex flex-col gap-gutter-sm">
              <article data-kind={"flood"} className="archive-row rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {"NOV 14, 2026 · INCIDENT #WS-2026-0289"}
                  </span>
                  {" "}
                  <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                    {"Bukit Timah Canal Surge"}
                  </h3>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Peak 68.4 mm/hr rainfall; diversion gate activated in 4 min, zero structural damage."}
                  </p>
                  {" "}
                </div>
                {" "}
                <a href={"/ui-reference/weatherswim_documents"} className="rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"View After-Action"}
                  </span>
                  {" "}
                </a>
                {" "}
              </article>
              {" "}
              <article data-kind={"haze"} className="archive-row rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {"SEP 22, 2026 · INCIDENT #WS-2026-0214"}
                  </span>
                  {" "}
                  <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                    {"Transboundary Particulate Episode"}
                  </h3>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"PM2.5 reached 118 AQI across West & Central sectors; 32,000 N95 kits distributed."}
                  </p>
                  {" "}
                </div>
                {" "}
                <a href={"/ui-reference/weatherswim_documents"} className="rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"View After-Action"}
                  </span>
                  {" "}
                </a>
                {" "}
              </article>
              {" "}
              <article data-kind={"flood"} className="archive-row rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {"JUN 08, 2026 · INCIDENT #WS-2026-0112"}
                  </span>
                  {" "}
                  <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                    {"Kallang Basin Spring Tide Overlap"}
                  </h3>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"3.1 m high tide coincided with squall line; Marina Barrage pumps held basin at 71%."}
                  </p>
                  {" "}
                </div>
                {" "}
                <a href={"/ui-reference/weatherswim_documents"} className="rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-xs transition-colors duration-state-change hover:bg-light-inverse-surface hover:text-light-inverse-on-surface">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"View After-Action"}
                  </span>
                  {" "}
                </a>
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
