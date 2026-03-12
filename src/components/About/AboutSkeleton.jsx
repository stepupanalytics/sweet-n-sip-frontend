import SkeletonBar from "../SkeletonBar/SkeletonBar";

const flavorPillars = [
  { titleWidth: "w-28", detailWidth: "w-full max-w-md", detailWidthAlt: "w-4/5 max-w-sm" },
  { titleWidth: "w-24", detailWidth: "w-full max-w-sm", detailWidthAlt: "w-3/4 max-w-xs" },
  { titleWidth: "w-32", detailWidth: "w-full max-w-lg", detailWidthAlt: "w-5/6 max-w-md" },
];

const signatureTouches = ["w-20", "w-28", "w-24", "w-32", "w-24"];

export default function AboutSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-(--color-component-background) px-4 py-12 sm:px-6 lg:px-10 lg:py-14"
    >
      <div className="mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <div className="flex flex-col items-center motion-safe:animate-pulse">
            <SkeletonBar className="h-4 w-28 sm:h-5 sm:w-32" />
            <SkeletonBar className="mt-3 h-8 w-full max-w-xl sm:h-10 lg:h-12" />
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:gap-7">
          <article className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-(--color-component-background) p-2.5 sm:p-3">
            <div className="h-80 w-full rounded-[1.4rem] bg-(--color-highlight)/10 motion-safe:animate-pulse sm:h-100 lg:h-120" />
          </article>

          <article className="rounded-4xl border border-(--color-highlight)/16 bg-(--color-background)/78 p-6 sm:p-8 lg:p-9">
            <div className="motion-safe:animate-pulse">
              <SkeletonBar className="h-3.5 w-24" />
              <SkeletonBar className="mt-3 h-7 w-full max-w-md sm:h-8 sm:max-w-lg" />

              <div className="mt-4 space-y-3">
                <SkeletonBar className="h-4 w-full" />
                <SkeletonBar className="h-4 w-[94%]" />
              </div>

              <div className="mt-3 space-y-3">
                <SkeletonBar className="h-4 w-full" />
                <SkeletonBar className="h-4 w-[88%]" />
              </div>

              <div className="mt-6 space-y-4">
                {flavorPillars.map((pillar, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[auto_1fr] gap-3 border-b border-(--color-highlight)/15 pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="mt-0.5 h-8 w-8 rounded-full border border-(--color-highlight)/20 bg-(--color-highlight)/8" />
                    <div>
                      <SkeletonBar className={`h-3.5 ${pillar.titleWidth}`} />
                      <div className="mt-2 space-y-2">
                        <SkeletonBar className={`h-3.5 ${pillar.detailWidth}`} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-l-2 border-(--color-text-highlight) pl-4">
                <SkeletonBar className="h-3.5 w-32" />
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">
                  {signatureTouches.map((width, index) => (
                    <SkeletonBar key={index} className={`h-3.5 ${width}`} />
                  ))}
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
