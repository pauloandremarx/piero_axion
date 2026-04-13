export default function CheckoutSuccessSkeleton() {
  return (
    <div className="mt-8 animate-pulse">
      <div className="grid gap-0 border border-noir/10 bg-[#efe8df] tablet:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="border-b border-noir/10 p-6 last:border-b-0 tablet:border-b-0 tablet:border-r last:tablet:border-r-0"
          >
            <div className="h-3 w-20 bg-[#ddd2c5]" />
            <div className="mt-3 h-5 w-28 bg-[#e6dbcf]" />
            {index === 2 ? (
              <div className="mt-3 space-y-2">
                <div className="h-4 w-full bg-[#e9dfd4]" />
                <div className="h-4 w-4/5 bg-[#e9dfd4]" />
                <div className="h-4 w-3/5 bg-[#e9dfd4]" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
