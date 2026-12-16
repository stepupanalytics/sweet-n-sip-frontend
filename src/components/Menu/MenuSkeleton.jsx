import SkeletonBar from "../SkeletonBar/SkeletonBar";

// About as wide as the real section names, so the chips wrap onto as many lines
const CHIP_WIDTHS = [
  "w-44",
  "w-32",
  "w-32",
  "w-32",
  "w-40",
  "w-48",
  "w-44",
  "w-40",
  "w-48",
  "w-28",
  "w-28",
  "w-28",
  "w-32",
];
// A description takes about five lines on a phone, two on a tablet and one on desktop
const DESCRIPTION_LINES = [
  "w-full lg:w-3/5",
  "w-4/5 lg:hidden",
  "w-full md:hidden",
  "w-11/12 md:hidden",
  "w-3/5 md:hidden",
];
const BOARDS = 2;
const ROWS = 6;

/** Stands in for the section chips under the page title. */
export function MenuChipsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="sticky top-24 z-30 bg-milk shadow-[0_1px_0_rgba(38,16,27,0.08)]"
    >
      <div className="wrap flex gap-2 overflow-hidden py-3 md:flex-wrap">
        {CHIP_WIDTHS.map((width, index) => (
          <div
            key={index}
            className={`flex h-[38.5px] shrink-0 items-center rounded-full border-2 border-cabin/20 bg-card px-4 ${width}`}
          >
            <SkeletonBar className="h-3 w-full motion-safe:animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** One MenuItemCard row: photo, name and price, short label, description, add button. */
function RowSkeleton() {
  return (
    <div className="flex items-start gap-3 border-t border-dashed border-cabin/20 py-3 first:border-t-0">
      <div className="h-16 w-16 shrink-0 rounded-xl bg-rose" />
      <div className="min-w-0 flex-1">
        <div className="flex h-6 items-center gap-2">
          <SkeletonBar className="h-4 w-28 md:w-40" />
          <span className="min-w-3 flex-1 border-b-2 border-dotted border-cabin/30" />
          <SkeletonBar className="h-4 w-12 shrink-0" />
        </div>
        {/* Most names wrap onto a second line on a phone */}
        <div className="flex h-5.5 items-center md:hidden">
          <SkeletonBar className="h-4 w-16" />
        </div>
        <div className="flex h-5 items-center">
          <SkeletonBar className="h-3 w-16" />
        </div>
        {DESCRIPTION_LINES.map(width => (
          <div key={width} className={`flex h-[19.25px] items-center ${width}`}>
            <SkeletonBar className="h-3 w-full" />
          </div>
        ))}
      </div>
      <div className="mt-0.5 h-10 w-10 shrink-0 rounded-full bg-pill/35" />
    </div>
  );
}

/** Stands in for the menu boards on the raspberry band while the menu loads. */
export default function MenuSkeleton() {
  return (
    <div aria-hidden="true">
      {Array.from({ length: BOARDS }, (_, board) => (
        <div
          key={board}
          className="mb-6 rounded-[20px] bg-card px-4 pb-2 pt-3 shadow-[0_5px_0_var(--color-sns-cabin-dark)] sm:px-6"
        >
          <div className="mb-3 flex h-[46.6px] items-center justify-center rounded-full border-[3px] border-card bg-cabin">
            <SkeletonBar tone="light" className="h-4 w-48 motion-safe:animate-pulse" />
          </div>
          <div className="motion-safe:animate-pulse">
            <div className="mb-1 flex h-[38.5px] flex-col items-center justify-evenly sm:h-[19.25px]">
              <SkeletonBar className="h-3 w-64 max-w-full" />
              <SkeletonBar className="h-3 w-16 sm:hidden" />
            </div>
            <div>
              {Array.from({ length: ROWS }, (_, row) => (
                <RowSkeleton key={row} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
