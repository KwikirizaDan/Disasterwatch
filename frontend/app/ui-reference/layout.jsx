import GlobalHeader from "@/components/layout/GlobalHeader";

/** Every UI reference page shares the project's global header. */
export default function UIReferenceLayout({ children }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="relative z-[600] px-2 pt-2 sm:px-4 sm:pt-3">
        <GlobalHeader />
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
