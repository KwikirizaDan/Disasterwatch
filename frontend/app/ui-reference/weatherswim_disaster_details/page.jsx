import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Disaster Details | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Disaster Details.",
};

const interactions = ["\n    (function () {\n      var dispatchBtn = document.getElementById('dispatch-btn');\n      if (dispatchBtn) {\n        dispatchBtn.addEventListener('click', function () {\n          var label = dispatchBtn.querySelector('span[data-design-text-token]');\n          if (label) label.textContent = 'Team Dispatched';\n        });\n      }\n      var noteForm = document.getElementById('note-form');\n      var noteInput = document.getElementById('note-input');\n      var logList = document.getElementById('incident-log');\n      if (noteForm && noteInput && logList) {\n        noteForm.addEventListener('submit', function (e) {\n          e.preventDefault();\n          var text = noteInput.value.trim();\n          if (!text) return;\n          var li = document.createElement('li');\n          li.className = 'rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-start justify-between gap-gutter-md';\n          li.innerHTML = '<div class=\"flex flex-col gap-1\"><span data-design-text-token=\"title-sm\" class=\"font-title text-title-sm text-light-on-surface\"></span><span data-design-text-token=\"body-sm\" class=\"font-body text-body-sm text-light-on-surface-variant\">Logged by Cansaas Agency</span></div><span data-design-text-token=\"mono-sm\" class=\"font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0\">14:05</span>';\n          li.querySelector('span[data-design-text-token=\"title-sm\"]').textContent = text;\n          logList.prepend(li);\n          noteInput.value = '';\n        });\n      }\n    })();\n  "];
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
              <input id={"header-disaster-search"} type={"search"} aria-label={"Search incidents"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <a href={"/ui-reference/weatherswim_dashboard"} className="inline-flex items-center gap-1 text-light-primary hover:underline">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"arrow_back"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Back to Command Map"}
                  </span>
                  {" "}
                </a>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"INCIDENT #WS-2026-0324"}
                </span>
                {" "}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-error-container text-light-on-error-container px-gutter-sm py-0.5">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                    {"MODERATE ALERT · AQI 42"}
                  </span>
                  {" "}
                </span>
                {" "}
              </div>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface">
                {"\n            Ang Mo Kio Basin — Flash-Flood & Particulate Surge\n          "}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                {"\n            Elevated CO₂ and PM2.5 concentration detected along central expressway corridors, paired with rising canal runoff gauges.\n          "}
              </p>
              {" "}
            </div>
            {" "}
            <button id={"dispatch-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"local_shipping"}
              </span>
              {" "}
              <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                {"Dispatch Response Team"}
              </span>
              {" "}
            </button>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            <div className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-1">
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                {"TEMPERATURE"}
              </span>
              {" "}
              <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {"23 °C"}
              </span>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary">
                {"Stable ambient"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-1">
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                {"HUMIDITY"}
              </span>
              {" "}
              <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {"84 %"}
              </span>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"Pre-monsoon saturation"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-1">
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                {"AIR FLOW"}
              </span>
              {" "}
              <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {"7.5 km/h"}
              </span>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary">
                {"Eastbound dispersion"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="rounded-xl bg-dark-card text-on-dark-card p-gutter-lg shadow-md flex flex-col gap-1">
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-dark-card-muted">
                {"AIR QUALITY INDEX"}
              </span>
              {" "}
              <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-brand-mint tabular-nums">
                {"42 AQI"}
              </span>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                {"Moderate · Peak 14:00"}
              </span>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section className="lg:col-span-7 rounded-xl bg-light-surface p-gutter-xl shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface">
                  {"Incident Timeline & Field Log"}
                </h2>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"March 24, 2026"}
                </span>
                {" "}
              </div>
              {" "}
              <ul id={"incident-log"} className="flex flex-col gap-gutter-sm">
                <li className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"AQI crossed 42 threshold at Ang Mo Kio Node #04"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Automated advisory issued to Central Command Desk B."}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                    {"14:00"}
                  </span>
                  {" "}
                </li>
                {" "}
                <li className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Kallang canal sluice gates pre-positioned to 40%"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Hydrology unit confirmed normal upstream flow."}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                    {"13:15"}
                  </span>
                  {" "}
                </li>
                {" "}
                <li className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Thermal & CO₂ plume detected on satellite pass"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Wind circulation at 7.5 km/h actively dispersing core."}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                    {"12:40"}
                  </span>
                  {" "}
                </li>
                {" "}
              </ul>
              {" "}
              <form id={"note-form"} className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/30">
                <input id={"note-input"} type={"text"} placeholder={"Add a field observation..."} className="flex-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                {" "}
                <button type={"submit"} className="rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm hover:bg-light-primary-container transition-colors duration-state-change">
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Log Entry"}
                  </span>
                  {" "}
                </button>
                {" "}
              </form>
              {" "}
            </section>
            {" "}
            <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
              <div className="rounded-xl bg-light-surface p-gutter-xl shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
                <h2 data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface">
                  {"Response Checklist"}
                </h2>
                {" "}
                <label className="flex items-center gap-gutter-sm cursor-pointer">
                  <input type={"checkbox"} defaultChecked={true} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Verify Ang Mo Kio & Serangoon air sensors"}
                  </span>
                  {" "}
                </label>
                {" "}
                <label className="flex items-center gap-gutter-sm cursor-pointer">
                  <input type={"checkbox"} defaultChecked={true} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Pre-stage Kallang drainage pumps"}
                  </span>
                  {" "}
                </label>
                {" "}
                <label className="flex items-center gap-gutter-sm cursor-pointer">
                  <input type={"checkbox"} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                  <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                    {"Issue 16:00 public air-quality bulletin"}
                  </span>
                  {" "}
                </label>
                {" "}
              </div>
              {" "}
            </aside>
            {" "}
          </div>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
