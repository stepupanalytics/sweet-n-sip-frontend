import SkeletonBar from "../SkeletonBar/SkeletonBar";

export default function FooterSkeleton() {
  return (
    <footer
      aria-hidden="true"
      className="overflow-hidden text-(--color-background)"
      style={{ backgroundColor: "var(--color-highlight)" }}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-6 pt-14 sm:px-6 lg:px-10 lg:pt-16">
        <div className="grid gap-10 motion-safe:animate-pulse md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-white/18" />
              <div className="space-y-3">
                <SkeletonBar tone="light" className="h-5 w-40 sm:w-48" />
                <SkeletonBar tone="light" className="h-3.5 w-24" />
              </div>
            </div>

            <div className="space-y-3">
              <SkeletonBar tone="light" className="h-3.5 w-full max-w-sm" />
              <SkeletonBar tone="light" className="h-3.5 w-44 sm:w-52" />
              <SkeletonBar tone="light" className="h-3.5 w-36 sm:w-44" />
            </div>
          </div>

          <div className="space-y-4">
            <SkeletonBar tone="light" className="h-5 w-28" />
            <div className="space-y-3">
              <SkeletonBar tone="light" className="h-3.5 w-24" />
              <SkeletonBar tone="light" className="h-3.5 w-20" />
              <SkeletonBar tone="light" className="h-3.5 w-24" />
              <SkeletonBar tone="light" className="h-3.5 w-28" />
            </div>
          </div>

          <div className="space-y-4">
            <SkeletonBar tone="light" className="h-5 w-24" />
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-white/12" />
              <div className="h-11 w-11 rounded-full bg-white/12" />
              <div className="h-11 w-11 rounded-full bg-white/12" />
              <div className="h-11 w-11 rounded-full bg-white/12" />
            </div>
          </div>
        </div>

        <div className="h-px w-full bg-white/18" />

        <div className="flex justify-center motion-safe:animate-pulse">
          <SkeletonBar tone="light" className="h-3.5 w-56 sm:w-72" />
        </div>
      </div>
    </footer>
  );
}
