export default function PageLoadingSkeleton() {
  return (
    <div
      className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]"
      aria-busy="true"
      aria-live="polite"
    >
      {/* Top Header Placeholder matching SiteHeader height */}
      <div className="sticky top-0 z-40 white-ui-header-bg text-white shadow-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full border-2 border-white/60 bg-white/25" />
            <div className="space-y-1.5">
              <div className="h-4 w-40 rounded-full bg-white/30" />
              <div className="h-2.5 w-28 rounded-full bg-white/20" />
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-white/15 lg:hidden" />
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 pb-28 pt-6 sm:px-6">
        <div className="white-ui-card animate-pulse rounded-3xl p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 shrink-0 rounded-2xl bg-blue-100" />
            <div className="flex-1 space-y-2.5">
              <div className="h-3 w-24 rounded-full bg-blue-100" />
              <div className="h-7 w-48 rounded-full bg-slate-200" />
              <div className="h-4 w-full max-w-md rounded-full bg-slate-100" />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="white-ui-card h-44 animate-pulse rounded-3xl bg-white" />
          <div className="white-ui-card h-44 animate-pulse rounded-3xl bg-white" />
          <div className="white-ui-card hidden h-44 animate-pulse rounded-3xl bg-white lg:block" />
        </div>
      </main>
    </div>
  );
}
