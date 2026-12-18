"use client";

import { useState } from "react";
import { Eye, ImageOff } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { VerificationChip } from "@/components/afd/StatusChips";
import EmptyState from "@/components/afd/EmptyState";
import { formatDateTime } from "@/lib/format";

/**
 * Gallery (DESIGN.md §6): lazy horizontal strip, full-screen view with caption, location, credit
 * and verification. Sensitive images are blurred behind a "Show image" control.
 * Items: `{ id, src, thumb, caption, credit, location, level, sensitive, at }`.
 * Only real, approved, credited photos belong here; there is no placeholder imagery (DESIGN.md §8).
 */
export default function Gallery({ items }) {
  const [openId, setOpenId] = useState(null);
  const [revealed, setRevealed] = useState({});
  const open = items.find((i) => i.id === openId);

  if (!items.length) {
    return (
      <EmptyState icon={ImageOff} title="No approved photos yet">
        Photos appear here after a reviewer approves them.
      </EmptyState>
    );
  }

  return (
    <>
      <ul className="flex gap-2 overflow-x-auto pb-1">
        {items.map((item) => {
          const hidden = item.sensitive && !revealed[item.id];
          return (
            <li key={item.id} className="relative shrink-0">
              <button
                type="button"
                onClick={() => (hidden ? setRevealed((r) => ({ ...r, [item.id]: true })) : setOpenId(item.id))}
                className="relative block h-20 w-28 overflow-hidden rounded-[var(--radius-control)] bg-muted"
                aria-label={hidden ? `Show sensitive image: ${item.caption}` : `Open image: ${item.caption}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumb || item.src} alt="" loading="lazy" className={`h-full w-full object-cover ${hidden ? "blur-lg" : ""}`} />
                {hidden && (
                  <span className="absolute inset-0 flex items-center justify-center gap-1 bg-ink/50 text-xs font-medium text-white">
                    <Eye className="h-3.5 w-3.5" aria-hidden />
                    Show image
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="sm:max-w-3xl">
          {open && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={open.src} alt={open.caption} className="max-h-[70dvh] w-full rounded-[var(--radius-control)] object-contain" />
              <DialogTitle className="text-base">{open.caption}</DialogTitle>
              <DialogDescription>
                {open.location} · {formatDateTime(open.at)} UTC · Photo: {open.credit}
              </DialogDescription>
              <VerificationChip level={open.level} className="self-start" />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
