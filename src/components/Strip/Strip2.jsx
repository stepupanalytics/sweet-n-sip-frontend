export default function Strip2() {
  return (
    <section className="relative isolate h-50 overflow-hidden bg-(--color-component-background)">
      <div className="absolute inset-0 bg-[url('/bg-strip.png')] bg-cover bg-bottom opacity-90" />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-16 top-5 h-36 w-36 rounded-full bg-(--color-text-highlight)/16 blur-3xl" />
        <div className="absolute -right-18 bottom-4 h-40 w-40 rounded-full bg-(--color-highlight)/18 blur-3xl" />
        <div className="absolute inset-0 bg-linear-to-b from-(--color-component-background) via-transparent to-(--color-component-background)" />
        <div className="absolute inset-0 bg-linear-to-r from-(--color-component-background)/72 via-transparent to-(--color-component-background)/40" />
      </div>
    </section>
  );
}
