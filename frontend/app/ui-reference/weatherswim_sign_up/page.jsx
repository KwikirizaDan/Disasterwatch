import ReferenceScreen from "@/components/reference/ReferenceScreen";

export const metadata = {
  title: "WeatherSwim — Sign Up | Action For Disaster",
  description: "UI reference screen: WeatherSwim — Sign Up.",
};

const interactions = ["\n    (function () {\n      var btn = document.getElementById('toggle-signup-pw');\n      var input = document.getElementById('signup-password');\n      if (btn && input) {\n        btn.addEventListener('click', function () {\n          var isPw = input.type === 'password';\n          input.type = isPw ? 'text' : 'password';\n          btn.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');\n          btn.querySelector('.material-symbols-outlined').textContent = isPw ? 'visibility_off' : 'visibility';\n        });\n      }\n      var form = document.getElementById('signup-form');\n      if (form) {\n        form.addEventListener('submit', function (e) {\n          e.preventDefault();\n          var submitBtn = form.querySelector('button[type=\"submit\"] span');\n          if (submitBtn) submitBtn.textContent = 'Account Created';\n        });\n      }\n    })();\n  "];
const referenceStyles = "\n    .material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons {\n      display: inline-block;\n      width: 1em;\n      height: 1em;\n      line-height: 1 !important;\n      box-sizing: content-box;\n      overflow: hidden;\n      white-space: nowrap;\n      direction: ltr;\n      vertical-align: middle;\n    }\n    [hidden] { display: none !important; }\n  ";
const referenceFonts = ["https://fonts.googleapis.com/css2?family=Mulish:wght@600;700;800&display=swap", "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap", "https://fonts.googleapis.com/css2?family=Spline+Sans+Mono:wght@500&display=swap", "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"];

export default function ReferencePage() {
  return (
    <ReferenceScreen bodyClass={"bg-light-background text-light-on-background font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"} interactions={interactions} styles={referenceStyles} fonts={referenceFonts}>
      {/* Source page content converted to JSX. */}
      <div className="relative min-h-[1024px] w-full flex flex-col items-center justify-center p-gutter-lg overflow-hidden bg-light-surface-container-low" data-stitch-vh={"min-h-[1024px]===min-h-screen"}>
        <div className="absolute inset-0 pointer-events-none opacity-45">
          <svg viewBox={"0 0 1440 900"} preserveAspectRatio={"xMidYMid slice"} className="w-full h-full">
            <circle cx={"720"} cy={"450"} r={"460"} fill={"none"} stroke={"#86EFAC"} strokeWidth={"1.5"} />
            {" "}
            <circle cx={"720"} cy={"450"} r={"340"} fill={"none"} stroke={"#BEF264"} strokeWidth={"1.5"} />
            {" "}
            <circle cx={"720"} cy={"450"} r={"220"} fill={"none"} stroke={"#FACC15"} strokeWidth={"1.5"} />
            {" "}
          </svg>
          {" "}
        </div>
        {" "}
        <main className="relative z-10 w-full max-w-md flex flex-col items-center gap-gutter-lg">
          <a href={"/ui-reference/weatherswim_dashboard"} className="flex items-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-xs py-gutter-xs">
            <span data-design-text-token={"headline-lg"} className="font-headline text-headline-lg text-light-on-surface tracking-tight">
              {"Weather"}
              <span className="text-light-primary">
                {"Swim"}
              </span>
            </span>
            {" "}
          </a>
          {" "}
          <section className="w-full rounded-xl bg-light-surface p-gutter-xl shadow-xl border border-light-outline-variant/40 flex flex-col gap-gutter-lg">
            <header className="flex flex-col gap-1 text-center">
              <h1 data-design-text-token={"headline-md"} className="font-headline text-headline-md text-light-on-surface">
                {"Create Agency Account"}
              </h1>
              {" "}
              <p data-design-text-token={"body-md"} className="font-body text-body-md text-light-on-surface-variant">
                {"\n            Onboard your response team to live hazard & CO₂ feeds.\n          "}
              </p>
              {" "}
            </header>
            {" "}
            <form id={"signup-form"} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={"signup-agency"} data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                  {"Agency or organization"}
                </label>
                {" "}
                <input id={"signup-agency"} type={"text"} required={true} placeholder={"Cansaas Civil Defense"} className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-1.5">
                <label htmlFor={"signup-email"} data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                  {"Work email"}
                </label>
                {" "}
                <input id={"signup-email"} type={"email"} required={true} placeholder={"ops@cansaas.weather.com"} className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-1.5">
                <label htmlFor={"signup-role"} data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                  {"Operational role"}
                </label>
                {" "}
                <select id={"signup-role"} className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20">
                  <option value={"coordinator"}>
                    {"Disaster Response Coordinator"}
                  </option>
                  {" "}
                  <option value={"analyst"}>
                    {"Environmental & Haze Analyst"}
                  </option>
                  {" "}
                  <option value={"field"}>
                    {"Field Sensor Engineer"}
                  </option>
                  {" "}
                  <option value={"admin"}>
                    {"Agency Administrator"}
                  </option>
                  {" "}
                </select>
                {" "}
              </div>
              {" "}
              <div className="flex flex-col gap-1.5">
                <label htmlFor={"signup-password"} data-design-text-token={"label-lg"} className="font-label text-label-lg text-light-on-surface">
                  {"Password"}
                </label>
                {" "}
                <div className="relative flex items-center">
                  <input id={"signup-password"} type={"password"} required={true} placeholder={"Minimum 12 characters"} className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant pl-gutter-md pr-10 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20" />
                  {" "}
                  <button id={"toggle-signup-pw"} type={"button"} aria-label={"Show password"} className="absolute right-2.5 text-light-on-surface-variant hover:text-light-on-surface p-1 rounded-full">
                    <span className="material-symbols-outlined text-title-sm" aria-hidden={"true"}>
                      {"visibility"}
                    </span>
                    {" "}
                  </button>
                  {" "}
                </div>
                {" "}
              </div>
              {" "}
              <label className="flex items-start gap-gutter-sm cursor-pointer pt-1">
                <input type={"checkbox"} required={true} className="mt-0.5 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                {" "}
                <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                  {"\n              I agree to the WeatherSwim Terms of Service and Disaster Data Charter.\n            "}
                </span>
                {" "}
              </label>
              {" "}
              <button data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} type={"submit"} className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary mt-1">
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Create Agency Account"}
                </span>
                {" "}
              </button>
              {" "}
            </form>
            {" "}
            <p className="text-center">
              <span data-design-text-token={"body-sm"} className="font-body text-body-sm text-light-on-surface-variant">
                {"Already registered?"}
              </span>
              {" "}
              <a href={"/ui-reference/weatherswim_sign_in"} className="text-light-primary font-semibold hover:underline ml-1">
                <span data-design-text-token={"label-lg"} className="font-label text-label-lg">
                  {"Sign in"}
                </span>
                {" "}
              </a>
              {" "}
            </p>
            {" "}
          </section>
          {" "}
        </main>
        {" "}
      </div>
    </ReferenceScreen>
  );
}
