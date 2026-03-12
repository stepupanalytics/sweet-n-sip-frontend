import SkeletonBar from "../SkeletonBar/SkeletonBar";

const contactItems = [
  { label: "w-24", line: "w-full max-w-xs" },
  { label: "w-20", line: "w-40" },
  { label: "w-20", line: "w-36" },
];

function ContactItemSkeleton({ item, index }) {
  return (
    <div
      className={
        index === 0
          ? ""
          : "border-t border-(--color-highlight)/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
      }
    >
      <SkeletonBar className={`h-6 ${item.label}`} />
      <SkeletonBar className={`mt-3 h-4 ${item.line}`} />
    </div>
  );
}

export default function ContactSkeleton() {
  return (
    <section
      aria-hidden="true"
      id="contact"
      className="bg-(--color-background) px-4 py-16 sm:px-6 lg:px-10"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 sm:gap-10">
        <div className="rounded-4xl border border-(--color-highlight)/15 bg-white/60 px-5 py-9 sm:px-8 sm:py-11 lg:px-12">
          <div className="mx-auto max-w-3xl text-center motion-safe:animate-pulse">
            <div className="flex flex-col items-center">
              <SkeletonBar className="h-4 w-36 sm:h-5 sm:w-40" />
              <SkeletonBar className="mt-3 h-8 w-full max-w-lg sm:h-10 lg:h-12" />
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-(--color-highlight)/10 bg-(--color-background)/55 px-5 py-6 sm:px-7">
            <div className="grid gap-6 motion-safe:animate-pulse lg:grid-cols-3 lg:gap-0">
              {contactItems.map((item, index) => (
                <ContactItemSkeleton key={index} item={item} index={index} />
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-(--color-component-background) p-2.5 sm:p-3">
          <div className="h-80 w-full rounded-[1.4rem] bg-(--color-highlight)/10 motion-safe:animate-pulse sm:h-100 lg:h-120" />
        </div>
      </div>
    </section>
  );
}
