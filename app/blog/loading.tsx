export default function BlogLoading() {
  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] dark:bg-slate-950">
      <div className="border-b border-blue-100 bg-[#EFF6FF] py-14 dark:border-slate-800 dark:bg-slate-900">
        <div className="container-pg space-y-4">
          <div className="h-5 w-32 animate-pulse rounded-full bg-blue-200/70 dark:bg-slate-800" />
          <div className="h-10 w-2/3 max-w-xl animate-pulse rounded-xl bg-blue-200/70 dark:bg-slate-800" />
          <div className="h-5 w-1/2 max-w-md animate-pulse rounded-lg bg-blue-100 dark:bg-slate-800" />
        </div>
      </div>

      <div className="container-pg py-12 space-y-8">
        <div className="h-80 w-full animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
