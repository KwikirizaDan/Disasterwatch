/** Empty states invite action (DESIGN.md §10). */
export default function EmptyState({ icon: Icon, title, children, action, className = "" }) {
  return (
    <div className={`flex flex-col items-start gap-2 rounded-[var(--radius-control)] border border-dashed p-5 ${className}`}>
      {Icon && <Icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.75} aria-hidden />}
      {title && <p className="font-medium">{title}</p>}
      {children && <div className="text-sm text-muted-foreground">{children}</div>}
      {action}
    </div>
  );
}
