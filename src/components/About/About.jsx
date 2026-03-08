import { LuCookingPot, LuLeaf, LuTimer } from "react-icons/lu";

const flavorPillars = [
  {
    title: "Slow-Cooked Depth",
    detail:
      "Traditional low-flame cooking creates tenderness and a richer, layered aroma in every serving.",
    icon: LuTimer,
  },
  {
    title: "Spice Balance",
    detail:
      "House-ground hawaij, black pepper, and warm cardamom are blended for character, not heat alone.",
    icon: LuLeaf,
  },
  {
    title: "Heritage Service",
    detail:
      "Plates are designed for sharing, reflecting how Yemeni meals bring conversation and family together.",
    icon: LuCookingPot,
  },
];

const signatureTouches = [
  "Fragrant Rice",
  "Fresh Flatbread",
  "Shared Platters",
  "Yemeni Hospitality",
];

export default function About() {
  return (
    <section
      id="about"
      className="relative isolate overflow-hidden bg-(--color-component-background) px-4 py-12 sm:px-6 lg:px-10 lg:py-14"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-8 h-56 w-56 rounded-full bg-(--color-text-highlight)/25 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-(--color-highlight)/24 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-(--color-text-highlight) sm:text-base">
            About Belqees
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            Yemeni Flavours, Served With Tradition
          </h2>
        </header>

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:gap-7">
          <article className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-(--color-component-background) p-2.5 shadow-[0_20px_40px_rgba(87,16,32,0.16)] sm:p-3">
            <div className="group relative h-80 w-full overflow-hidden rounded-[1.4rem] sm:h-100 lg:h-120">
              <video
                src="/videos/ambience1.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Belqees restaurant ambience"
                className="h-full w-full rounded-[1.4rem] border-0 object-cover transition duration-700 group-hover:scale-[1.03]"
              />
            </div>
          </article>

          <article className="rounded-4xl border border-(--color-highlight)/16 bg-(--color-background)/78 p-6 shadow-[0_24px_40px_rgba(87,16,32,0.13)] backdrop-blur-sm sm:p-8 lg:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-(--color-highlight)">
              Culinary Story
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-(--color-text-main) sm:text-3xl">
              Rooted In Yemen, Plated With Elegance
            </h3>

            <p className="mt-4 text-base leading-relaxed text-(--color-text-main)/84 sm:text-lg">
              Belqees is built around the memory of Yemeni home tables where food is generous,
              spices are layered, and every guest is treated like family.
            </p>

            <p className="mt-3 text-base leading-relaxed text-(--color-text-main)/80 sm:text-lg">
              Our chefs preserve that identity with slow methods, hand-prepared seasonings, and
              recipes that honor tradition while presenting them in a refined modern setting.
            </p>

            <div className="mt-6 space-y-4">
              {flavorPillars.map(item => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="grid grid-cols-[auto_1fr] gap-3 border-b border-(--color-highlight)/15 pb-4 last:border-b-0 last:pb-0"
                  >
                    <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-(--color-highlight)/20 bg-(--color-highlight)/7 text-(--color-highlight)">
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-(--color-highlight)">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-(--color-text-main)/80">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 border-l-2 border-(--color-text-highlight) pl-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-(--color-highlight)">
                Signature Elements
              </p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-2">
                {signatureTouches.map(item => (
                  <span
                    key={item}
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-(--color-text-main)/82 sm:text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
