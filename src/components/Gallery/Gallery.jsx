import { useTranslation } from "react-i18next";
import { Restaurant_Name } from "../../utils/constants";

const bigImages = ["ambience1.jpg", "food16.jpg"];
const smallImages = [
  "food3.jpg",
  "food2.jpg",
  "food1.jpg",
  "food20.jpg",
  "food4.jpg",
  "food5.jpg",
  "food6.jpg",
  "ambience2.jpg",
  "food7.jpg",

  "food9.jpg",
  "food18.jpg",
  "food11.jpg",
  "food21.jpg",
  "food12.jpg",
  "ambience3.jpg",
  "food13.jpg",
  "food14.jpg",
  "food15.jpg",
];

const SMALL_IMAGES_PER_BLOCK = 9;

const formatMediaLabel = fileName =>
  fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/([A-Za-z])(\d)/g, "$1 $2")
    .replace(/\b\w/g, character => character.toUpperCase());

export default function Gallery() {
  const { t } = useTranslation();

  const galleryBlocks = bigImages.map((heroImage, blockIndex) => ({
    heroImage,
    frameImages: smallImages.slice(
      blockIndex * SMALL_IMAGES_PER_BLOCK,
      (blockIndex + 1) * SMALL_IMAGES_PER_BLOCK
    ),
  }));

  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-(--color-component-background) px-4 py-16 sm:px-6 lg:px-10"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8%] top-10 h-60 w-60 rounded-full bg-(--color-text-highlight)/18 blur-3xl" />
        <div className="absolute right-[-6%] bottom-16 h-72 w-72 rounded-full bg-(--color-highlight)/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl space-y-10 sm:space-y-12">
        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-sm font-semibold uppercase tracking-[0.24em] text-(--color-text-highlight) sm:text-base">
            {Restaurant_Name} {t("gallery.eyebrow")}
          </h1>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("gallery.heading")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-(--color-text-main)/75 sm:text-lg">
            {t("gallery.description")}
          </p>
        </header>

        <div className="space-y-5 lg:space-y-6">
          {galleryBlocks.map(({ heroImage, frameImages }, blockIndex) => {
            const reversed = blockIndex % 2 === 1;

            return (
              <article
                key={`${heroImage}-${blockIndex}`}
                className="rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/72 p-3 shadow-[0_22px_42px_rgba(87,16,32,0.13)] sm:p-4 lg:p-5"
              >
                <div className="grid gap-4 lg:grid-cols-12">
                  <figure
                    className={`group relative overflow-hidden rounded-[1.65rem] border border-(--color-highlight)/16 bg-white p-2 shadow-[0_14px_28px_rgba(87,16,32,0.12)] lg:col-span-5 ${
                      reversed ? "lg:order-2" : ""
                    }`}
                  >
                    <div className="relative aspect-9/16 overflow-hidden rounded-[1.25rem]">
                      <img
                        src={`/Images/${heroImage}`}
                        alt={t("gallery.imageAlt", { name: formatMediaLabel(heroImage) })}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </figure>

                  <div
                    className={`grid grid-cols-3 gap-3 lg:col-span-7 ${
                      reversed ? "lg:order-1" : ""
                    }`}
                  >
                    {frameImages.map((fileName, frameIndex) => (
                      <figure
                        key={`${fileName}-${blockIndex}-${frameIndex}`}
                        className="group relative min-h-24 overflow-hidden rounded-[1.35rem] border border-(--color-highlight)/14 bg-white p-1.5 shadow-[0_10px_20px_rgba(87,16,32,0.11)]"
                      >
                        <img
                          src={`/Images/${fileName}`}
                          alt={t("gallery.imageAlt", { name: formatMediaLabel(fileName) })}
                          loading="lazy"
                          className="absolute inset-1.5 h-[calc(100%-0.75rem)] w-[calc(100%-0.75rem)] rounded-2xl object-cover transition duration-500 group-hover:scale-[1.05]"
                        />
                      </figure>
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
