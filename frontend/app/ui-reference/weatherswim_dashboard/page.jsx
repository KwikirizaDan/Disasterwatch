import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Environmental Telemetry Dashboard | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Environmental Telemetry Dashboard.",
};

const interactions = ["\n    (function () {\n      var navTabs = document.querySelectorAll('.nav-tab');\n      navTabs.forEach(function (tab) {\n        tab.addEventListener('click', function () {\n          navTabs.forEach(function (t) {\n            t.setAttribute('aria-selected', 'false');\n            t.setAttribute('tabindex', '-1');\n            t.classList.remove('bg-light-inverse-surface', 'text-light-inverse-on-surface');\n            t.classList.add('text-light-on-surface-variant');\n          });\n          tab.setAttribute('aria-selected', 'true');\n          tab.setAttribute('tabindex', '0');\n          tab.classList.add('bg-light-inverse-surface', 'text-light-inverse-on-surface');\n          tab.classList.remove('text-light-on-surface-variant');\n        });\n      });\n\n      var timeTabs = document.querySelectorAll('.timeframe-tab');\n      var paths = {\n        realtime: 'M16,96 C38,42 62,40 82,78 C102,112 122,56 146,72 C170,88 188,108 212,68 C236,28 256,95 278,84 C298,74 306,86 318,98',\n        weekly: 'M16,82 C44,64 68,52 96,68 C124,84 148,44 176,54 C204,64 230,86 258,72 C286,58 302,82 318,98',\n        monthly: 'M16,66 C48,88 74,48 106,58 C138,68 164,92 196,70 C228,48 256,74 286,84 C302,90 310,94 318,98',\n        yearly: 'M16,104 C50,90 80,68 114,74 C148,80 176,52 210,58 C244,64 274,88 300,92 C310,94 314,96 318,98'\n      };\n      var lineEl = document.getElementById('pollution-line');\n      var areaEl = document.getElementById('pollution-area');\n\n      timeTabs.forEach(function (tab) {\n        tab.addEventListener('click', function () {\n          timeTabs.forEach(function (t) {\n            t.setAttribute('aria-selected', 'false');\n            t.classList.remove('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n            t.classList.add('text-light-on-surface-variant');\n          });\n          tab.setAttribute('aria-selected', 'true');\n          tab.classList.add('bg-light-surface', 'text-light-on-surface', 'shadow-sm');\n          tab.classList.remove('text-light-on-surface-variant');\n\n          var key = tab.getAttribute('data-timeframe');\n          if (paths[key] && lineEl && areaEl) {\n            lineEl.setAttribute('d', paths[key]);\n            areaEl.setAttribute('d', paths[key] + ' L318,130 L16,130 Z');\n          }\n        });\n      });\n\n      var contours = document.getElementById('heatmap-contours');\n      var btnLayers = document.getElementById('btn-layers');\n      if (btnLayers && contours) {\n        btnLayers.addEventListener('click', function () {\n          var isHidden = contours.style.opacity === '0';\n          contours.style.opacity = isHidden ? '1' : '0';\n        });\n      }\n    })();\n  "];
const referenceStyles = "\n    .material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons {\n      display: inline-block;\n      width: 1em;\n      height: 1em;\n      line-height: 1 !important;\n      box-sizing: content-box;\n      overflow: hidden;\n      white-space: nowrap;\n      direction: ltr;\n      vertical-align: middle;\n    }\n    [hidden] { display: none !important; }\n  ";
const referenceFonts = ["https://fonts.googleapis.com/css2?family=Mulish:wght@600;700;800&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap", "https://fonts.googleapis.com/css2?family=Spline+Sans+Mono:wght@500&display=swap", "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"];

