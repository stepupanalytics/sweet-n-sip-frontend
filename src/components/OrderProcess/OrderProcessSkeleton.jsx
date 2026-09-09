import SkeletonBar from "../SkeletonBar/SkeletonBar";

export default function OrderProcessSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-[#f7f3ec] px-3.5 py-7 sm:px-6 sm:py-11 md:py-13 border-b border-[#1b382b]/10"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 pb-3.5 sm:pb-5 border-b border-[#1b382b]/10">
          <div className="space-y-2">
            <SkeletonBar className="h-4 w-28 rounded-full" />
            <SkeletonBar className="h-8 w-60 rounded-md" />
          </div>
          <div className="h-9 sm:h-10 w-44 sm:w-48 rounded-full bg-[#1b382b]/10" />
        </div>

        {/* 3 Step Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 mt-3.5 sm:mt-5">
          {[1, 2, 3].map(item => (
            <div
              key={item}
              className="rounded-2xl sm:rounded-3xl border border-[#1b382b]/10 bg-white/60 p-4.5 sm:p-5 flex flex-col justify-between h-40 sm:h-44"
            >
              <div>
                <div className="flex items-center justify-between">
                  <SkeletonBar className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl" />
                  <SkeletonBar className="h-4 sm:h-5 w-14 sm:w-16 rounded-full" />
                </div>
                <SkeletonBar className="mt-3 sm:mt-4 h-5 w-32 rounded-md" />
                <SkeletonBar className="mt-2 h-3.5 w-full rounded-md" />
              </div>
              <SkeletonBar className="h-3.5 w-24 rounded-md" />
            </div>
          ))}
        </div>

        {/* Bottom Bar Skeleton */}
        <div className="mt-4 sm:mt-6 pt-3.5 sm:pt-5 border-t border-[#1b382b]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SkeletonBar className="h-4 w-60 rounded-md" />
          <SkeletonBar className="h-9 w-full sm:w-36 rounded-full" />
        </div>

        {/* B2B Strip Skeleton */}
        <div className="mt-3 sm:mt-4 rounded-xl sm:rounded-2xl border border-[#1b382b]/10 bg-white/40 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <SkeletonBar className="h-4 w-full sm:w-72 rounded-md" />
          <SkeletonBar className="h-5 w-24 rounded-md" />
        </div>
      </div>
    </section>
  );
}
