import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — About Us | Action For Disaster",
  description: "UI reference screen: WeatherSwim — About Us.",
};

const interactions = [];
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
                  <a href={"/ui-reference/weatherswim_about_us"} aria-current={"page"} className="nav-tab whitespace-nowrap rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm transition-colors duration-state-change">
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
              <input id={"search-about"} type={"search"} aria-label={"Search WeatherSwim"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
              <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-primary">
                {"OUR DISASTER-RESPONSE MISSION"}
              </span>
              {" "}
              <h1 data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface text-balance">
                {"\n            Built for Civil Defense, First Responders & Climate Agencies\n          "}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                {"\n            WeatherSwim turns fragmented weather radar, flood-basin gauges, and air-quality sensors into a single live command map so municipal teams can act before hazards escalate.\n          "}
              </p>
              {" "}
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <a href={"/ui-reference/weatherswim_sign_up"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Onboard Your Agency"}
                  </span>
                  {" "}
                </a>
                {" "}
                <a href={"/ui-reference/weatherswim_dashboard"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant/60 px-gutter-md py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Open Live Command Map"}
                  </span>
                  {" "}
                </a>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="lg:col-span-5 rounded-xl bg-dark-card text-on-dark-card p-gutter-xl flex flex-col gap-gutter-lg shadow-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-12 h-12 rounded-full bg-brand-green/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md text-brand-mint" style={{"fontVariationSettings": "'FILL' 1"}} aria-hidden={"true"}>
                    {"shield"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md text-dark-card-muted">
                    {"ACTIVE RESPONSE NETWORK"}
                  </span>
                  {" "}
                  <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-on-dark-card">
                    {"Southeast Asia Command"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/20">
                <div className="flex flex-col">
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-brand-mint tabular-nums">
                    {"42"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Agencies"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col">
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-on-dark-card tabular-nums">
                    {"12.4k"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Field Sensors"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col">
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-on-dark-card tabular-nums">
                    {"99.98%"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Uptime"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            <article className="h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
              <span className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden={"true"}>
                  {"crisis_alert"}
                </span>
                {" "}
              </span>
              {" "}
              <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                {"Early Hazard Detection"}
              </h2>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"\n            Sub-minute anomaly alerts for flash flooding, wind shear, and hazardous PM2.5 plumes before street-level thresholds are breached.\n          "}
              </p>
              {" "}
            </article>
            {" "}
            <article className="h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
              <span className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden={"true"}>
                  {"hub"}
                </span>
                {" "}
              </span>
              {" "}
              <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                {"Unified Command Map"}
              </h2>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"\n            Shared situational awareness across fire, flood-control, and environmental agencies with district-level telemetry overlays.\n          "}
              </p>
              {" "}
            </article>
            {" "}
            <article className="h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
              <span className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden={"true"}>
                  {"verified_user"}
                </span>
                {" "}
              </span>
              {" "}
              <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                {"Verified Audit Trail"}
              </h2>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {"\n            Tamper-evident sensor logs and carbon-offset ledgers supporting disputed item reviews and post-incident after-action reports.\n          "}
              </p>
              {" "}
            </article>
            {" "}
          </section>
          {" "}
          <section className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface">
                {"Regional Operations Hubs"}
              </h2>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"24/7 Duty Roster"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-1 border border-light-outline-variant/30">
                <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                  {"Singapore Central HQ"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"1.3521° N, 103.8198° E"}
                </span>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary mt-1">
                  {"Primary Telemetry Core"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-1 border border-light-outline-variant/30">
                <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                  {"Jakarta Coastal Desk"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"6.2088° S, 106.8456° E"}
                </span>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary mt-1">
                  {"Hydrology & Surge Unit"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-1 border border-light-outline-variant/30">
                <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                  {"Manila Typhoon Relay"}
                </span>
                {" "}
                <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {"14.5995° N, 120.9842° E"}
                </span>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-primary mt-1">
                  {"Wind & Grid Resilience"}
                </span>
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
