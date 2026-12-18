import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Shelter & Evacuation Routing | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Shelter & Evacuation Routing.",
};

const interactions = ["\n    const tabs = document.querySelectorAll('.facility-tab');\n    const cards = document.querySelectorAll('.facility-card');\n    tabs.forEach((tab) => {\n      tab.addEventListener('click', () => {\n        const filter = tab.getAttribute('data-filter');\n        tabs.forEach((t) => {\n          t.setAttribute('aria-selected', 'false');\n          t.classList.remove('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n          t.classList.add('text-light-on-surface-variant');\n        });\n        tab.setAttribute('aria-selected', 'true');\n        tab.classList.add('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n        tab.classList.remove('text-light-on-surface-variant');\n        cards.forEach((card) => {\n          const kind = card.getAttribute('data-kind');\n          card.hidden = !(filter === 'all' || kind === filter);\n        });\n      });\n    });\n\n    const standbyBtn = document.getElementById('open-standby-btn');\n    if (standbyBtn) {\n      standbyBtn.addEventListener('click', () => {\n        const label = standbyBtn.querySelector('[data-design-text-token=\"label-lg\"]');\n        if (label) label.textContent = 'Paya Lebar Annex Opened';\n      });\n    }\n  "];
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
              <input id={"shelter-search"} type={"search"} aria-label={"Search shelters or road detours"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
                  <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Shelters Active"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"6 SHELTERS OPEN · 3 DETOURS ACTIVE"}
                  </span>
                  {" "}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"SYNC 14:42 SGT"}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"Shelter & Evacuation Routing"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"Track live shelter occupancy, medical triage beds, and flood-detour road closures across Singapore districts."}
              </p>
              {" "}
            </div>
            {" "}
            <div className="flex items-center gap-gutter-sm">
              <a href={"/ui-reference/weatherswim_action_plan"} data-component-id={"button-with-icon"} data-component-type={"button"} data-component-variant={"with-icon"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-sm shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined text-title-sm text-light-primary" aria-hidden={"true"}>
                  {"checklist"}
                </span>
                {" "}
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Action Plan"}
                </span>
                {" "}
              </a>
              {" "}
              <button id={"open-standby-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary">
                <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                  {"add_location_alt"}
                </span>
                {" "}
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Open Standby Shelter"}
                </span>
                {" "}
              </button>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
            <article data-component-id={"card-elevated"} data-component-type={"card"} data-component-variant={"elevated"} className="lg:col-span-3 rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface-variant">
                  {"Available Beds"}
                </span>
                {" "}
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden={"true"}>
                  {"night_shelter"}
                </span>
                {" "}
              </div>
              {" "}
              <p data-design-text-token={"display-lg"} className="font-display text-display-lg text-light-on-surface tabular-nums">
                {"1,420"}
              </p>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary">
                {"64% total capacity remaining"}
              </span>
              {" "}
            </article>
            {" "}
            <article data-component-id={"card-elevated"} data-component-type={"card"} data-component-variant={"elevated"} className="lg:col-span-3 rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface-variant">
                  {"Medical Triage Bays"}
                </span>
                {" "}
                <span className="material-symbols-outlined text-title-md text-cyan-humidity" aria-hidden={"true"}>
                  {"medical_services"}
                </span>
                {" "}
              </div>
              {" "}
              <p data-design-text-token={"display-lg"} className="font-display text-display-lg text-light-on-surface tabular-nums">
                {"48"}
              </p>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"3 mobile clinics on standby"}
              </span>
              {" "}
            </article>
            {" "}
            <article data-component-id={"card-elevated"} data-component-type={"card"} data-component-variant={"elevated"} className="lg:col-span-3 rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface-variant">
                  {"Flooded Road Closures"}
                </span>
                {" "}
                <span className="material-symbols-outlined text-title-md text-light-error" aria-hidden={"true"}>
                  {"traffic"}
                </span>
                {" "}
              </div>
              {" "}
              <p data-design-text-token={"display-lg"} className="font-display text-display-lg text-light-error tabular-nums">
                {"3"}
              </p>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"Detours routed via CTE & PIE"}
              </span>
              {" "}
            </article>
            {" "}
            <div data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className="lg:col-span-3 rounded-lg bg-dark-card text-on-dark-card p-gutter-lg shadow-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-dark-card-muted">
                  {"Priority Evacuation Zone"}
                </span>
                {" "}
                <span className="material-symbols-outlined text-title-md text-brand-mint" aria-hidden={"true"}>
                  {"alt_route"}
                </span>
                {" "}
              </div>
              {" "}
              <p data-design-text-token={"title-lg"} className="font-headline text-title-lg text-brand-mint">
                {"Ang Mo Kio Basin"}
              </p>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted tabular-nums">
                {"312 residents rerouted · Avg 9 min transit"}
              </span>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-7 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Shelter & Triage Capacity"}
                </h2>
                {" "}
                <div data-component-id={"tabs-with-icon"} data-component-type={"tabs"} data-component-variant={"with-icon"}>
                  <div role={"tablist"} aria-label={"Facility type"} className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low p-gutter-xs">
                    <button type={"button"} data-filter={"all"} aria-selected={"true"} className="facility-tab inline-flex items-center rounded-full bg-light-surface text-light-on-surface shadow-sm px-gutter-sm py-gutter-xs">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                        {"ALL SITES"}
                      </span>
                      {" "}
                    </button>
                    {" "}
                    <button type={"button"} data-filter={"shelter"} aria-selected={"false"} className="facility-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                        {"SHELTERS"}
                      </span>
                      {" "}
                    </button>
                    {" "}
                    <button type={"button"} data-filter={"triage"} aria-selected={"false"} className="facility-tab inline-flex items-center rounded-full text-light-on-surface-variant px-gutter-sm py-gutter-xs hover:text-light-on-surface">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                        {"TRIAGE"}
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
              <div id={"facility-list"} className="flex flex-col gap-gutter-sm">
                <article data-kind={"shelter"} className="facility-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                        {"Serangoon Community Hub"}
                      </h3>
                      {" "}
                      <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                        {"Zone 3 · North-East Corridor · Backup Power Online"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-component-id={"badge-numeric"} data-component-type={"badge"} data-component-variant={"numeric"} className="inline-flex items-center rounded-full bg-light-surface text-light-primary px-gutter-sm py-gutter-xs border border-light-secondary-container">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm tabular-nums">
                        {"284 / 450 BEDS"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div className="h-full rounded-full bg-light-primary w-3/5" />
                    {" "}
                  </div>
                  {" "}
                </article>
                {" "}
                <article data-kind={"shelter"} className="facility-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                        {"Ang Mo Kio Sports Hall"}
                      </h3>
                      {" "}
                      <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                        {"Zone 2 · Central Basin · High Demand"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-component-id={"badge-numeric"} data-component-type={"badge"} data-component-variant={"numeric"} className="inline-flex items-center rounded-full bg-light-surface text-light-error px-gutter-sm py-gutter-xs border border-light-error/30">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm tabular-nums">
                        {"378 / 400 BEDS"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div className="h-full rounded-full bg-light-error w-11/12" />
                    {" "}
                  </div>
                  {" "}
                </article>
                {" "}
                <article data-kind={"triage"} className="facility-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                        {"Toa Payoh Medical Triage Alpha"}
                      </h3>
                      {" "}
                      <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                        {"Trauma & Respiratory · 6 Paramedic Teams"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-component-id={"badge-numeric"} data-component-type={"badge"} data-component-variant={"numeric"} className="inline-flex items-center rounded-full bg-light-surface text-light-primary px-gutter-sm py-gutter-xs border border-light-secondary-container">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm tabular-nums">
                        {"12 / 30 BAYS"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div className="h-full rounded-full bg-cyan-humidity w-2/5" />
                    {" "}
                  </div>
                  {" "}
                </article>
                {" "}
                <article data-kind={"shelter"} className="facility-card rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                        {"Bukit Timah Relief Annex"}
                      </h3>
                      {" "}
                      <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                        {"Zone 1 · West Ridge · Pet-Friendly Wing Open"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-component-id={"badge-numeric"} data-component-type={"badge"} data-component-variant={"numeric"} className="inline-flex items-center rounded-full bg-light-surface text-light-primary px-gutter-sm py-gutter-xs border border-light-secondary-container">
                      <span data-design-text-token={"label-sm"} className="font-label text-label-sm tabular-nums">
                        {"115 / 320 BEDS"}
                      </span>
                      {" "}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div className="h-full rounded-full bg-light-primary w-1/3" />
                    {" "}
                  </div>
                  {" "}
                </article>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="lg:col-span-5 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Flood-Detour Road Closures"}
                </h2>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-error tabular-nums">
                  {"3 BLOCKED"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-gutter-sm">
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Ang Mo Kio Ave 6 Underpass"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-error">
                      {"SUBMERGED · 0.6 m"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Detour: Reroute northbound traffic via Marymount Rd & CTE Exit 12A."}
                  </p>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Dunearn Rd (Sixth Ave Junction)"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-error">
                      {"CLOSED · PUMPING"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Detour: Use Bukit Timah Link to PIE Eastbound; bus lines 67 & 170 diverted."}
                  </p>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Tampines Ave 10 Canal Crossing"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                      {"CLEARING · 1 LANE"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Detour: Emergency vehicles prioritized; civilian traffic via Tampines Ave 5."}
                  </p>
                  {" "}
                </div>
                {" "}
              </div>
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
