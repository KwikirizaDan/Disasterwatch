"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Global `selectedTime` (UI_SPEC.md §2): "live" or an ISO time, stored in the URL as `?t=`.
 * Components using this hook must render inside a <Suspense> boundary (Next.js useSearchParams).
 */
export function useSelectedTime() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const t = searchParams.get("t");
  const selectedTime = t && !Number.isNaN(Date.parse(t)) ? t : "live";

  const setSelectedTime = useCallback(
    (next) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === "live" || next == null) params.delete("t");
      else params.set("t", next);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return [selectedTime, setSelectedTime];
}
