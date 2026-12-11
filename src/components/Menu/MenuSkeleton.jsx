import SkeletonBar from "../SkeletonBar/SkeletonBar";

const tabWidths = [
  "w-24 lg:w-32",
  "w-28 lg:w-36",
  "w-20 lg:w-28",
  "w-32 lg:w-40",
  "w-24 lg:w-32",
  "w-28 lg:w-36",
  "w-20 lg:w-28",
];

export default function MenuSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8 animate-pulse">
      {/* Category Tabs Skeleton */}
      <aside className="order-1 min-w-0 max-w-full sm:overflow-hidden lg:w-fit lg:overflow-visible">
        <div className="flex flex-nowrap gap-2.5 overflow-x-auto sm:gap-3 lg:sticky lg:top-28 lg:flex-col lg:gap-2 lg:overflow-visible">
          {/* Open PDF Skeleton */}
          <div className="h-10 w-28 shrink-0 rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/55 p-3 sm:w-32 lg:h-12 lg:w-48 lg:rounded-2xl flex items-center">
            <SkeletonBar className="h-4 w-20" />
          </div>

          {tabWidths.map((width, idx) => (
            <div
              key={idx}
              className={`h-10 shrink-0 rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/55 p-3 sm:px-5 lg:h-12 lg:w-48 lg:rounded-2xl flex items-center ${
                idx === 0 ? "border-(--color-highlight)/30 bg-(--color-highlight)/10" : ""
              }`}
            >
              <SkeletonBar className={`h-4 ${width}`} />
            </div>
          ))}
        </div>
      </aside>

      {/* Menu Items Grid Skeleton */}
      <div className="order-2">
        {/* Category Header */}
        <div className="mb-4 border-b border-(--color-highlight)/14 pb-2 lg:mb-6">
          <SkeletonBar className="h-7 w-40 sm:h-8 sm:w-48" />
        </div>

        {/* Item Cards Grid */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col overflow-hidden rounded-xl border border-(--color-highlight)/15 bg-(--color-background)/70 p-0 shadow-[0_8px_24px_rgba(176,18,79,0.08)]"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 border-b border-(--color-highlight)/10 px-3 py-2.5 sm:px-4">
                <SkeletonBar className="h-4 w-36 sm:w-44" />
                <div className="h-7 w-16 rounded-lg bg-(--color-highlight)/10 px-2.5 py-1 flex items-center justify-center">
                  <SkeletonBar className="h-3.5 w-10" />
                </div>
              </div>

              {/* Description */}
              <div className="flex-1 space-y-2 px-3 py-3 sm:px-4">
                <SkeletonBar className="h-3 w-full" />
                <SkeletonBar className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
