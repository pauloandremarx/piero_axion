export default function ProductGallerySkeleton() {
  return (
    <div className="grid gap-4">
      <div className="aspect-[4/5] animate-pulse bg-[#e8dfd5]" />
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="aspect-square animate-pulse bg-[#f0e8df]" />
        ))}
      </div>
    </div>
  );
}
