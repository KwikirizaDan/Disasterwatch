import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — System Settings & Thresholds | Action For Disaster",
  description: "UI reference screen: WeatherSwim — System Settings & Thresholds.",
};

const interactions = ["\n    const saveBtn = document.getElementById('save-thresholds-btn');\n    if (saveBtn) {\n      saveBtn.addEventListener('click', () => {\n        const label = saveBtn.querySelector('[data-design-text-token=\"label-lg\"]');\n        if (label) label.textContent = 'Rules Saved';\n      });\n    }\n    const resetBtn = document.getElementById('reset-defaults-btn');\n    if (resetBtn) {\n      resetBtn.addEventListener('click', () => {\n        document.getElementById('rain-cutoff').value = 40;\n        document.getElementById('aqi-cutoff').value = 101;\n        document.getElementById('canal-cutoff').value = 75;\n      });\n    }\n  "];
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
              <input id={"settings-search"} type={"search"} aria-label={"Search settings or webhooks"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                {"CANSAAS AGENCY · WORKSPACE POLICY"}
              </span>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"System Settings & Thresholds"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"Configure automated hazard trigger rules, agency webhook endpoints, and operator role permissions."}
              </p>
              {" "}
            </div>
            {" "}
            <button id={"save-thresholds-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"save"}
              </span>
              {" "}
              <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                {"Save Threshold Rules"}
              </span>
              {" "}
            </button>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-6 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Hazard Trigger Thresholds"}
                </h2>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {"AUTO-ESCALATION ON"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-gutter-sm">
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-md">
                  <div className="flex flex-col">
                    <label htmlFor={"rain-cutoff"} data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Flash Flood Rainfall Cutoff"}
                    </label>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Triggers Level 2 alert when sustained 30-min rate exceeds"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <input id={"rain-cutoff"} type={"number"} defaultValue={"40"} className="w-20 rounded-lg border-light-outline-variant bg-light-surface text-right font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary" />
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant">
                      {"mm/hr"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-md">
                  <div className="flex flex-col">
                    <label htmlFor={"aqi-cutoff"} data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Air Quality Advisory Cutoff"}
                    </label>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Flags district haze advisory when 1-hour AQI reaches"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <input id={"aqi-cutoff"} type={"number"} defaultValue={"101"} className="w-20 rounded-lg border-light-outline-variant bg-light-surface text-right font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary" />
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant">
                      {"AQI"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-md">
                  <div className="flex flex-col">
                    <label htmlFor={"canal-cutoff"} data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                      {"Canal Overflow Gate Trigger"}
                    </label>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Auto-arms sluice diversion at basin fill percentage"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <input id={"canal-cutoff"} type={"number"} defaultValue={"75"} className="w-20 rounded-lg border-light-outline-variant bg-light-surface text-right font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-light-primary" />
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant">
                      {"%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                    {"Agency Webhooks"}
                  </h2>
                  {" "}
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                    {"TLS 1.3 VERIFIED"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col gap-gutter-sm">
                  <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                        {"Civil Defense Dispatch API"}
                      </span>
                      {" "}
                      <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant">
                        {"https://api.cansaas.weather.com/v2/hooks/scdf"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                      {"200 OK"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                        {"Transit Authority Detour Feed"}
                      </span>
                      {" "}
                      <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant">
                        {"https://api.cansaas.weather.com/v2/hooks/lta-detour"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                      {"200 OK"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Role-Based Permissions"}
                </h2>
                {" "}
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant/30">
                    <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                      {"Duty Commander"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                      {"FULL DISPATCH & BROADCAST"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant/30">
                    <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                      {"Telemetry Auditor"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                      {"SENSOR SIGN-OFF & CALIBRATION"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center justify-between py-gutter-xs">
                    <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface">
                      {"Field Responder"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                      {"MOBILE LOG & VERIFY"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="rounded-xl bg-light-surface p-gutter-lg shadow-sm border border-light-error/30 flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <h2 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-error">
                {"Emergency Override Reset"}
              </h2>
              {" "}
              <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"Revert all district thresholds and sluice overrides to baseline seasonal defaults."}
              </p>
              {" "}
            </div>
            {" "}
            <button id={"reset-defaults-btn"} type={"button"} className="rounded-full bg-light-surface text-light-error border border-light-error/40 px-gutter-md py-gutter-xs transition-colors duration-state-change hover:bg-light-error hover:text-light-on-primary">
              <span data-design-text-token={"label-md"} className="font-label text-label-md">
                {"Reset to Baseline"}
              </span>
              {" "}
            </button>
            {" "}
          </section>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
