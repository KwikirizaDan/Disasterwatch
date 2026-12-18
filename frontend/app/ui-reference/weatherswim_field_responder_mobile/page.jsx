import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Field Responder Mobile | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Field Responder Mobile.",
};

const interactions = ["\n    (function () {\n      var btn = document.getElementById('verify-sensor-btn');\n      if (btn) {\n        btn.addEventListener('click', function () {\n          btn.querySelector('span').textContent = 'Reading Verified';\n        });\n      }\n    })();\n  "];
const referenceStyles = "\n    .material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons {\n      display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle;\n    }\n    [hidden] { display: none !important; }\n  ";
const referenceFonts = ["https://fonts.googleapis.com/css2?family=Mulish:wght@600;700;800&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap", "https://fonts.googleapis.com/css2?family=Spline+Sans+Mono:wght@500&display=swap", "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"];

export default function ReferencePage() {
  return (
    <ReferenceScreen bodyClass={"bg-light-background text-light-on-background font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"} interactions={interactions} styles={referenceStyles} fonts={referenceFonts}>
      {/* Source page content converted to JSX. */}
      <div className="min-h-[884px] w-full flex flex-col justify-between bg-light-background" data-stitch-vh={"min-h-[884px]===min-h-screen"}>
        <header className="sticky top-0 z-20 flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-md bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/40">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary shrink-0">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"asterisk"}
              </span>
              {" "}
            </span>
            {" "}
            <div className="flex flex-col">
              <span data-design-text-token={"title-sm"} className="font-headline text-title-sm text-light-on-surface leading-tight">
                {"Weather"}
                <span className="text-light-primary">
                  {"Swim"}
                </span>
                {" Field"}
              </span>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant leading-tight">
                {"Unit Alpha-01 · Ang Mo Kio"}
              </span>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low px-gutter-sm py-1 border border-light-secondary-container">
            <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Online"} className="inline-block w-2 h-2 rounded-full bg-brand-green" />
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
              {"LIVE"}
            </span>
            {" "}
          </span>
          {" "}
        </header>
        {" "}
        <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
          <section className="rounded-xl bg-dark-card text-on-dark-card p-gutter-md shadow-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-amber-warning">
                {"HAZARD ALERT · 14:00"}
              </span>
              {" "}
              <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-dark-card-muted tabular-nums">
                {"AQI 42"}
              </span>
              {" "}
            </div>
            {" "}
            <h1 data-design-text-token={"headline-md"} className="font-headline text-headline-md text-on-dark-card">
              {"Ang Mo Kio Particulate & Runoff Surge"}
            </h1>
            {" "}
            <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
              {"Verify Node #04 reading and inspect canal gate clearance."}
            </p>
            {" "}
          </section>
          {" "}
          <section className="rounded-xl bg-light-surface p-gutter-md shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                {"Local Sensor Verification"}
              </h2>
              {" "}
              <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {"NODE #04"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="rounded-lg bg-light-surface-container-low p-gutter-sm flex flex-col">
                <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                  {"TEMP"}
                </span>
                {" "}
                <span data-design-text-token={"display-lg-mobile"} className="font-headline text-display-lg-mobile text-light-on-surface tabular-nums">
                  {"23 °C"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="rounded-lg bg-light-surface-container-low p-gutter-sm flex flex-col">
                <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                  {"HUMIDITY"}
                </span>
                {" "}
                <span data-design-text-token={"display-lg-mobile"} className="font-headline text-display-lg-mobile text-light-on-surface tabular-nums">
                  {"84 %"}
                </span>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <button id={"verify-sensor-btn"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"button"} className="w-full rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm hover:bg-light-primary transition-colors duration-state-change">
              <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                {"Confirm Sensor Accuracy"}
              </span>
              {" "}
            </button>
            {" "}
          </section>
          {" "}
          <section className="rounded-xl bg-light-surface p-gutter-md shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
            <h2 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
              {"Log On-Site Status"}
            </h2>
            {" "}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button type={"button"} className="status-chip rounded-full bg-light-primary text-light-on-primary px-gutter-sm py-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md">
                  {"On Site"}
                </span>
                {" "}
              </button>
              {" "}
              <button type={"button"} className="status-chip rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 px-gutter-sm py-gutter-xs">
                <span data-design-text-token={"label-md"} className="font-label text-label-md">
                  {"Gate Cleared"}
                </span>
                {" "}
              </button>
              {" "}
            </div>
            {" "}
          </section>
          {" "}
        </main>
        {" "}
        <nav aria-label={"Mobile navigation"} className="sticky bottom-0 z-20 flex items-center justify-around bg-light-surface border-t border-light-outline-variant/40 py-gutter-sm px-gutter-md">
          <a href={"#alerts"} className="flex flex-col items-center gap-0.5 text-light-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
              {"notifications_active"}
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
              {"Alerts"}
            </span>
            {" "}
          </a>
          {" "}
          <a href={"#sensors"} className="flex flex-col items-center gap-0.5 text-light-on-surface-variant">
            <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
              {"sensors"}
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
              {"Sensors"}
            </span>
            {" "}
          </a>
          {" "}
          <a href={"#log"} className="flex flex-col items-center gap-0.5 text-light-on-surface-variant">
            <span className="material-symbols-outlined text-title-md" aria-hidden={"true"}>
              {"edit_note"}
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
              {"Field Log"}
            </span>
            {" "}
          </a>
          {" "}
        </nav>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
