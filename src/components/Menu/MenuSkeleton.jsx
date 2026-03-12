import SkeletonBar from "../SkeletonBar/SkeletonBar";

const categoryWidths = ["w-28", "w-32", "w-24", "w-[7rem]"];

const menuCards = [
  { title: "w-32", price: "w-[4.5rem]", line: "w-full" },
  { title: "w-36", price: "w-20", line: "w-[88%]" },
  { title: "w-28", price: "w-16", line: "w-full" },
  { title: "w-[8rem]", price: "w-[4.5rem]", line: "w-[84%]" },
];

function MenuCardSkeleton({ card }) {
  return (
    <article className="h-44 overflow-hidden rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/72 sm:h-48 lg:h-50">
      <div className="flex h-full flex-row-reverse items-stretch justify-between">
        <div className="h-full w-32 shrink-0 border-l border-(--color-highlight)/14 bg-(--color-highlight)/10 sm:w-36 lg:w-44" />

        <div className="flex flex-1 flex-col gap-2 p-2.5 sm:p-3 lg:p-4">
          <SkeletonBar className={`h-5 ${card.title}`} />
          <SkeletonBar className={`h-8 ${card.price}`} />
          <SkeletonBar className={`mt-1 h-3.5 ${card.line}`} />
        </div>
      </div>
    </article>
  );
}

export default function MenuSkeleton() {
  return (
    <section
      aria-hidden="true"
      id="menu"
      className="min-h-screen bg-(--color-component-background) px-4 py-10 sm:px-6 sm:py-12 md:px-8 lg:px-10 lg:py-16"
    >
      <div className="mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-11 lg:mb-12">
          <div className="flex flex-col items-center motion-safe:animate-pulse">
            <SkeletonBar className="h-4 w-24 sm:h-5 sm:w-28" />
            <SkeletonBar className="mt-3 h-8 w-full max-w-lg sm:h-10 lg:h-12" />
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
          <aside className="order-1">
            <div className="flex flex-wrap gap-2.5 motion-safe:animate-pulse sm:gap-3 lg:sticky lg:top-28 lg:flex-col lg:gap-2 justify-center">
              {categoryWidths.map((width, index) => (
                <div
                  key={index}
                  className={`rounded-xl border px-4 py-2.5 sm:px-5 lg:w-full lg:rounded-2xl lg:px-4 lg:py-3 ${
                    index === 1
                      ? "border-(--color-highlight) bg-(--color-highlight)"
                      : "border-(--color-highlight)/14 bg-(--color-background)/55"
                  }`}
                >
                  <SkeletonBar
                    className={`${width} h-3.5 ${
                      index === 1 ? "bg-(--color-background)/70" : "bg-(--color-highlight)/12"
                    } lg:w-full`}
                  />
                </div>
              ))}
            </div>
          </aside>

          <div className="order-2">
            <div className="mb-4 border-b border-(--color-highlight)/14 pb-2 lg:mb-6">
              <SkeletonBar className="h-7 w-40 motion-safe:animate-pulse sm:h-8 sm:w-48" />
            </div>

            <div className="grid grid-cols-1 gap-4 motion-safe:animate-pulse sm:gap-5 xl:grid-cols-2">
              {menuCards.map((card, index) => (
                <MenuCardSkeleton key={index} card={card} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
