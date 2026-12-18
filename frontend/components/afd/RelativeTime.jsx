"use client";

import { useNow } from "@/lib/useNow";
import { formatDateTime, formatRelative } from "@/lib/format";

/** "updated 2 hours ago". Renders the absolute UTC time until the client clock is known. */
export default function RelativeTime({ iso, prefix = "" }) {
  const now = useNow();
  const absolute = `${formatDateTime(iso)} UTC`;
  return (
    <time dateTime={iso} title={absolute}>
      {prefix}
      {now == null ? absolute : formatRelative(iso, now)}
    </time>
  );
}