export default function ReferencePage() {
  return (
    <ReferenceScreen bodyClass={"bg-light-background text-light-on-background font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"} interactions={interactions} styles={referenceStyles} fonts={referenceFonts}>
      {/* Source page content converted to JSX. */}
      <div className="relative min-h-[1024px] w-full overflow-hidden flex flex-col justify-between bg-light-surface-container-low" data-stitch-vh={"min-h-[1024px]===min-h-screen"}>
        <div id={"map-canvas"} className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
          <svg viewBox={"0 0 1440 900"} preserveAspectRatio={"xMidYMid slice"} className="w-full h-full">
            <defs>
              <radialGradient id={"heat-outer"} cx={"50%"} cy={"44%"} r={"42%"}>
                <stop offset={"0%"} stopColor={"#86EFAC"} stopOpacity={"0.35"} />
                {" "}
                <stop offset={"65%"} stopColor={"#BBF7D0"} stopOpacity={"0.22"} />
                {" "}
                <stop offset={"100%"} stopColor={"#DCFCE7"} stopOpacity={"0"} />
                {" "}
              </radialGradient>
              {" "}
              <radialGradient id={"heat-mid"} cx={"50%"} cy={"44%"} r={"28%"}>
                <stop offset={"0%"} stopColor={"#FACC15"} stopOpacity={"0.45"} />
                {" "}
                <stop offset={"70%"} stopColor={"#BEF264"} stopOpacity={"0.28"} />
                {" "}
                <stop offset={"100%"} stopColor={"#86EFAC"} stopOpacity={"0"} />
                {" "}
              </radialGradient>
              {" "}
              <radialGradient id={"heat-core"} cx={"51%"} cy={"43%"} r={"16%"}>
                <stop offset={"0%"} stopColor={"#EF4444"} stopOpacity={"0.52"} />
                {" "}
                <stop offset={"55%"} stopColor={"#F97316"} stopOpacity={"0.42"} />
                {" "}
                <stop offset={"100%"} stopColor={"#FACC15"} stopOpacity={"0"} />
                {" "}
              </radialGradient>
              {" "}
              <linearGradient id={"water-grad"} x1={"0"} y1={"0"} x2={"1"} y2={"1"}>
                <stop offset={"0%"} stopColor={"#D6E6F2"} />
                {" "}
                <stop offset={"100%"} stopColor={"#E4EFF7"} />
                {" "}
              </linearGradient>
              {" "}
            </defs>
            {" "}
            <rect width={"1440"} height={"900"} fill={"url(#water-grad)"} />
            {" "}
            <path d={"M0,0 L1440,0 L1440,120 C1280,145 1080,105 920,90 C780,78 650,95 510,125 C340,160 160,115 0,140 Z"} fill={"#F1F5F2"} />
            {" "}
            <path d={"M120,380 C110,320 155,250 230,220 C310,190 385,155 480,145 C570,135 660,110 770,120 C875,130 960,180 1070,220 C1190,260 1320,255 1385,310 C1420,340 1400,420 1340,465 C1270,515 1170,520 1085,555 C970,600 840,635 720,645 C590,655 470,625 360,575 C255,525 135,455 120,380 Z"} fill={"#F7FAF8"} stroke={"#E2EAE5"} strokeWidth={"2"} />
            {" "}
            <g stroke={"#E3EBE6"} strokeWidth={"1.5"} fill={"none"}>
              <path d={"M180,360 Q450,310 720,390 T1320,340"} />
              {" "}
              <path d={"M240,260 Q520,280 760,240 T1240,290"} />
              {" "}
              <path d={"M300,480 Q600,430 880,470 T1290,410"} />
              {" "}
              <path d={"M480,150 Q530,360 490,610"} />
              {" "}
              <path d={"M680,125 Q710,360 695,640"} />
              {" "}
              <path d={"M890,150 Q860,380 910,590"} />
              {" "}
              <path d={"M1080,225 Q1050,390 1095,545"} />
              {" "}
              <path d={"M350,210 L420,490"} />
              {" "}
              <path d={"M580,180 L610,520"} />
              {" "}
              <path d={"M780,160 L820,560"} />
              {" "}
            </g>
            {" "}
            <g stroke={"#D5E2DA"} strokeWidth={"2.5"} fill={"none"}>
              <path d={"M140,395 C340,375 560,390 730,365 C910,340 1120,365 1350,355"} />
              {" "}
              <path d={"M690,130 C705,250 715,340 720,435 C725,520 700,585 685,640"} />
              {" "}
              <path d={"M460,180 C550,250 640,330 725,390 C840,465 960,510 1120,520"} />
              {" "}
            </g>
            {" "}
            <path d={"M520,255 C550,235 615,245 630,285 C645,320 605,360 560,350 C520,340 495,280 520,255 Z"} fill={"#E6F3E9"} />
            {" "}
            <path d={"M260,295 C295,280 340,305 330,340 C320,375 275,375 250,345 C235,325 240,305 260,295 Z"} fill={"#E6F3E9"} />
            {" "}
            <g id={"heatmap-contours"}>
              <path d={"M285,375 C260,295 360,230 465,245 C520,252 540,185 635,145 C740,100 885,135 950,225 C1015,315 1135,335 1130,430 C1125,515 1005,535 900,565 C790,595 660,625 560,565 C470,510 315,465 285,375 Z"} fill={"#86EFAC"} fillOpacity={"0.28"} stroke={"#4ADE80"} strokeOpacity={"0.35"} strokeWidth={"1.5"} />
              {" "}
              <path d={"M460,355 C450,275 535,195 660,180 C775,165 885,225 910,320 C935,410 885,525 770,565 C655,605 535,555 490,465 C465,415 465,390 460,355 Z"} fill={"#BEF264"} fillOpacity={"0.32"} stroke={"#A3E635"} strokeOpacity={"0.4"} strokeWidth={"1.5"} />
              {" "}
              <path d={"M535,370 C530,295 605,225 705,220 C800,215 880,285 880,375 C880,460 805,540 705,545 C605,550 540,465 535,370 Z"} fill={"#FACC15"} fillOpacity={"0.34"} stroke={"#EAB308"} strokeOpacity={"0.35"} strokeWidth={"1.5"} />
              {" "}
              <path d={"M605,365 C610,305 665,255 735,258 C805,262 855,318 848,385 C840,455 785,505 715,502 C645,498 600,435 605,365 Z"} fill={"#FB923C"} fillOpacity={"0.38"} stroke={"#F97316"} strokeOpacity={"0.35"} strokeWidth={"1.5"} />
              {" "}
              <ellipse cx={"735"} cy={"365"} rx={"85"} ry={"72"} fill={"url(#heat-core)"} />
              {" "}
            </g>
            {" "}
            <g fill={"#5C6B61"} fontFamily={"Instrument Sans, sans-serif"} fontSize={"11"} fontWeight={"600"} letterSpacing={"0.8"}>
              <text x={"535"} y={"135"}>
                {"WOODLANDS"}
              </text>
              {" "}
              <text x={"765"} y={"150"}>
                {"YISHUN"}
              </text>
              {" "}
              <text x={"1085"} y={"275"}>
                {"PUNGGOL"}
              </text>
              {" "}
              <text x={"1010"} y={"325"}>
                {"SENGKANG"}
              </text>
              {" "}
              <text x={"1195"} y={"365"}>
                {"HOUGANG"}
              </text>
              {" "}
              <text x={"330"} y={"330"}>
                {"CHOA CHU KANG"}
              </text>
              {" "}
              <text x={"505"} y={"370"}>
                {"BUKIT PANJANG"}
              </text>
              {" "}
              <text x={"780"} y={"385"}>
                {"ANG MO KIO"}
              </text>
              {" "}
              <text x={"905"} y={"425"}>
                {"SERANGOON"}
              </text>
              {" "}
              <text x={"1095"} y={"465"}>
                {"PAYA LEBAR"}
              </text>
              {" "}
              <text x={"1210"} y={"510"}>
                {"TAMPINES"}
              </text>
              {" "}
              <text x={"1355"} y={"545"}>
                {"CHANGI"}
              </text>
              {" "}
              <text x={"355"} y={"465"}>
                {"BUKIT BATOK"}
              </text>
              {" "}
              <text x={"915"} y={"535"}>
                {"TOA PAYOH"}
              </text>
              {" "}
            </g>
            {" "}
            <text x={"645"} y={"485"} fill={"#7D8070"} fontFamily={"Mulish, sans-serif"} fontSize={"24"} fontWeight={"700"} letterSpacing={"0.5"}>
              {"Singapore"}
            </text>
            {" "}
          </svg>
          {" "}
          <div className="absolute left-1/2 top-[41%] -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-light-surface shadow-xl flex items-center justify-center border border-light-outline-variant/40">
            <span className="material-symbols-outlined text-headline-md text-brand-green" style={{"fontVariationSettings": "'FILL' 1"}} aria-hidden={"true"}>
              {"location_on"}
            </span>
            {" "}
          </div>
          {" "}
          <div className="absolute left-[25%] top-[18%] w-28 h-28 rounded-full bg-light-surface/85 backdrop-blur-md shadow-lg border border-light-surface/90 flex flex-col items-center justify-center text-center p-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-brand-green mb-1" aria-hidden={"true"}>
              {"rainy"}
            </span>
            {" "}
            <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums leading-none">
              {"0 "}
              <span className="font-body text-body-sm font-normal">
                {"mm"}
              </span>
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant mt-1">
              {"RAINFALL"}
            </span>
            {" "}
          </div>
          {" "}
          <div className="absolute left-[57%] top-[16%] w-32 h-32 rounded-full bg-light-surface/85 backdrop-blur-md shadow-lg border border-light-surface/90 flex flex-col items-center justify-center text-center p-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-cyan-humidity mb-1" aria-hidden={"true"}>
              {"water_drop"}
            </span>
            {" "}
            <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface tabular-nums leading-none">
              {"84 "}
              <span className="font-body text-body-sm font-normal">
                {"%"}
              </span>
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant mt-1">
              {"HUMIDITY"}
            </span>
            {" "}
          </div>
          {" "}
          <div className="absolute left-[36%] top-[34%] w-32 h-32 rounded-full bg-light-surface/85 backdrop-blur-md shadow-lg border border-light-surface/90 flex flex-col items-center justify-center text-center p-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-orange-temp mb-1" aria-hidden={"true"}>
              {"thermostat"}
            </span>
            {" "}
            <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums leading-none">
              {"23 "}
              <span className="font-body text-body-sm font-normal">
                {"°C"}
              </span>
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant mt-1">
              {"TEMPERATURE"}
            </span>
            {" "}
          </div>
          {" "}
          <div className="absolute left-[66%] top-[34%] w-28 h-28 rounded-full bg-light-surface/85 backdrop-blur-md shadow-lg border border-light-surface/90 flex flex-col items-center justify-center text-center p-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-brand-green mb-1" aria-hidden={"true"}>
              {"air"}
            </span>
            {" "}
            <span data-design-text-token={"title-lg"} className="font-headline text-title-lg text-light-on-surface tabular-nums leading-none">
              {"5 "}
              <span className="font-body text-body-sm font-normal">
                {"idx"}
              </span>
            </span>
            {" "}
            <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant mt-1">
              {"PM2.5/AIR"}
            </span>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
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
                  <a href={"/ui-reference/weatherswim_dashboard"} aria-current={"page"} className="nav-tab whitespace-nowrap rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-md py-gutter-sm transition-colors duration-state-change">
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
              <input id={"search-input-01"} type={"search"} aria-label={"Search districts or sensors"} placeholder={"Search..."} className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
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
        <div className="relative z-10 flex-1 flex items-end justify-between px-gutter-lg pb-gutter-md pointer-events-none">
          <div className="pointer-events-auto flex flex-col gap-gutter-xs bg-light-surface/75 backdrop-blur-md rounded-lg px-gutter-md py-gutter-sm border border-light-outline-variant/30 shadow-sm">
            <div className="flex items-center justify-between gap-gutter-xl">
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-on-surface-variant">
                {"Low"}
              </span>
              {" "}
              <span data-design-text-token={"label-sm"} className="font-label text-label-sm text-light-error">
                {"High"}
              </span>
              {" "}
            </div>
            {" "}
            <div className="w-40 h-2 rounded-full" style={{"background": "linear-gradient(90deg, #1CA64D 0%, #EAB308 50%, #EF4444 100%)"}} />
            {" "}
            <div className="flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-body-sm text-light-on-surface-variant" aria-hidden={"true"}>
                {"info"}
              </span>
              {" "}
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface">
                {"CO₂ concentration"}
              </span>
              {" "}
            </div>
            {" "}
          </div>
          {" "}
          <div className="pointer-events-auto flex flex-col items-center gap-1 rounded-full bg-light-surface/90 backdrop-blur-md p-1.5 shadow-md border border-light-outline-variant/40">
            <button id={"btn-layers"} type={"button"} aria-label={"Toggle heatmap layer"} className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"layers"}
              </span>
              {" "}
            </button>
            {" "}
            <button id={"btn-measure"} type={"button"} aria-label={"Measure distance"} className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"straighten"}
              </span>
              {" "}
            </button>
            {" "}
            <div className="w-5 h-px bg-light-outline-variant/50 my-0.5" />
            {" "}
            <button id={"btn-zoom-in"} type={"button"} aria-label={"Zoom in"} className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"add"}
              </span>
              {" "}
            </button>
            {" "}
            <button id={"btn-zoom-out"} type={"button"} aria-label={"Zoom out"} className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change">
              <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                {"remove"}
              </span>
              {" "}
            </button>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
        <main className="relative z-20 px-gutter-lg pb-gutter-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
            <article data-component-id={"card-elevated"} data-component-type={"card"} data-component-variant={"elevated"} className="lg:col-span-5 rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-xl border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-md">
              <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Pollution Trend Analysis"}
                </h2>
                {" "}
                <div role={"tablist"} aria-label={"Pollution timeframe"} className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-low p-1">
                  <button role={"tab"} aria-selected={"true"} data-timeframe={"realtime"} className="timeframe-tab rounded-full bg-light-surface text-light-on-surface shadow-sm px-gutter-sm py-1 transition-colors duration-state-change">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"REAL TIME"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button role={"tab"} aria-selected={"false"} data-timeframe={"weekly"} className="timeframe-tab rounded-full text-light-on-surface-variant px-gutter-sm py-1 hover:text-light-on-surface transition-colors duration-state-change">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"WEEKLY"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button role={"tab"} aria-selected={"false"} data-timeframe={"monthly"} className="timeframe-tab rounded-full text-light-on-surface-variant px-gutter-sm py-1 hover:text-light-on-surface transition-colors duration-state-change">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"MONTHLY"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                  <button role={"tab"} aria-selected={"false"} data-timeframe={"yearly"} className="timeframe-tab rounded-full text-light-on-surface-variant px-gutter-sm py-1 hover:text-light-on-surface transition-colors duration-state-change">
                    <span data-design-text-token={"label-sm"} className="font-label text-label-sm">
                      {"YEARLY"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
              </header>
              {" "}
              <div className="relative w-full h-44">
                <svg viewBox={"0 0 520 155"} className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id={"pollution-stroke"} x1={"0%"} y1={"0%"} x2={"100%"} y2={"0%"}>
                      <stop offset={"0%"} stopColor={"#1CA64D"} />
                      {" "}
                      <stop offset={"60%"} stopColor={"#84CC16"} />
                      {" "}
                      <stop offset={"100%"} stopColor={"#EAB308"} />
                      {" "}
                    </linearGradient>
                    {" "}
                    <linearGradient id={"pollution-fill"} x1={"0%"} y1={"0%"} x2={"0%"} y2={"100%"}>
                      <stop offset={"0%"} stopColor={"#84CC16"} stopOpacity={"0.22"} />
                      {" "}
                      <stop offset={"100%"} stopColor={"#FFFFFF"} stopOpacity={"0"} />
                      {" "}
                    </linearGradient>
                    {" "}
                    <linearGradient id={"forecast-fill"} x1={"0%"} y1={"0%"} x2={"0%"} y2={"100%"}>
                      <stop offset={"0%"} stopColor={"#EF4444"} stopOpacity={"0.14"} />
                      {" "}
                      <stop offset={"100%"} stopColor={"#FFFFFF"} stopOpacity={"0"} />
                      {" "}
                    </linearGradient>
                    {" "}
                  </defs>
                  {" "}
                  <line x1={"16"} y1={"130"} x2={"504"} y2={"130"} stroke={"#E9F0E5"} strokeWidth={"1"} />
                  {" "}
                  <path id={"pollution-area"} d={"M16,96 C38,42 62,40 82,78 C102,112 122,56 146,72 C170,88 188,108 212,68 C236,28 256,95 278,84 C298,74 306,86 318,98 L318,130 L16,130 Z"} fill={"url(#pollution-fill)"} />
                  {" "}
                  <path id={"pollution-line"} d={"M16,96 C38,42 62,40 82,78 C102,112 122,56 146,72 C170,88 188,108 212,68 C236,28 256,95 278,84 C298,74 306,86 318,98"} fill={"none"} stroke={"url(#pollution-stroke)"} strokeWidth={"2.5"} strokeLinecap={"round"} />
                  {" "}
                  <path d={"M318,98 C338,62 355,45 385,68 C415,92 430,82 456,105 C478,124 492,118 504,126 L504,130 L318,130 Z"} fill={"url(#forecast-fill)"} />
                  {" "}
                  <path d={"M318,98 C338,62 355,45 385,68 C415,92 430,82 456,105 C478,124 492,118 504,126"} fill={"none"} stroke={"#EF4444"} strokeWidth={"2"} strokeDasharray={"3 4"} strokeLinecap={"round"} />
                  {" "}
                  <line x1={"318"} y1={"16"} x2={"318"} y2={"130"} stroke={"#EAB308"} strokeWidth={"2"} />
                  {" "}
                  <circle cx={"318"} cy={"98"} r={"7"} fill={"#EAB308"} fillOpacity={"0.25"} />
                  {" "}
                  <circle cx={"318"} cy={"98"} r={"4"} fill={"#FFFFFF"} stroke={"#EAB308"} strokeWidth={"2.5"} />
                  {" "}
                  <g fill={"#6E7B6C"} fontFamily={"Spline Sans Mono, monospace"} fontSize={"11"} textAnchor={"middle"}>
                    <text x={"24"} y={"148"}>
                      {"06:00"}
                    </text>
                    {" "}
                    <text x={"92"} y={"148"}>
                      {"08:00"}
                    </text>
                    {" "}
                    <text x={"160"} y={"148"}>
                      {"10:00"}
                    </text>
                    {" "}
                    <text x={"228"} y={"148"}>
                      {"12:00"}
                    </text>
                    {" "}
                    <text x={"318"} y={"148"} fill={"#171D16"} fontWeight={"600"}>
                      {"14:00"}
                    </text>
                    {" "}
                    <text x={"380"} y={"148"}>
                      {"16:00"}
                    </text>
                    {" "}
                    <text x={"442"} y={"148"}>
                      {"18:00"}
                    </text>
                    {" "}
                    <text x={"496"} y={"148"}>
                      {"20:00"}
                    </text>
                    {" "}
                  </g>
                  {" "}
                </svg>
                {" "}
                <div className="absolute right-2 bottom-11 rounded-lg bg-light-surface shadow-lg border border-light-outline-variant/40 px-gutter-md py-gutter-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-gutter-md">
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"March 24, 2026"}
                    </span>
                    {" "}
                    <span data-design-text-token={"mono-sm"} className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {"14:00PM"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-warning inline-block" />
                      {" "}
                      <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface">
                        {"Moderate Pollution"}
                      </span>
                      {" "}
                    </div>
                    {" "}
                    <span data-design-text-token={"label-md"} className="font-label text-label-md text-light-on-surface tabular-nums">
                      {"AQI 42"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </article>
            {" "}
            <article data-component-id={"card-elevated"} data-component-type={"card"} data-component-variant={"elevated"} className="lg:col-span-3 rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-xl border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-sm">
              <header>
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Air Flow Status"}
                </h2>
                {" "}
              </header>
              {" "}
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span data-design-text-token={"display-lg"} className="font-headline text-display-lg text-light-on-surface tabular-nums leading-none">
                    {"7.5"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {"km/hours"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                  <svg viewBox={"0 0 128 128"} className="w-full h-full">
                    <circle cx={"64"} cy={"64"} r={"56"} fill={"#F4FCF0"} stroke={"#E3EADF"} strokeWidth={"1.5"} />
                    {" "}
                    <circle cx={"64"} cy={"64"} r={"42"} fill={"none"} stroke={"#DDE5D9"} strokeWidth={"1"} strokeDasharray={"2 4"} />
                    {" "}
                    <circle cx={"64"} cy={"64"} r={"24"} fill={"#FFFFFF"} stroke={"#E3EADF"} strokeWidth={"1"} />
                    {" "}
                    <g>
                      <circle cx={"64"} cy={"18"} r={"9"} fill={"#006B2C"} />
                      {" "}
                      <text x={"64"} y={"21.5"} textAnchor={"middle"} fill={"#FFFFFF"} fontFamily={"Instrument Sans, sans-serif"} fontSize={"9"} fontWeight={"700"}>
                        {"N"}
                      </text>
                      {" "}
                      <circle cx={"110"} cy={"64"} r={"9"} fill={"#006B2C"} />
                      {" "}
                      <text x={"110"} y={"67.5"} textAnchor={"middle"} fill={"#FFFFFF"} fontFamily={"Instrument Sans, sans-serif"} fontSize={"9"} fontWeight={"700"}>
                        {"E"}
                      </text>
                      {" "}
                      <circle cx={"64"} cy={"110"} r={"9"} fill={"#006B2C"} />
                      {" "}
                      <text x={"64"} y={"113.5"} textAnchor={"middle"} fill={"#FFFFFF"} fontFamily={"Instrument Sans, sans-serif"} fontSize={"9"} fontWeight={"700"}>
                        {"S"}
                      </text>
                      {" "}
                      <circle cx={"18"} cy={"64"} r={"9"} fill={"#006B2C"} />
                      {" "}
                      <text x={"18"} y={"67.5"} textAnchor={"middle"} fill={"#FFFFFF"} fontFamily={"Instrument Sans, sans-serif"} fontSize={"9"} fontWeight={"700"}>
                        {"W"}
                      </text>
                      {" "}
                    </g>
                    {" "}
                    <g fill={"#BDCABA"}>
                      <circle cx={"96"} cy={"32"} r={"3"} />
                      {" "}
                      <circle cx={"96"} cy={"96"} r={"3"} />
                      {" "}
                      <circle cx={"32"} cy={"96"} r={"3"} />
                      {" "}
                      <circle cx={"32"} cy={"32"} r={"3"} />
                      {" "}
                    </g>
                    {" "}
                  </svg>
                  {" "}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span data-design-text-token={"label-lg"} className="font-headline text-label-lg text-light-on-surface tabular-nums">
                      {"1.0 "}
                      <span className="font-body text-body-sm font-normal">
                        {"m/s"}
                      </span>
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <div className="rounded-lg bg-light-surface-container-low px-gutter-md py-gutter-sm flex items-center gap-gutter-sm border border-light-secondary-container/60">
                <span className="w-8 h-8 rounded-full bg-light-surface flex items-center justify-center shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-title-sm text-brand-green" aria-hidden={"true"}>
                    {"eco"}
                  </span>
                  {" "}
                </span>
                {" "}
                <div className="flex flex-col min-w-0">
                  <span data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface leading-tight">
                    {"Fresh Air Movement!"}
                  </span>
                  {" "}
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant leading-tight">
                    {"Wind circulation is helping reduce pollutant"}
                  </span>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
            </article>
            {" "}
            <article data-component-id={"card-elevated"} data-component-type={"card"} data-component-variant={"elevated"} className="lg:col-span-4 rounded-xl bg-light-surface text-light-on-surface p-gutter-lg shadow-xl border border-light-outline-variant/30 flex flex-col justify-between gap-gutter-sm">
              <header className="flex items-center justify-between gap-gutter-sm">
                <h2 data-design-text-token={"title-md"} className="font-title text-title-md text-light-on-surface">
                  {"Carbon Monitoring"}
                </h2>
                {" "}
                <div className="flex items-center gap-gutter-md">
                  <div className="flex items-center gap-1.5">
                    <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Current series"} className="inline-block w-2.5 h-2.5 rounded-full bg-brand-green" />
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Current"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                  <div className="flex items-center gap-1.5">
                    <span data-component-id={"badge-dot"} data-component-type={"badge"} data-component-variant={"dot"} role={"status"} aria-label={"Baseline series"} className="inline-block w-2.5 h-2.5 rounded-full bg-amber-warning" />
                    {" "}
                    <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                      {"Baseline"}
                    </span>
                    {" "}
                  </div>
                  {" "}
                </div>
                {" "}
              </header>
              {" "}
              <div className="w-full h-24">
                <svg viewBox={"0 0 360 95"} className="w-full h-full">
                  <g fill={"#6E7B6C"} fontFamily={"Spline Sans Mono, monospace"} fontSize={"10"}>
                    <text x={"0"} y={"14"}>
                      {"200k"}
                    </text>
                    {" "}
                    <text x={"0"} y={"50"}>
                      {"100k"}
                    </text>
                    {" "}
                    <text x={"0"} y={"86"}>
                      {"0"}
                    </text>
                    {" "}
                  </g>
                  {" "}
                  <path d={"M44,46 C70,46 82,66 104,64 C126,62 138,44 156,56 C174,68 182,86 196,82 C210,78 218,38 242,40 C266,42 276,66 300,58 C320,52 332,46 352,46"} fill={"none"} stroke={"#EAB308"} strokeWidth={"2"} strokeLinecap={"round"} />
                  {" "}
                  <path d={"M44,46 C70,46 88,24 114,26 C140,28 156,48 180,50 C204,52 218,44 238,32 C258,20 278,18 300,32 C320,44 334,46 352,46"} fill={"none"} stroke={"#1CA64D"} strokeWidth={"2.2"} strokeLinecap={"round"} />
                  {" "}
                </svg>
                {" "}
              </div>
              {" "}
              <a href={"#carbon-offset"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className="rounded-lg bg-dark-card text-on-dark-card px-gutter-md py-gutter-sm shadow-md flex items-center gap-gutter-md transition-transform duration-state-change ease-state-change hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green">
                <div className="w-10 h-10 rounded-full bg-brand-green/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md text-brand-mint" style={{"fontVariationSettings": "'FILL' 1"}} aria-hidden={"true"}>
                    {"eco"}
                  </span>
                  {" "}
                </div>
                {" "}
                <div className="flex flex-col">
                  <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-dark-card-muted">
                    {"Net Carbon Offset"}
                  </span>
                  {" "}
                  <span data-design-text-token={"headline-md"} className="font-headline text-headline-md text-brand-mint tabular-nums leading-tight">
                    {"\n                101.850.000 "}
                    <span className="font-body text-body-sm font-normal text-dark-card-muted">
                      {"Ton Co2e"}
                    </span>
                    {" "}
                  </span>
                  {" "}
                </div>
                {" "}
              </a>
              {" "}
            </article>
            {" "}
          </div>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
