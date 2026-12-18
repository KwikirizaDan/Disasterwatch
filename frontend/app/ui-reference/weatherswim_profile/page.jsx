import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Agency Profile | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Agency Profile.",
};

const interactions = ["\n    (function () {\n      var saveBtn = document.getElementById('save-profile-btn');\n      if (saveBtn) {\n        saveBtn.addEventListener('click', function () {\n          var label = saveBtn.querySelector('span');\n          if (label) {\n            label.textContent = 'Preferences Saved';\n            setTimeout(function () { label.textContent = 'Save Preferences'; }, 2000);\n          }\n        });\n      }\n    })();\n  "];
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
              <input id={"search-profile"} type={"search"} aria-label={"Search settings or districts"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
            <a href={"/ui-reference/weatherswim_profile"} aria-current={"page"} aria-label={"Cansaas Agency profile"} className="inline-flex items-center gap-gutter-sm rounded-full bg-light-surface pl-1.5 pr-gutter-md py-1.5 border border-light-primary shadow-sm">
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
          <section className="rounded-xl bg-light-surface p-gutter-xl shadow-lg border border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-lg">
              <div className="w-20 h-20 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary shadow-md shrink-0">
                <span className="material-symbols-outlined text-display-lg" aria-hidden={"true"}>
                  {"asterisk"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h1 data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface">
                    {"Cansaas Agency"}
                  </h1>
                  {" "}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-low px-gutter-sm py-0.5 border border-light-secondary-container">
                    <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"On-duty status"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
                    {" "}
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                      {"ON-DUTY COMMAND"}
                    </span>
                    {" "}
                  </span>
                  {" "}
                </div>
                {" "}
                <span data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant">
                  {"cansaas.weather.com · Singapore Central & Coastal Jurisdiction"}
                </span>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                  {"Lead Coordinator: Nadia Tan · Shift Desk B"}
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <div className="flex items-center gap-gutter-sm">
              <a href={"/ui-reference/weatherswim_sign_in"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-sm shadow-sm transition-colors duration-state-change hover:bg-light-surface-container-low">
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Switch Account"}
                </span>
                {" "}
              </a>
              {" "}
              <button id={"save-profile-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Save Preferences"}
                </span>
                {" "}
              </button>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section className="lg:col-span-7 rounded-xl bg-light-surface p-gutter-xl shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-lg">
              <header>
                <h2 data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface">
                  {"Dispatch & Alert Routing"}
                </h2>
                {" "}
                <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                  {"Configure how critical flood, wind-shear, and AQI thresholds reach your duty desk."}
                </p>
                {" "}
              </header>
              {" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={"prof-lead"} data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                    {"Lead coordinator"}
                  </label>
                  {" "}
                  <input id={"prof-lead"} type={"text"} defaultValue={"Nadia Tan"} className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={"prof-phone"} data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                    {"24/7 dispatch line"}
                  </label>
                  {" "}
                  <input id={"prof-phone"} type={"tel"} defaultValue={"+65 6120 4890"} className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/30">
                <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                  {"Active Alert Channels"}
                </h3>
                {" "}
                <label className="flex items-center justify-between gap-gutter-md rounded-lg bg-light-surface-container-low px-gutter-md py-gutter-sm border border-light-outline-variant/30 cursor-pointer">
                  <div className="flex flex-col">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                      {"SMS & Civil Defense Pager"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Immediate dispatch when AQI > 100 or canal level > 85%"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <input type={"checkbox"} defaultChecked={true} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                </label>
                {" "}
                <label className="flex items-center justify-between gap-gutter-md rounded-lg bg-light-surface-container-low px-gutter-md py-gutter-sm border border-light-outline-variant/30 cursor-pointer">
                  <div className="flex flex-col">
                    <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                      {"Satellite Backhaul Failover"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Auto-route sensor telemetry if terrestrial fiber drops"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <input type={"checkbox"} defaultChecked={true} className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                  {" "}
                </label>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
            <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
              <div className="rounded-xl bg-dark-card text-on-dark-card p-gutter-xl shadow-md flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md text-dark-card-muted">
                    {"AGENCY TELEMETRY TIER"}
                  </span>
                  {" "}
                  <span className="material-symbols-outlined text-title-md text-brand-mint" aria-hidden={"true"}>
                    {"verified"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="grid grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col">
                    <span data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-brand-mint tabular-nums">
                      {"142"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                      {"Assigned Sensors"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex flex-col">
                    <span data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-on-dark-card tabular-nums">
                      {"99.98%"}
                    </span>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                      {"Uptime SLA"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted pt-gutter-sm border-t border-light-outline-variant/20">
                  {"\n              ISO 22301 Business Continuity Certified · Key ID: WS-SG-0492\n            "}
                </span>
                {" "}
              </div>
              {" "}
              <div className="rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Assigned Districts"}
                </h2>
                {" "}
                <div className="flex flex-wrap gap-gutter-xs">
                  <span className="rounded-full bg-light-surface-container-low px-gutter-md py-1 border border-light-outline-variant/40">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Ang Mo Kio"}
                    </span>
                  </span>
                  {" "}
                  <span className="rounded-full bg-light-surface-container-low px-gutter-md py-1 border border-light-outline-variant/40">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Serangoon"}
                    </span>
                  </span>
                  {" "}
                  <span className="rounded-full bg-light-surface-container-low px-gutter-md py-1 border border-light-outline-variant/40">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Toa Payoh"}
                    </span>
                  </span>
                  {" "}
                  <span className="rounded-full bg-light-surface-container-low px-gutter-md py-1 border border-light-outline-variant/40">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Paya Lebar"}
                    </span>
                  </span>
                  {" "}
                </div>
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
