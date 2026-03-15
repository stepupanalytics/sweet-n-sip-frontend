import SkeletonBar from "../SkeletonBar/SkeletonBar";

const marqueeCards = [
  ["w-11/12", "w-full", "w-10/12", "w-8/12"],
  ["w-full", "w-10/12", "w-8/12", "w-11/12"],
  ["w-10/12", "w-full", "w-9/12", "w-7/12"],
];

export default function ReviewsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="relative overflow-hidden bg-(--color-background) px-4 py-16 sm:px-6 lg:px-10 lg:py-20"
    >
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -left-20 top-8 h-48 w-48 rounded-full bg-(--color-text-highlight)/25 blur-3xl" />
        <div className="absolute -right-20 bottom-16 h-56 w-56 rounded-full bg-(--color-highlight)/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <div className="flex flex-col items-center motion-safe:animate-pulse">
            <SkeletonBar className="h-4 w-32 sm:h-5 sm:w-40" />
            <SkeletonBar className="mt-3 h-8 w-full max-w-xl sm:h-10 lg:h-12" />
            <SkeletonBar className="mt-4 h-4 w-full max-w-2xl" />
          </div>
        </header>

        <div className="mt-10 flex justify-center">
          <div className="rounded-full border border-(--color-highlight)/18 bg-white/84 px-6 py-4 shadow-[0_18px_32px_rgba(87,16,32,0.12)] sm:px-8">
            <div className="flex flex-wrap items-center justify-center gap-4 motion-safe:animate-pulse sm:gap-5">
              <SkeletonBar className="h-6 w-36" />
              <SkeletonBar className="h-12 w-20 sm:h-14 sm:w-24" />
              <div className="hidden h-9 w-px bg-(--color-highlight)/16 sm:block" />
              <SkeletonBar className="h-7 w-44 sm:h-8 sm:w-56" />
            </div>
          </div>
        </div>

        <div className="mt-8 relative px-2 py-4 sm:px-4">
          <div className="absolute left-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border border-(--color-highlight)/14 bg-white/92 sm:left-5 sm:h-11 sm:w-11" />
          <div className="absolute right-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full border border-(--color-highlight)/14 bg-white/92 sm:right-5 sm:h-11 sm:w-11" />

          <div className="flex gap-3 px-10 motion-safe:animate-pulse sm:gap-4 sm:px-20">
            {marqueeCards.map((widths, index) => (
              <div
                key={index}
                className="flex h-108 w-62 shrink-0 flex-col rounded-3xl border border-(--color-highlight)/12 bg-white/72 p-4.5 sm:h-100 sm:w-76 sm:p-6 lg:h-96 lg:w-82"
              >
                <SkeletonBar className="h-5 w-32" />
                <SkeletonBar className="mt-3 h-4 w-20" />

                <div className="mt-5 flex-1 space-y-3 overflow-hidden">
                  {widths.map((width, lineIndex) => (
                    <SkeletonBar key={lineIndex} className={`h-3.5 ${width}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
