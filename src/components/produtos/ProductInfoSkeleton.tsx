export default function ProductInfoSkeleton() {
  return (
    <div className="glass-panel h-fit p-6 tablet:p-8">
      <div className="h-3 w-28 animate-pulse bg-[#e7ddd1]" />
      <div className="mt-4 h-14 w-full max-w-[24rem] animate-pulse bg-[#ece2d7]" />
      <div className="mt-5 h-8 w-32 animate-pulse bg-[#efe6db]" />
      <div className="mt-5 space-y-3">
        <div className="h-3 w-full animate-pulse bg-[#f3ece4]" />
        <div className="h-3 w-full animate-pulse bg-[#f3ece4]" />
        <div className="h-3 w-4/5 animate-pulse bg-[#f3ece4]" />
      </div>

      <div className="mt-8 grid gap-5">
        <div>
          <div className="mb-3 h-3 w-20 animate-pulse bg-[#eae1d7]" />
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-11 w-14 animate-pulse bg-[#f2ebe3]" />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 h-3 w-24 animate-pulse bg-[#eae1d7]" />
          <div className="h-12 w-36 animate-pulse bg-[#f2ebe3]" />
        </div>

        <div className="grid gap-3">
          <div className="h-12 animate-pulse bg-[#1b1412]" />
          <div className="h-12 animate-pulse bg-[#efe8df]" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="h-12 animate-pulse bg-[#f2ebe3]" />
          <div className="h-12 animate-pulse bg-[#f2ebe3]" />
        </div>

        <div className="bg-noir px-5 py-6">
          <div className="h-3 w-32 animate-pulse bg-white/20" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-3 w-full animate-pulse bg-white/10" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
