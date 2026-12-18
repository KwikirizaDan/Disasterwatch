/** Shared card shell for dashboard sections. */
export default function Panel({ title, action, children, className = "", ...props }) {
  return (
    <section className={`flex flex-col rounded-xl border bg-card p-4 shadow-sm ${className}`} {...props}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
