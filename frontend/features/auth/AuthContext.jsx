"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Session from "supertokens-web-js/recipe/session";
import EmailPassword from "supertokens-web-js/recipe/emailpassword";
import ThirdParty from "supertokens-web-js/recipe/thirdparty";
import { apiFetch } from "@/lib/api";
import { initSuperTokens } from "./supertokens";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/** Roles that may use the staff console. The API enforces the same rule. */
export const STAFF_ROLES = ["admin", "moderator"];

function toUser(profile) {
  if (!profile) return null;
  return { ...profile, name: profile.full_name || profile.email?.split("@")[0] || "Account" };
}

/** Turns a SuperTokens sign-in or sign-up result into one plain message. */
function describe(result) {
  switch (result.status) {
    case "WRONG_CREDENTIALS_ERROR":
      return "That email and password do not match an account.";
    case "FIELD_ERROR":
      return result.formFields.map((f) => f.error).join(" ");
    case "SIGN_IN_NOT_ALLOWED":
    case "SIGN_UP_NOT_ALLOWED":
      return result.reason || "This account cannot sign in here. Contact an administrator.";
    default:
      return "Something went wrong. Try again.";
  }
}

function networkMessage(error) {
  return error?.isSuperTokensGeneralError ? error.message : "Could not reach the server. Check your connection and try again.";
}

/** The signed-in person's local profile, or null when there is no usable session. */
async function loadProfile() {
  initSuperTokens();
  if (!(await Session.doesSessionExist())) return null;
  const res = await apiFetch("/v1/auth/me");
  return res.ok ? toUser(res.data.user) : null;
}

/** Where to land after a social sign-in round trip (kept for this tab only). */
const SOCIAL_NEXT_KEY = "afd:social-next";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /** Reloads the local profile (role, name) from the API. */
  const refresh = useCallback(async () => {
    const next = await loadProfile();
    setUser(next);
    return next;
  }, []);

  useEffect(() => {
    let live = true;
    loadProfile()
      .then((next) => live && setUser(next))
      .catch(() => live && setUser(null))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, []);

  const login = useCallback(
    async (email, password) => {
      initSuperTokens();
      try {
        const result = await EmailPassword.signIn({
          formFields: [
            { id: "email", value: email.trim() },
            { id: "password", value: password },
          ],
        });
        if (result.status !== "OK") return { success: false, message: describe(result) };
        const profile = await refresh();
        if (!profile) {
          await Session.signOut();
          return { success: false, message: "This account is turned off. Contact an administrator." };
        }
        return { success: true, user: profile };
      } catch (error) {
        return { success: false, message: networkMessage(error) };
      }
    },
    [refresh],
  );

  const register = useCallback(
    async (name, email, password) => {
      initSuperTokens();
      try {
        const result = await EmailPassword.signUp({
          formFields: [
            { id: "email", value: email.trim() },
            { id: "password", value: password },
          ],
        });
        if (result.status !== "OK") return { success: false, message: describe(result) };
        // Sign-up starts a session. Save the name on the local profile, then load it.
        await refresh();
        if (name.trim()) await apiFetch("/v1/auth/me", { method: "PATCH", body: { full_name: name.trim() } });
        const profile = await refresh();
        return { success: true, user: profile };
      } catch (error) {
        return { success: false, message: networkMessage(error) };
      }
    },
    [refresh],
  );

  /**
   * Sends the browser to the provider's sign-in page. The provider returns to
   * /auth/callback/<provider>, which calls `completeSocialSignIn`.
   */
  const socialSignIn = useCallback(async (provider, next) => {
    initSuperTokens();
    try {
      const url = await ThirdParty.getAuthorisationURLWithQueryParamsAndSetState({
        thirdPartyId: provider,
        frontendRedirectURI: `${window.location.origin}/auth/callback/${provider}`,
      });
      if (next) sessionStorage.setItem(SOCIAL_NEXT_KEY, next);
      else sessionStorage.removeItem(SOCIAL_NEXT_KEY);
      window.location.assign(url);
      return { success: true };
    } catch (error) {
      return { success: false, message: networkMessage(error) };
    }
  }, []);

  /** Finishes a social sign-in on the callback page. */
  const completeSocialSignIn = useCallback(async () => {
    initSuperTokens();
    try {
      const result = await ThirdParty.signInAndUp();
      if (result.status === "NO_EMAIL_GIVEN_BY_PROVIDER") {
        return {
          success: false,
          message: "That account did not share an email address. Use another account, or sign in with email.",
        };
      }
      if (result.status !== "OK") {
        return { success: false, message: result.reason || "This account cannot sign in here. Contact an administrator." };
      }
      // Link to the local profile. If that fails (for example an email account already
      // uses this address), end the session and show the API's reason.
      const res = await apiFetch("/v1/auth/me");
      if (!res.ok) {
        await Session.signOut();
        setUser(null);
        return { success: false, message: res.error || "This account cannot sign in here. Contact an administrator." };
      }
      const profile = toUser(res.data.user);
      setUser(profile);
      const next = sessionStorage.getItem(SOCIAL_NEXT_KEY);
      sessionStorage.removeItem(SOCIAL_NEXT_KEY);
      return { success: true, user: profile, next };
    } catch (error) {
      const text = String(error?.message ?? "");
      if (text.includes("access_denied")) {
        return { success: false, message: "Sign-in was cancelled at the provider." };
      }
      if (/auth state|No state|Auth provider responded/i.test(text)) {
        return {
          success: false,
          message: "This sign-in link has expired or was already used. Start again from the sign-in page.",
        };
      }
      return { success: false, message: networkMessage(error) };
    }
  }, []);

  /**
   * Ends the session. With `redirectTo`, the browser goes straight there with a full page load,
   * so a protected page never sees the session vanish and sends the person to sign-in instead.
   */
  const logout = useCallback(async ({ redirectTo } = {}) => {
    initSuperTokens();
    try {
      await Session.signOut();
    } finally {
      if (redirectTo) window.location.replace(redirectTo);
      else setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isStaff: STAFF_ROLES.includes(user?.role),
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
      refresh,
      socialSignIn,
      completeSocialSignIn,
    }),
    [user, loading, login, register, logout, refresh, socialSignIn, completeSocialSignIn],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Where to send someone after they sign in. */
export function homeFor() {
  // Every role starts on the portal overview; its sidebar lists what the role can open.
  return "/dashboard";
}
