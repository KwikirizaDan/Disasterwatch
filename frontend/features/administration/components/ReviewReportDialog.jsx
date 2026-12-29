"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { photoSrc } from "@/lib/api";
import { adminApi, keys } from "../api";
import FormPopup from "./FormPopup";

const DECISIONS = [
  { value: "approved", label: "Approve" },
  { value: "published", label: "Publish" },
  { value: "flagged", label: "Flag for a second look" },
  { value: "rejected", label: "Reject" },
  { value: "withdrawn", label: "Withdraw" },
];

/** Records a review decision on a field report (PATCH /v1/field-reports/{id}/moderation). */
export default function ReviewReportDialog({ report, onClose }) {
  const queryClient = useQueryClient();
  const review = useMutation({
    mutationFn: (values) => adminApi.update(`/v1/field-reports/${report.id}/moderation`, values),
    onSuccess: () => {
      toast.success("Decision saved.");
      onClose();
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: keys.reports }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });

  return (
        <FormPopup
          open
          onOpenChange={(o) => !o && onClose()}
          formId="review-form"
          title="Review report"
          description={report.title}
          submitLabel="Save decision"
          item={{ status: report.status === "pending" ? "approved" : report.status, notes: report.moderation_notes, is_public: report.is_public }}
          fields={[
            { name: "status", label: "Decision", type: "select", required: true, options: DECISIONS, wide: true },
            { name: "notes", label: "Notes for the team", type: "textarea", maxLength: 2000 },
            { name: "is_public", label: "Show on public pages (approved or published reports only)", type: "checkbox" },
          ]}
          validate={(v) => (v.is_public && !["approved", "published"].includes(v.status) ? "Only approved or published reports can be public." : null)}
          onSubmit={(values) => review.mutateAsync(values)}
        >
          <div className="flex flex-col gap-2 rounded-sm border bg-muted/40 p-3 text-sm">
            <p className="font-semibold">What they sent</p>
            {/* Report text is untrusted: shown as plain text, never as HTML. */}
            <p className="max-h-40 overflow-y-auto break-words whitespace-pre-line text-muted-foreground">{report.description}</p>
            {report.media_urls?.length > 0 && (
              <ul className="grid grid-cols-3 gap-2" aria-label="Photos sent with the report">
                {report.media_urls.map((url, i) => (
                  <li key={url}>
                    <a href={photoSrc(url)} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden rounded-sm border focus-visible:outline-2 focus-visible:outline-ring">
                      {/* eslint-disable-next-line @next/next/no-img-element -- stored report photo served by the API */}
                      <img src={photoSrc(url)} alt={`Photo ${i + 1} of ${report.media_urls.length}, opens full size`} className="size-full object-cover" loading="lazy" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </FormPopup>
  );
}
