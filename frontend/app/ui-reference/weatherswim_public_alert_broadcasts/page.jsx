import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Public Alert Broadcasts | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Public Alert Broadcasts.",
};

const interactions = ["\n    const form = document.getElementById('broadcast-form');\n    const log = document.getElementById('delivery-log');\n    const status = document.getElementById('broadcast-status');\n    const geofence = document.getElementById('geofence-select');\n    if (form && log && status && geofence) {\n      form.addEventListener('submit', (e) => {\n        e.preventDefault();\n        const zone = geofence.value;\n        status.textContent = 'Dispatched to ' + zone + ' · 99.6% carrier ack';\n        status.classList.remove('text-light-on-surface-variant');\n        status.classList.add('text-light-primary');\n        const entry = document.createElement('article');\n        entry.className = 'rounded-lg bg-light-surface-container-low p-gutter-md border border-light-secondary-container flex flex-col gap-gutter-xs';\n        entry.innerHTML = '<div class=\"flex items-center justify-between gap-gutter-sm\"><span data-design-text-token=\"title-sm\" class=\"font-title text-title-sm text-light-on-surface\">' + zone + '</span><span data-design-text-token=\"mono-sm\" class=\"font-mono text-mono-sm text-light-primary tabular-nums\">JUST NOW</span></div><p data-design-text-token=\"body-sm\" class=\"font-body text-body-sm text-light-on-surface-variant\">SMS + Push · Queued across primary Singapore cell towers</p>';\n        log.prepend(entry);\n      });\n    }\n  "];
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
              <input id={"broadcast-search"} type={"search"} aria-label={"Search alert broadcasts"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
                  <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Gateway Ready"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"CELL BROADCAST GATEWAY · ONLINE"}
                  </span>
                  {" "}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"99.4% REACH"}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"Public Alert Broadcasts"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"Compose geofenced emergency advisories across SMS, public sirens, and mobile responder push channels."}
              </p>
              {" "}
            </div>
            {" "}
            <div data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className="rounded-lg bg-dark-card text-on-dark-card px-gutter-lg py-gutter-md shadow-md flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-brand-green/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-brand-mint" aria-hidden={"true"}>
                  {"cell_tower"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col">
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                  {"Last 24h Dispatches"}
                </span>
                {" "}
                <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-brand-mint tabular-nums">
                  {"142,800 "}
                  <span className="font-body text-body-sm text-dark-card-muted">
                    {"Residents"}
                  </span>
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <form id={"broadcast-form"} className="lg:col-span-7 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Warning Composer"}
                </h2>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"TEMPLATE: FLASH-FLOOD-02"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor={"geofence-select"} data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                    {"Target District Geofence"}
                  </label>
                  {" "}
                  <select id={"geofence-select"} className="rounded-lg border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary">
                    <option value={"Ang Mo Kio & Bishan (Zone 2)"}>
                      {"Ang Mo Kio & Bishan (Zone 2)"}
                    </option>
                    {" "}
                    <option value={"Bukit Timah Corridor (Zone 1)"}>
                      {"Bukit Timah Corridor (Zone 1)"}
                    </option>
                    {" "}
                    <option value={"Paya Lebar & Tampines (Zone 4)"}>
                      {"Paya Lebar & Tampines (Zone 4)"}
                    </option>
                    {" "}
                    <option value={"Island-Wide Advisory"}>
                      {"Island-Wide Advisory"}
                    </option>
                    {" "}
                  </select>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor={"severity-select"} data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                    {"Severity Threshold"}
                  </label>
                  {" "}
                  <select id={"severity-select"} className="rounded-lg border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary" defaultValue={"WARNING"}>
                    <option value={"CRITICAL"}>
                      {"Level 3 · Critical Evacuation"}
                    </option>
                    {" "}
                    <option value={"WARNING"}>
                      {"Level 2 · Flash Flood Warning"}
                    </option>
                    {" "}
                    <option value={"ADVISORY"}>
                      {"Level 1 · Heavy Rain Advisory"}
                    </option>
                    {" "}
                  </select>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Delivery Channels"}
                </span>
                {" "}
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <label className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low px-gutter-md py-gutter-xs border border-light-outline-variant/40 cursor-pointer">
                    <input type={"checkbox"} defaultChecked={true} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                    {" "}
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"SMS Cell Broadcast"}
                    </span>
                    {" "}
                  </label>
                  {" "}
                  <label className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low px-gutter-md py-gutter-xs border border-light-outline-variant/40 cursor-pointer">
                    <input type={"checkbox"} defaultChecked={true} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                    {" "}
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Responder Push"}
                    </span>
                    {" "}
                  </label>
                  {" "}
                  <label className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low px-gutter-md py-gutter-xs border border-light-outline-variant/40 cursor-pointer">
                    <input type={"checkbox"} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                    {" "}
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"District Sirens"}
                    </span>
                    {" "}
                  </label>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor={"alert-message"} data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"Advisory Message"}
                </label>
                {" "}
                <textarea id={"alert-message"} rows={"3"} className="rounded-lg border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary" defaultValue={"Flash flood warning for Ang Mo Kio Ave 6 underpass. Avoid low-lying lanes; nearest open shelter is Serangoon Community Hub."} />
                {" "}
              </div>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                <span id={"broadcast-status"} data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                  {"Estimated reach: 48,200 devices in Zone 2"}
                </span>
                {" "}
                <button id={"send-broadcast-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"submit"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"campaign"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Dispatch Broadcast"}
                  </span>
                  {" "}
                </button>
                {" "}
              </div>
              {" "}
            </form>
            {" "}
            <section className="lg:col-span-5 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Delivery Log"}
                </h2>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {"LIVE STREAM"}
                </span>
                {" "}
              </div>
              {" "}
              <div id={"delivery-log"} className="flex flex-col gap-gutter-sm">
                <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Zone 2 · Flash Flood Warning"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {"14:30 SGT"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"SMS + Push · 48,112 / 48,200 delivered (99.8%)"}
                  </p>
                  {" "}
                </article>
                {" "}
                <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Zone 1 · Dunearn Road Closure"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {"13:55 SGT"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"SMS + Transit Feed · 31,400 / 31,620 delivered (99.3%)"}
                  </p>
                  {" "}
                </article>
                {" "}
                <article className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Zone 4 · Particulate Surge Advisory"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"12:10 SGT"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                    {"Responder Push · 642 / 642 field units acknowledged"}
                  </p>
                  {" "}
                </article>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
          </section>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
