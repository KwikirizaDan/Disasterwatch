import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Disaster & Climate Research | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Disaster & Climate Research.",
};

const interactions = ["\n    (function () {\n      var buttons = document.querySelectorAll('.research-filter');\n      var cards = document.querySelectorAll('.research-card');\n      buttons.forEach(function (btn) {\n        btn.addEventListener('click', function () {\n          var filter = btn.getAttribute('data-filter');\n          buttons.forEach(function (b) {\n            b.setAttribute('aria-selected', 'false');\n            b.classList.remove('bg-light-inverse-surface', 'text-light-inverse-on-surface');\n            b.classList.add('text-light-on-surface-variant');\n          });\n          btn.setAttribute('aria-selected', 'true');\n          btn.classList.add('bg-light-inverse-surface', 'text-light-inverse-on-surface');\n          btn.classList.remove('text-light-on-surface-variant');\n\n          cards.forEach(function (card) {\n            var match = filter === 'all' || card.getAttribute('data-category') === filter;\n            card.hidden = !match;\n          });\n        });\n      });\n    })();\n  "];
const referenceStyles = "\n    .material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons {\n      display: inline-block;\n      width: 1em;\n      height: 1em;\n      line-height: 1 !important;\n      box-sizing: content-box;\n      overflow: hidden;\n      white-space: nowrap;\n      direction: ltr;\n      vertical-align: middle;\n    }\n    [hidden] { display: none !important; }\n  ";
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
                  <a href={"/ui-reference/weatherswim_research"} aria-current={"page"} className="nav-tab whitespace-nowrap rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm transition-colors duration-state-change">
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
              <input id={"search-research"} type={"search"} aria-label={"Search research briefs"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
            <a href={"/ui-reference/weatherswim_public_alert_broadcasts"} data-component-id={"button-icon"} data-component-type={"button"} data-component-variant={"icon"} aria-label={"Notifications"} className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface/90 backdrop-blur-md text-light-on-surface border border-light-outline-variant/50 shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
                {"notifications"}
              </span>
              {" "}
            </a>
            {" "}
            <a href={"/ui-reference/weatherswim_system_settings_thresholds"} data-component-id={"button-icon"} data-component-type={"button"} data-component-variant={"icon"} aria-label={"Settings"} className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface/90 backdrop-blur-md text-light-on-surface border border-light-outline-variant/50 shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
                {"settings"}
              </span>
              {" "}
            </a>
            {" "}
            <a href={"/ui-reference/weatherswim_profile"} aria-label={"Cansaas Agency profile"} className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface/90 backdrop-blur-md pl-1.5 pr-gutter-md py-1.5 border border-light-outline-variant/50 shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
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
          <section className="rounded-xl bg-light-surface p-gutter-xl shadow-lg border border-light-outline-variant/40 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <div className="inline-flex items-center gap-gutter-sm self-start rounded-full bg-light-surface-container-low px-gutter-md py-1 border border-light-secondary-container">
                <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Featured report"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                {" "}
                <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                  {"PEER-REVIEWED · Q4 2026"}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"\n            Urban Flash-Flood & Particulate Plume Dispersion Models\n          "}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                {"\n            Multi-sensor telemetry from 142 Singapore basin stations reveals how localized wind shear and storm runoff interact during monsoon surges, improving early-warning lead times for emergency dispatchers.\n          "}
              </p>
              {" "}
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <button data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Read Field Brief"}
                  </span>
                  {" "}
                </button>
                {" "}
                <button data-component-id={"button-with-icon"} data-component-type={"button"} data-component-variant={"with-icon"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                  <span className="material-symbols-outlined text-title-sm text-light-primary" aria-hidden={"true"}>
                    {"dataset"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Inspect Telemetry Dataset"}
                  </span>
                  {" "}
                </button>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="lg:col-span-5 rounded-xl bg-dark-card text-on-dark-card p-gutter-lg flex flex-col gap-gutter-md shadow-md">
              <div className="flex items-center justify-between">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-dark-card-muted">
                  {"VALIDATION BENCHMARKS"}
                </span>
                {" "}
                <span className="material-symbols-outlined text-title-md text-brand-mint" aria-hidden={"true"}>
                  {"science"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="rounded-lg bg-light-inverse-surface p-gutter-md flex flex-col gap-1 border border-light-outline-variant/20">
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-brand-mint tabular-nums">
                    {"94.2%"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Surge accuracy"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-inverse-surface p-gutter-md flex flex-col gap-1 border border-light-outline-variant/20">
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-on-dark-card tabular-nums">
                    {"142"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Basin nodes"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-inverse-surface p-gutter-md flex flex-col gap-1 border border-light-outline-variant/20">
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-on-dark-card tabular-nums">
                    {"18m"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Lead window"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                {"\n            Calibrated against 2024–2026 Southeast Asia monsoon and transboundary haze events.\n          "}
              </p>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <h2 data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface">
                {"Published Disaster Studies"}
              </h2>
              {" "}
              <div role={"tablist"} aria-label={"Research categories"} className="inline-flex flex-wrap items-center gap-gutter-xs rounded-full bg-light-surface p-1 border border-light-outline-variant/40 shadow-sm">
                <button role={"tab"} aria-selected={"true"} data-filter={"all"} className="research-filter rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-xs transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"All Briefs"}
                  </span>
                  {" "}
                </button>
                {" "}
                <button role={"tab"} aria-selected={"false"} data-filter={"flood"} className="research-filter rounded-full text-light-on-surface-variant px-gutter-md py-gutter-xs hover:bg-light-surface-container-low transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Flood & Hydro"}
                  </span>
                  {" "}
                </button>
                {" "}
                <button role={"tab"} aria-selected={"false"} data-filter={"air"} className="research-filter rounded-full text-light-on-surface-variant px-gutter-md py-gutter-xs hover:bg-light-surface-container-low transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Air & Haze"}
                  </span>
                  {" "}
                </button>
                {" "}
                <button role={"tab"} aria-selected={"false"} data-filter={"grid"} className="research-filter rounded-full text-light-on-surface-variant px-gutter-md py-gutter-xs hover:bg-light-surface-container-low transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Grid Resilience"}
                  </span>
                  {" "}
                </button>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
              <article data-category={"flood"} className="research-card h-full rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="rounded-full bg-light-surface-container-low text-light-primary px-gutter-sm py-gutter-xs border border-light-secondary-container">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                        {"FLOOD & HYDRO"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"MAR 2026"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <h3 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Flash-Flood Runoff Telemetry in Dense Urban Basins"}
                  </h3>
                  {" "}
                  <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {"\n                Acoustic canal gauges paired with rainfall radar cut peak-flow detection latency by 38% across Bukit Timah and Kallang corridors.\n              "}
                  </p>
                  {" "}
                </div>
                {" "}
                <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/30">
                  <span data-design-text-token={"title-sm"} className="font-headline text-title-sm text-light-primary tabular-nums">
                    {"-38% lag"}
                  </span>
                  {" "}
                  <a href={"#study-flood"} className="inline-flex items-center gap-1 text-light-on-surface hover:text-light-primary">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Open Brief"}
                    </span>
                    {" "}
                    <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                      {"arrow_forward"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                </footer>
                {" "}
              </article>
              {" "}
              <article data-category={"air"} className="research-card h-full rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="rounded-full bg-light-surface-container-low text-light-primary px-gutter-sm py-gutter-xs border border-light-secondary-container">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                        {"AIR & HAZE"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"FEB 2026"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <h3 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Transboundary Smoke Plume & PM2.5 Inversion"}
                  </h3>
                  {" "}
                  <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {"\n                Cross-wind vector modeling anticipates sudden AQI spikes 15 minutes ahead of ground-level sensor saturation.\n              "}
                  </p>
                  {" "}
                </div>
                {" "}
                <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/30">
                  <span data-design-text-token={"title-sm"} className="font-headline text-title-sm text-light-primary tabular-nums">
                    {"15m lead"}
                  </span>
                  {" "}
                  <a href={"#study-air"} className="inline-flex items-center gap-1 text-light-on-surface hover:text-light-primary">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Open Brief"}
                    </span>
                    {" "}
                    <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                      {"arrow_forward"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                </footer>
                {" "}
              </article>
              {" "}
              <article data-category={"grid"} className="research-card h-full rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="rounded-full bg-light-surface-container-low text-light-primary px-gutter-sm py-gutter-xs border border-light-secondary-container">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                        {"GRID RESILIENCE"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"JAN 2026"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <h3 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Coastal Surge & Substation Telemetry Hardening"}
                  </h3>
                  {" "}
                  <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {"\n                Dual-path LoRaWAN and satellite backhaul keeps critical flood-gate telemetry online at 99.4% availability during Category 3 squalls.\n              "}
                  </p>
                  {" "}
                </div>
                {" "}
                <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/30">
                  <span data-design-text-token={"title-sm"} className="font-headline text-title-sm text-light-primary tabular-nums">
                    {"99.4% uptime"}
                  </span>
                  {" "}
                  <a href={"#study-grid"} className="inline-flex items-center gap-1 text-light-on-surface hover:text-light-primary">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                      {"Open Brief"}
                    </span>
                    {" "}
                    <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                      {"arrow_forward"}
                    </span>
                    {" "}
                  </a>
                  {" "}
                </footer>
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
