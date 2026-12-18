/**
 * Glass panel (DESIGN.md §6): translucent over the map, solid when blur is unsupported or
 * reduced transparency is requested. `strong` raises opacity for text-heavy panels.
 */
export default function GlassPanel({ as: Tag = "section", title, titleId, action, strong = false, className = "", children, ...props }) {
  return (
    <Tag
      className={`glass ${strong ? "glass-strong" : ""} flex flex-col p-4 ${className}`}
      aria-labelledby={title ? titleId : undefined}
      {...props}
    >
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && (
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}
