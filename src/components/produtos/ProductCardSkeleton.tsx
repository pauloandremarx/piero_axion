export default function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden bg-transparent">
      <div className="aspect-[4/5] animate-pulse bg-[#e9e2d9]" />
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-6 w-4/5 animate-pulse bg-[#ede5dc]" />
            <div className="h-3 w-2/5 animate-pulse bg-[#f2ebe3]" />
          </div>
          <div className="h-4 w-16 animate-pulse bg-[#e2d7cb]" />
        </div>
      </div>
    </div>
  );
}
