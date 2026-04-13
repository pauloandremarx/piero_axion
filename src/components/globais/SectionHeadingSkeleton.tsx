export default function SectionHeadingSkeleton() {
  return (
    <div className="mb-8 flex flex-col gap-4 tablet:mb-10">
      <div className="h-3 w-28 animate-pulse bg-[#e6ddd2]" />
      <div className="h-12 w-full max-w-[34rem] animate-pulse bg-[#ede4da]" />
      <div className="space-y-3">
        <div className="h-3 w-full max-w-[36rem] animate-pulse bg-[#f2ebe3]" />
        <div className="h-3 w-full max-w-[30rem] animate-pulse bg-[#f2ebe3]" />
      </div>
    </div>
  );
}
