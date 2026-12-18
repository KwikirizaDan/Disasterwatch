import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Disaster Details Demo | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Disaster Details Demo.",
};

const interactions = [];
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
              <input id={"search-demo"} type={"search"} aria-label={"Search locations or stations"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
        <main className="flex-1 px-gutter-lg pb-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-xl bg-light-surface px-gutter-md py-gutter-sm border border-light-outline-variant/40 shadow-sm">
              <div className="flex items-center gap-gutter-sm">
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-primary">
                  {"LIVE UPDATE:"}
                </span>
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface">
                  {"Upcoming: Heavy rain at 15:00 (Local)."}
                </span>
                {" "}
                <a href={"/ui-reference/weatherswim_action_plan"} className="text-light-primary hover:underline">
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"See Playbook"}
                  </span>
                  {" "}
                </a>
                {" "}
              </div>
              {" "}
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-1 text-light-on-surface-variant">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"location_on"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                    {"Singapore, SG"}
                  </span>
                  {" "}
                </span>
                {" "}
                <a href={"/ui-reference/weatherswim_disaster_details"} className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs hover:bg-light-primary-container transition-colors duration-state-change">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"open_in_new"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-md"} className="font-label text-label-md">
                    {"Full Log"}
                  </span>
                  {" "}
                </a>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <section className="relative rounded-xl bg-light-surface border border-light-outline-variant/40 shadow-md overflow-hidden h-80">
              <svg viewBox={"0 0 900 360"} preserveAspectRatio={"xMidYMid slice"} className="w-full h-full">
                <rect width={"900"} height={"360"} fill={"#D6E6F2"} />
                {" "}
                <path d={"M60,180 C55,130 105,85 185,70 C295,50 420,40 540,55 C665,70 790,100 855,155 C875,185 840,255 770,285 C660,330 490,340 340,320 C190,300 70,245 60,180 Z"} fill={"#F7FAF8"} stroke={"#E2EAE5"} strokeWidth={"2"} />
                {" "}
                <g stroke={"#D5E2DA"} strokeWidth={"1.8"} fill={"none"}>
                  <path d={"M120,180 Q380,150 780,175"} />
                  {" "}
                  <path d={"M440,55 Q460,190 430,325"} />
                  {" "}
                  <path d={"M260,85 L310,295"} />
                  {" "}
                  <path d={"M620,80 L655,280"} />
                  {" "}
                </g>
                {" "}
                <ellipse cx={"260"} cy={"200"} rx={"115"} ry={"72"} fill={"#86EFAC"} fillOpacity={"0.35"} />
                {" "}
                <ellipse cx={"260"} cy={"200"} rx={"65"} ry={"42"} fill={"#FACC15"} fillOpacity={"0.4"} />
                {" "}
                <ellipse cx={"640"} cy={"155"} rx={"145"} ry={"90"} fill={"#BEF264"} fillOpacity={"0.35"} />
                {" "}
                <ellipse cx={"655"} cy={"155"} rx={"75"} ry={"48"} fill={"#FB923C"} fillOpacity={"0.4"} />
                {" "}
                <g fill={"#5C6B61"} fontFamily={"Instrument Sans, sans-serif"} fontSize={"11"} fontWeight={"600"}>
                  <text x={"195"} y={"195"}>
                    {"Bukit Timah"}
                  </text>
                  {" "}
                  <text x={"410"} y={"165"}>
                    {"Ang Mo Kio"}
                  </text>
                  {" "}
                  <text x={"615"} y={"155"}>
                    {"Paya Lebar"}
                  </text>
                  {" "}
                  <text x={"435"} y={"255"} fontSize={"16"} fontWeight={"700"}>
                    {"Singapore"}
                  </text>
                  {" "}
                </g>
                {" "}
              </svg>
              {" "}
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-light-surface/95 backdrop-blur-md px-gutter-md py-1.5 shadow-sm border border-light-outline-variant/40">
                <span className="material-symbols-outlined text-title-sm text-orange-temp" aria-hidden={"true"}>
                  {"warning"}
                </span>
                {" "}
                <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                  {"4 Active Weather Alerts"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                <button type={"button"} aria-label={"Camera feeds"} className="w-9 h-9 rounded-lg bg-light-surface/95 shadow-sm border border-light-outline-variant/40 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"photo_camera"}
                  </span>
                  {" "}
                </button>
                {" "}
                <button type={"button"} aria-label={"Layer filter"} className="w-9 h-9 rounded-lg bg-light-surface/95 shadow-sm border border-light-outline-variant/40 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"layers"}
                  </span>
                  {" "}
                </button>
                {" "}
              </div>
              {" "}
              <div className="absolute bottom-3 right-3 flex flex-col rounded-lg bg-light-surface/95 shadow-sm border border-light-outline-variant/40 overflow-hidden">
                <button type={"button"} aria-label={"Zoom out"} className="w-9 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low border-b border-light-outline-variant/30">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"remove"}
                  </span>
                  {" "}
                </button>
                {" "}
                <button type={"button"} aria-label={"Zoom in"} className="w-9 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                    {"add"}
                  </span>
                  {" "}
                </button>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-stretch">
              <article className="md:col-span-5 h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <header className="flex items-center justify-between">
                    <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                      {"Regional Extremes"}
                    </h2>
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Today"}
                    </span>
                    {" "}
                  </header>
                  {" "}
                  <div className="rounded-lg bg-light-surface-container-low p-gutter-sm border border-light-outline-variant/40">
                    <p data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface">
                      {"Extreme weather conditions detected at multiple monitoring stations. Take precautions."}
                    </p>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center justify-between pt-1">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                      {"MAX WIND GUST"}
                    </span>
                    {" "}
                    <span data-design-text-token={"title-sm"} className="font-headline text-title-sm text-light-on-surface tabular-nums">
                      {"42 km/h"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center justify-between">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                      {"TOTAL RAINFALL"}
                    </span>
                    {" "}
                    <span data-design-text-token={"title-sm"} className="font-headline text-title-sm text-light-on-surface tabular-nums">
                      {"45.2 mm"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
                <a href={"/ui-reference/weatherswim_documents"} className="w-full text-center rounded-lg bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/50 py-gutter-xs hover:bg-light-surface-container transition-colors duration-state-change">
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                    {"Generate Disaster Report"}
                  </span>
                  {" "}
                </a>
                {" "}
              </article>
              {" "}
              <article className="md:col-span-7 h-full rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-sm">
                <header className="flex items-center justify-between">
                  <div className="flex items-center gap-gutter-sm">
                    <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                      {"Air Quality Index (AQI) Trends"}
                    </h2>
                    {" "}
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-primary">
                      {"Normal"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </header>
                {" "}
                <div className="relative w-full h-40">
                  <svg viewBox={"0 0 420 140"} className="w-full h-full">
                    <line x1={"28"} y1={"115"} x2={"408"} y2={"115"} stroke={"#E9F0E5"} strokeWidth={"1"} />
                    {" "}
                    <line x1={"28"} y1={"70"} x2={"408"} y2={"70"} stroke={"#E9F0E5"} strokeWidth={"1"} />
                    {" "}
                    <line x1={"28"} y1={"25"} x2={"408"} y2={"25"} stroke={"#E9F0E5"} strokeWidth={"1"} />
                    {" "}
                    <g fill={"#6E7B6C"} fontFamily={"Spline Sans Mono, monospace"} fontSize={"10"}>
                      <text x={"0"} y={"29"}>
                        {"150"}
                      </text>
                      {" "}
                      <text x={"0"} y={"74"}>
                        {"100"}
                      </text>
                      {" "}
                      <text x={"4"} y={"119"}>
                        {"50"}
                      </text>
                      {" "}
                    </g>
                    {" "}
                    <path d={"M36,68 L78,68 L78,44 L120,44 L120,82 L162,82 L162,92 L204,92 L204,72 L246,72 L246,66 L288,66 L288,82 L330,82 L330,34 L372,34 L372,62 L404,62 L404,115 L36,115 Z"} fill={"#86EFAC"} fillOpacity={"0.28"} />
                    {" "}
                    <path d={"M36,68 L78,68 L78,44 L120,44 L120,82 L162,82 L162,92 L204,92 L204,72 L246,72 L246,66 L288,66 L288,82 L330,82 L330,34 L372,34 L372,62 L404,62"} fill={"none"} stroke={"#1CA64D"} strokeWidth={"2"} />
                    {" "}
                    <line x1={"204"} y1={"20"} x2={"204"} y2={"115"} stroke={"#171D16"} strokeWidth={"1.2"} />
                    {" "}
                    <circle cx={"204"} cy={"92"} r={"4"} fill={"#FFFFFF"} stroke={"#171D16"} strokeWidth={"2"} />
                    {" "}
                    <g fill={"#6E7B6C"} fontFamily={"Spline Sans Mono, monospace"} fontSize={"10"} textAnchor={"middle"}>
                      <text x={"52"} y={"132"}>
                        {"Jan"}
                      </text>
                      {" "}
                      <text x={"98"} y={"132"}>
                        {"Feb"}
                      </text>
                      {" "}
                      <text x={"142"} y={"132"}>
                        {"Mar"}
                      </text>
                      {" "}
                      <text x={"184"} y={"132"}>
                        {"Apr"}
                      </text>
                      {" "}
                      <text x={"224"} y={"132"} fill={"#171D16"} fontWeight={"600"}>
                        {"May"}
                      </text>
                      {" "}
                      <text x={"268"} y={"132"}>
                        {"Jun"}
                      </text>
                      {" "}
                      <text x={"310"} y={"132"}>
                        {"Jul"}
                      </text>
                      {" "}
                      <text x={"352"} y={"132"}>
                        {"Aug"}
                      </text>
                      {" "}
                      <text x={"392"} y={"132"}>
                        {"Sep"}
                      </text>
                      {" "}
                    </g>
                    {" "}
                  </svg>
                  {" "}
                  <div className="absolute left-[50%] top-8 rounded-lg bg-dark-card text-on-dark-card px-gutter-sm py-1.5 shadow-md flex flex-col">
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                      {"Jun 2026"}
                    </span>
                    {" "}
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-on-dark-card tabular-nums">
                      {"48 (+8.4%)"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </article>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <aside className="lg:col-span-4 rounded-xl bg-light-surface p-gutter-lg shadow-md border border-light-outline-variant/40 flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                {"Detail Overview"}
              </h2>
              {" "}
              <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {"Local Time: 14:45 SGT"}
              </span>
              {" "}
            </header>
            {" "}
            <div className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-headline-lg text-cyan-humidity" aria-hidden={"true"}>
                    {"rainy"}
                  </span>
                  {" "}
                  <span data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {"23 °C"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col items-end">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                    {"CURRENT WEATHER"}
                  </span>
                  {" "}
                  <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                    {"Heavy Rain"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="grid grid-cols-3 gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/30">
                <div className="flex flex-col">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                    {"HUMIDITY"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface tabular-nums">
                    {"84%"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                    {"WIND"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface tabular-nums">
                    {"15 km/h"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col">
                  <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                    {"PRESSURE"}
                  </span>
                  {" "}
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface tabular-nums">
                    {"1010 hPa"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </div>
            {" "}
            <section className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h3 data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                  {"Field & Drone Imagery"}
                </h3>
                {" "}
                <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-primary">
                  {"2 LIVE FEEDS"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-gutter-sm">
                <figure className="rounded-lg overflow-hidden border border-light-outline-variant/40 bg-light-surface-container-low">
                  <img src={"/ui-reference/weatherswim_disaster_details_demo/images/image_1.png"} alt={"Aerial drone view of Singapore urban canal during heavy monsoon rain"} className="w-full h-28 object-cover" />
                  {" "}
                  <figcaption className="px-gutter-sm py-1.5 flex items-center justify-between">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Ang Mo Kio Canal · Drone 01"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"14:42"}
                    </span>
                    {" "}
                  </figcaption>
                  {" "}
                </figure>
                {" "}
                <figure className="rounded-lg overflow-hidden border border-light-outline-variant/40 bg-light-surface-container-low">
                  <img src={"/ui-reference/weatherswim_disaster_details_demo/images/image_2.png"} alt={"WeatherSwim environmental telemetry and air quality sensor station"} className="w-full h-28 object-cover" />
                  {" "}
                  <figcaption className="px-gutter-sm py-1.5 flex items-center justify-between">
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                      {"Node #04 · Air Telemetry Unit"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"14:45"}
                    </span>
                    {" "}
                  </figcaption>
                  {" "}
                </figure>
                {" "}
              </div>
              {" "}
            </section>
            {" "}
            <section className="rounded-lg bg-light-surface-container-low p-gutter-md border border-light-outline-variant/30 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span data-design-text-token={"title-sm"} className="font-title text-title-sm text-light-on-surface">
                  {"Precipitation Overview"}
                </span>
                {" "}
                <span data-design-text-token={"label-lg"} className="font-headline text-label-lg text-light-on-surface tabular-nums">
                  {"12.4 mm Today"}
                </span>
                {" "}
              </div>
              {" "}
              <div className="flex items-end gap-1.5 h-12 pt-2">
                <div className="flex-1 bg-cyan-humidity/40 rounded-sm h-3" />
                {" "}
                <div className="flex-1 bg-cyan-humidity/60 rounded-sm h-5" />
                {" "}
                <div className="flex-1 bg-cyan-humidity/80 rounded-sm h-8" />
                {" "}
                <div className="flex-1 bg-cyan-humidity rounded-sm h-10" />
                {" "}
                <div className="flex-1 bg-cyan-humidity/80 rounded-sm h-7" />
                {" "}
                <div className="flex-1 bg-cyan-humidity/50 rounded-sm h-4" />
                {" "}
                <div className="flex-1 bg-cyan-humidity/30 rounded-sm h-2" />
                {" "}
              </div>
              {" "}
            </section>
            {" "}
          </aside>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
