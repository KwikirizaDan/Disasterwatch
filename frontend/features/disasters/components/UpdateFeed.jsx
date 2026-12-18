import { MessageSquareText } from "lucide-react";
import { VerificationChip } from "@/components/afd/StatusChips";
import EmptyState from "@/components/afd/EmptyState";
import { formatDateTime } from "@/lib/format";

/** UpdateFeed (UI_SPEC.md §4): time, text, source, verification label. */
export default function UpdateFeed({ updates }) {
  if (!updates.length) {
    return (
      <EmptyState icon={MessageSquareText} title="No updates for this time">
        Move the dial forward or return to live.
      </EmptyState>
    );
  }
  return (
    <ol className="flex flex-col gap-3">
      {updates.map((u) => (
        <li key={u.at + u.text} className="border-l-2 border-line pl-3">
          <p className="text-xs text-muted-foreground">
            <time dateTime={u.at}>{formatDateTime(u.at)} UTC</time>
          </p>
          <p className="text-sm">{u.text}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {u.source}
            <VerificationChip level={u.level} />
          </p>
        </li>
      ))}
    </ol>
  );
}
