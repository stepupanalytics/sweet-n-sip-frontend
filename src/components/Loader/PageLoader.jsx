import { LuLoaderCircle } from "react-icons/lu";

export default function PageLoader({ text = "Loading..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative isolate flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-(--color-background) px-4 py-16 text-(--color-text-main)"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(234,140,37,0.1),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(176,18,79,0.1),transparent_40%)]" />
      </div>

      <div className="relative flex flex-col items-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/60 shadow-[0_8px_20px_rgba(176,18,79,0.08)] backdrop-blur-xs">
          <LuLoaderCircle className="h-7 w-7 animate-spin text-(--color-highlight)" />
        </div>
        <p className="m-0 text-sm font-semibold tracking-wide text-(--color-text-main)/75">
          {text}
        </p>
      </div>
    </div>
  );
}
