import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Emergency Action Plan | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Emergency Action Plan.",
};

const interactions = ["\n    (function () {\n      document.querySelectorAll('.gate-toggle').forEach(function (btn) {\n        btn.addEventListener('click', function () {\n          var span = btn.querySelector('span');\n          var isActive = span.textContent === 'ACTIVE';\n          span.textContent = isActive ? 'STANDBY' : 'ACTIVE';\n          btn.classList.toggle('bg-light-primary', !isActive);\n          btn.classList.toggle('text-light-on-primary', !isActive);\n          btn.classList.toggle('bg-light-surface', isActive);\n          btn.classList.toggle('text-light-on-surface', isActive);\n          btn.classList.toggle('border', isActive);\n          btn.classList.toggle('border-light-outline-variant', isActive);\n        });\n      });\n\n      var checks = document.querySelectorAll('.evac-check');\n      var prog = document.getElementById('checklist-progress');\n      checks.forEach(function (c) {\n        c.addEventListener('change', function () {\n          var done = document.querySelectorAll('.evac-check:checked').length;\n          if (prog) prog.textContent = done + ' / ' + checks.length + ' DONE';\n        });\n      });\n    })();\n  "];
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
                  <a href={"/ui-reference/weatherswim_action_plan"} aria-current={"page"} className="nav-tab whitespace-nowrap rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm transition-colors duration-state-change">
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
              <input id={"header-action-search"} type={"search"} aria-label={"Search action plans"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low px-gutter-sm py-0.5 border border-light-secondary-container">
                  <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Protocol Active"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"PROTOCOL LEVEL 2 · ACTIVE"}
                  </span>
                  {" "}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"UPDATED 14:02"}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface">
                {"Emergency Action Plan"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant">
                {"Coordinate flood-gate activation, district evacuation checklists, and live response crew dispatches."}
              </p>
              {" "}
            </div>
            {" "}
            <button id={"activate-all-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"bolt"}
              </span>
              {" "}
              <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                {"Execute Monsoon Protocol"}
              </span>
              {" "}
            </button>
            {" "}
          </section>
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <section className="lg:col-span-5 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Flood-Gate Activation"}
                </h2>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary">
                  {"3 Gates Online"}
                </span>
                {" "}
              </header>
              {" "}
              <div className="flex flex-col gap-gutter-sm">
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-md">
                  <div className="flex flex-col">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Kallang Basin Sluice A"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"Level: 68% · Flow: 4.2 m/s"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <button type={"button"} className="gate-toggle rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs transition-colors duration-state-change">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md">
                      {"ACTIVE"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-md">
                  <div className="flex flex-col">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Bukit Timah Diversion"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"Level: 54% · Flow: 2.9 m/s"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <button type={"button"} className="gate-toggle rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-xs transition-colors duration-state-change">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md">
                      {"STANDBY"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-md">
                  <div className="flex flex-col">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Marina Barrage Gate 04"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"Level: 72% · Flow: 5.1 m/s"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <button type={"button"} className="gate-toggle rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs transition-colors duration-state-change">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md">
                      {"ACTIVE"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
            <section className="lg:col-span-4 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Evacuation Checklists"}
                </h2>
                {" "}
                <span id={"checklist-progress"} data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {"2 / 4 DONE"}
                </span>
                {" "}
              </header>
              {" "}
              <div className="flex flex-col gap-gutter-sm">
                <label className="flex items-start gap-gutter-sm rounded-lg bg-light-surface-container-low p-gutter-sm border border-light-outline-variant/30 cursor-pointer">
                  <input type={"checkbox"} defaultChecked={true} className="evac-check mt-0.5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Clear Ang Mo Kio underpass lanes"}
                  </span>
                  {" "}
                </label>
                {" "}
                <label className="flex items-start gap-gutter-sm rounded-lg bg-light-surface-container-low p-gutter-sm border border-light-outline-variant/30 cursor-pointer">
                  <input type={"checkbox"} defaultChecked={true} className="evac-check mt-0.5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Open Serangoon Community Shelter B"}
                  </span>
                  {" "}
                </label>
                {" "}
                <label className="flex items-start gap-gutter-sm rounded-lg bg-light-surface-container-low p-gutter-sm border border-light-outline-variant/30 cursor-pointer">
                  <input type={"checkbox"} className="evac-check mt-0.5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Broadcast SMS alert to Zone 3 residents"}
                  </span>
                  {" "}
                </label>
                {" "}
                <label className="flex items-start gap-gutter-sm rounded-lg bg-light-surface-container-low p-gutter-sm border border-light-outline-variant/30 cursor-pointer">
                  <input type={"checkbox"} className="evac-check mt-0.5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Deploy mobile pump unit to Toa Payoh"}
                  </span>
                  {" "}
                </label>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
            <section className="lg:col-span-3 rounded-xl bg-dark-card text-on-dark-card p-gutter-lg shadow-md flex flex-col justify-between gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-on-dark-card">
                  {"Crew Dispatch"}
                </h2>
                {" "}
                <span className="material-symbols-outlined text-title-md text-brand-mint" aria-hidden={"true"}>
                  {"local_shipping"}
                </span>
                {" "}
              </header>
              {" "}
              <div className="flex flex-col gap-gutter-sm">
                <div className="rounded-lg bg-light-inverse-surface p-gutter-sm border border-light-outline-variant/20 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-on-dark-card">
                      {"Unit Alpha-01"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-brand-mint">
                      {"ON SITE"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Ang Mo Kio Ave 6"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-inverse-surface p-gutter-sm border border-light-outline-variant/20 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-on-dark-card">
                      {"Hydro Team B"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-amber-warning">
                      {"EN ROUTE"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"ETA 6 min · Kallang"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-inverse-surface p-gutter-sm border border-light-outline-variant/20 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-on-dark-card">
                      {"Air Hazmat 04"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-dark-card-muted">
                      {"STANDBY"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Central Depot"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
          </div>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
