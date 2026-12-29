"use client";
import SuperTokens from "supertokens-web-js";
import Session from "supertokens-web-js/recipe/session";
import EmailPassword from "supertokens-web-js/recipe/emailpassword";
import ThirdParty from "supertokens-web-js/recipe/thirdparty";
import Passwordless from "supertokens-web-js/recipe/passwordless";
import { API_BASE_URL } from "@/lib/api";

let started = false;

/**
 * Starts the SuperTokens browser SDK once (docs/AUTH.md § 11).
 * Sessions live in httpOnly cookies set by the API; the SDK adds anti-CSRF headers and
 * refreshes expired sessions for every fetch to the API domain. No tokens in localStorage.
 */
export function initSuperTokens() {
  if (started || typeof window === "undefined") return;
  SuperTokens.init({
    appInfo: {
      appName: "Action For Disaster",
      apiDomain: API_BASE_URL,
      apiBasePath: "/auth",
    },
    recipeList: [Session.init(), EmailPassword.init(), ThirdParty.init(), Passwordless.init()],
  });
  started = true;
}
