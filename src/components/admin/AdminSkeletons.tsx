interface SkeletonBlockProps {
  className: string;
}

function SkeletonBlock({ className }: SkeletonBlockProps) {
  return <div className={`animate-pulse bg-[#ebe5db] ${className}`} />;
}

export function AdminMetricSkeletons() {
  return (
    <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="border border-noir/10 bg-white p-6">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="mt-5 h-10 w-28" />
        </div>
      ))}
    </div>
  );
}

export function AdminPanelSkeleton() {
  return (
    <div className="border border-noir/10 bg-white p-6 tablet:p-8">
      <SkeletonBlock className="h-3 w-32" />
      <SkeletonBlock className="mt-4 h-10 w-56" />
      <div className="mt-8 grid gap-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="grid gap-2">
            <div className="flex items-center justify-between gap-4">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-3 w-20" />
            </div>
            <SkeletonBlock className="h-2 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCardsGridSkeleton() {
  return (
    <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <article key={index} className="border border-noir/10 bg-white">
          <SkeletonBlock className="h-[320px] w-full" />
          <div className="grid gap-4 p-5">
            <div>
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="mt-4 h-8 w-3/4" />
              <SkeletonBlock className="mt-4 h-4 w-20" />
            </div>
            <div className="grid gap-2">
              <SkeletonBlock className="h-3 w-28" />
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-3 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-11 w-full" />
              <SkeletonBlock className="h-11 w-full" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function AdminTableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="border border-noir/10 bg-white p-6 tablet:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <SkeletonBlock className="h-3 w-28" />
          <SkeletonBlock className="mt-4 h-10 w-40" />
        </div>
        <SkeletonBlock className="h-3 w-16" />
      </div>

      <div className="mt-8 overflow-x-auto">
        <div className="min-w-full">
          <div className="grid grid-cols-1 gap-3">
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid gap-3 border-t border-noir/8 py-4"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: columns }).map((__, columnIndex) => (
                  <SkeletonBlock
                    key={columnIndex}
                    className={columnIndex === 0 ? 'h-4 w-3/4' : 'h-4 w-full'}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
