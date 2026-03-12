import SkeletonBar from "../SkeletonBar/SkeletonBar";

const galleryBlocks = [0, 1];
const framePlaceholders = Array.from({ length: 9 }, (_, index) => index);

export default function GallerySkeleton() {
  return (
    <section
      aria-hidden="true"
      id="gallery"
      className="bg-(--color-component-background) px-4 py-16 sm:px-6 lg:px-10"
    >
      <div className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12">
        <header className="mx-auto max-w-3xl text-center">
          <div className="flex flex-col items-center motion-safe:animate-pulse">
            <SkeletonBar className="h-4 w-28 sm:h-5 sm:w-32" />
            <SkeletonBar className="mt-3 h-8 w-full max-w-xl sm:h-10 lg:h-12" />
            <div className="mt-4 w-full max-w-2xl space-y-3">
              <SkeletonBar className="mx-auto h-4 w-full" />
              <SkeletonBar className="mx-auto h-4 w-[86%]" />
            </div>
          </div>
        </header>

        <div className="space-y-5 lg:space-y-6">
          {galleryBlocks.map(blockIndex => {
            const reversed = blockIndex % 2 === 1;

            return (
              <article
                key={blockIndex}
                className="rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/72 p-3 sm:p-4 lg:p-5"
              >
                <div className="grid gap-4 motion-safe:animate-pulse lg:grid-cols-12">
                  <div
                    className={`overflow-hidden rounded-[1.65rem] border border-(--color-highlight)/16 bg-white p-2 lg:col-span-5 ${
                      reversed ? "lg:order-2" : ""
                    }`}
                  >
                    <div className="aspect-9/16 rounded-[1.25rem] bg-(--color-highlight)/10" />
                  </div>

                  <div
                    className={`grid grid-cols-3 gap-3 lg:col-span-7 ${
                      reversed ? "lg:order-1" : ""
                    }`}
                  >
                    {framePlaceholders.map(index => (
                      <div
                        key={index}
                        className="min-h-24 rounded-[1.35rem] border border-(--color-highlight)/14 bg-(--color-highlight)/10"
                      />
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
