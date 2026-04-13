export default function ExclusiveShowcaseSkeleton() {
  return (
    <>
      <div className="mt-10 grid gap-4 px-[1em] desktop:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index}>
            <div className="aspect-[4/5] w-full animate-pulse bg-[#e7ddd2]" />
            <div className="space-y-2 bg-transparent px-4 py-4 tablet:px-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-8 w-4/5 animate-pulse bg-[#eee5db]" />
                  <div className="h-3 w-2/5 animate-pulse bg-[#f3ece3]" />
                </div>
                <div className="h-4 w-16 animate-pulse bg-[#e1d6ca]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
