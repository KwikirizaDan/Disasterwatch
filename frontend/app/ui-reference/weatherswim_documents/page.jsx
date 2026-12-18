import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Documents & After-Action Reports | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Documents & After-Action Reports.",
};

const interactions = ["\n    (function () {\n      var input = document.getElementById('doc-search');\n      var cards = document.querySelectorAll('.doc-card');\n      if (input) {\n        input.addEventListener('input', function () {\n          var q = input.value.trim().toLowerCase();\n          cards.forEach(function (card) {\n            card.hidden = q && card.textContent.toLowerCase().indexOf(q) === -1;\n          });\n        });\n      }\n    })();\n  "];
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
                  <a href={"/ui-reference/weatherswim_documents"} aria-current={"page"} className="nav-tab whitespace-nowrap rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm transition-colors duration-state-change">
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
              <input id={"header-doc-search"} type={"search"} aria-label={"Search documents"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
          <section className="rounded-xl bg-light-surface p-gutter-xl shadow-lg border border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface">
                {"Documents & After-Action Reports"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant">
                {"Searchable incident briefs, agency compliance filings, and standardized SITREP templates."}
              </p>
              {" "}
            </div>
            {" "}
            <form role={"search"} className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface/90 backdrop-blur-md px-gutter-md py-gutter-sm border border-light-outline-variant/50 shadow-sm w-72">
              <span className="material-symbols-outlined text-title-sm text-light-on-surface-variant" aria-hidden={"true"}>
                {"search"}
              </span>
              {" "}
              <input id={"doc-search"} type={"search"} aria-label={"Search documents"} placeholder={"Filter briefs or SITREPs..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
              {" "}
            </form>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            <article className="doc-card h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"AFTER-ACTION REPORT"}
                  </span>
                  {" "}
                  <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Ang Mo Kio Monsoon Surge SITREP #04"}
                  </h2>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Summary of canal gate timings, sensor drift audit, and crew dispatch latency."}
                  </p>
                  {" "}
                </div>
                {" "}
                <span className="material-symbols-outlined text-headline-md text-light-primary shrink-0" aria-hidden={"true"}>
                  {"description"}
                </span>
                {" "}
              </div>
              {" "}
              <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/30">
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"March 24, 2026 · 1.8 MB"}
                </span>
                {" "}
                <button type={"button"} className="rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-xs hover:bg-light-primary transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Open Brief"}
                  </span>
                  {" "}
                </button>
                {" "}
              </footer>
              {" "}
            </article>
            {" "}
            <article className="doc-card h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"COMPLIANCE FILING"}
                  </span>
                  {" "}
                  <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Q1 Carbon Offset & CO₂ Verification Ledger"}
                  </h2>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Audited 101.85M Ton Co2e baseline comparison for Singapore Central."}
                  </p>
                  {" "}
                </div>
                {" "}
                <span className="material-symbols-outlined text-headline-md text-light-primary shrink-0" aria-hidden={"true"}>
                  {"fact_check"}
                </span>
                {" "}
              </div>
              {" "}
              <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/30">
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"March 18, 2026 · 3.2 MB"}
                </span>
                {" "}
                <button type={"button"} className="rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-xs hover:bg-light-primary transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Open Filing"}
                  </span>
                  {" "}
                </button>
                {" "}
              </footer>
              {" "}
            </article>
            {" "}
            <article className="doc-card h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"SITREP TEMPLATE"}
                  </span>
                  {" "}
                  <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Inter-Agency Flash-Flood Dispatch Template"}
                  </h2>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Standardized incident briefing format for civil defense and hydrology leads."}
                  </p>
                  {" "}
                </div>
                {" "}
                <span className="material-symbols-outlined text-headline-md text-light-primary shrink-0" aria-hidden={"true"}>
                  {"assignment"}
                </span>
                {" "}
              </div>
              {" "}
              <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/30">
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"v2.4 · Standard"}
                </span>
                {" "}
                <button type={"button"} className="rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs hover:bg-light-surface-container-low transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Use Template"}
                  </span>
                  {" "}
                </button>
                {" "}
              </footer>
              {" "}
            </article>
            {" "}
            <article className="doc-card h-full rounded-xl bg-dark-card text-on-dark-card p-gutter-lg shadow-md flex flex-col justify-between gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-brand-mint">
                    {"SENSOR CHARTER"}
                  </span>
                  {" "}
                  <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-on-dark-card">
                    {"ISO 22301 Telemetry Continuity Protocol"}
                  </h2>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Failover procedures for LoRaWAN and satellite backhaul during severe squalls."}
                  </p>
                  {" "}
                </div>
                {" "}
                <span className="material-symbols-outlined text-headline-md text-brand-mint shrink-0" aria-hidden={"true"}>
                  {"shield"}
                </span>
                {" "}
              </div>
              {" "}
              <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/20">
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-dark-card-muted tabular-nums">
                  {"Certified 2026"}
                </span>
                {" "}
                <button type={"button"} className="rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs hover:bg-light-primary-container transition-colors duration-state-change">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Inspect Charter"}
                  </span>
                  {" "}
                </button>
                {" "}
              </footer>
              {" "}
            </article>
            {" "}
          </section>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
