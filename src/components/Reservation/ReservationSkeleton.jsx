import SkeletonBar from "../SkeletonBar/SkeletonBar";

const celebrationCards = ["w-28", "w-32", "w-24"];

const formRows = [
  ["w-20", "w-28"],
  ["w-24", "w-[6.5rem]"],
  ["w-[4.5rem]", "w-[5.5rem]"],
];

function FieldSkeleton({ labelWidth }) {
  return (
    <div className="flex flex-col gap-2">
      <SkeletonBar className={`h-3.5 ${labelWidth}`} />
      <div className="h-12.5 rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 px-4 py-3">
        <SkeletonBar className="h-full w-[68%]" />
      </div>
    </div>
  );
}

export default function ReservationSkeleton() {
  return (
    <section
      aria-hidden="true"
      id="reservation"
      className="bg-(--color-background) px-4 py-16 sm:px-6 lg:px-10 lg:py-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8 text-center sm:mb-10">
          <div className="flex flex-col items-center motion-safe:animate-pulse">
            <SkeletonBar className="h-4 w-28 sm:h-5 sm:w-32" />
            <SkeletonBar className="mt-2 h-8 w-full max-w-xl sm:h-10 lg:h-12" />
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-[0.95fr_1.05fr]">
          <aside className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-(--color-component-background) p-6 sm:p-8 lg:p-10">
            <div className="motion-safe:animate-pulse">
              <SkeletonBar className="h-3.5 w-24" />
              <SkeletonBar className="mt-5 h-8 w-full max-w-sm sm:h-9" />

              <div className="mt-4 max-w-[38ch] space-y-3">
                <SkeletonBar className="h-4 w-full" />
                <SkeletonBar className="h-4 w-[88%]" />
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {celebrationCards.map((width, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-(--color-highlight)/12 bg-white/60 px-4 py-3"
                  >
                    <SkeletonBar className={`h-4 ${width}`} />
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <div className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-white/65 p-6 sm:p-8 lg:p-10">
            <div className="grid gap-5 motion-safe:animate-pulse">
              <div className="grid gap-5 sm:grid-cols-2">
                <FieldSkeleton labelWidth={formRows[0][0]} />
                <FieldSkeleton labelWidth={formRows[0][1]} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FieldSkeleton labelWidth={formRows[1][0]} />
                <FieldSkeleton labelWidth={formRows[1][1]} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FieldSkeleton labelWidth={formRows[2][0]} />
                <FieldSkeleton labelWidth={formRows[2][1]} />
              </div>

              <div className="flex flex-col gap-2">
                <SkeletonBar className="h-3.5 w-32" />
                <div className="rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 px-4 py-3">
                  <div className="space-y-2.5">
                    <SkeletonBar className="h-4 w-full" />
                    <SkeletonBar className="h-4 w-[94%]" />
                    <SkeletonBar className="h-4 w-[82%]" />
                  </div>
                </div>
              </div>

              <div className="mt-1 rounded-xl bg-(--color-highlight) px-6 py-3.5">
                <SkeletonBar className="h-4 w-32 bg-(--color-background)/60" />
              </div>
            </div>

            <div className="mt-4 min-h-6 motion-safe:animate-pulse">
              <SkeletonBar className="h-3.5 w-32" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
