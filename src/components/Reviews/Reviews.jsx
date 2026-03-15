import { useEffect, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuQuote, LuStar } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { Restaurant_Name } from "../../utils/constants";

const MAX_STARS = 5;
const REVIEW_WORD_LIMIT = 100;

const getRatingValue = rating => {
  const parsedRating = Number.parseInt(rating, 10);

  if (Number.isNaN(parsedRating)) {
    return 0;
  }

  return Math.min(MAX_STARS, Math.max(0, parsedRating));
};

const truncateReviewMessage = message => {
  const words = message.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "";
  }

  if (words.length <= REVIEW_WORD_LIMIT) {
    return message.trim();
  }

  return `${words.slice(0, REVIEW_WORD_LIMIT).join(" ")}...`;
};

function ReviewStars({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <LuStar
          key={index}
          size={size}
          className={
            index < rating
              ? "fill-current text-(--color-text-highlight)"
              : "text-(--color-highlight)/18"
          }
        />
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  const numericRating = getRatingValue(review.rating);
  const previewMessage = truncateReviewMessage(review.message);

  return (
    <article className="flex h-108 w-62 shrink-0 flex-col overflow-hidden rounded-3xl border border-(--color-highlight)/12 bg-white/78 p-4.5 backdrop-blur-sm sm:h-100 sm:w-76 sm:p-6 lg:h-96 lg:w-82">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-(--color-text-main)">{review.name}</p>
          <div className="mt-3 flex items-center gap-3">
            <ReviewStars rating={numericRating} />
            <span className="text-sm font-medium text-(--color-text-main)/60">
              {numericRating}.0
            </span>
          </div>
        </div>
        <span className="inline-flex rounded-full border border-(--color-highlight)/12 bg-(--color-highlight)/6 p-2 text-(--color-text-highlight)">
          <LuQuote size={16} />
        </span>
      </div>

      <blockquote className="mt-5 min-h-0 flex-1 overflow-hidden text-sm leading-7 text-(--color-text-main)/82 sm:text-base">
        "{previewMessage}"
      </blockquote>
    </article>
  );
}

export default function Reviews() {
  const { t } = useTranslation();
  const carouselRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const translatedReviews = t("reviews.data", { returnObjects: true });

  const reviews = Array.isArray(translatedReviews)
    ? translatedReviews.filter(review => review?.name && review?.message)
    : [];

  const updateScrollState = () => {
    const element = carouselRef.current;

    if (!element) {
      return;
    }

    const maxScrollLeft = element.scrollWidth - element.clientWidth;
    setCanScrollLeft(element.scrollLeft > 4);
    setCanScrollRight(element.scrollLeft < maxScrollLeft - 4);
  };

  useEffect(() => {
    updateScrollState();

    const element = carouselRef.current;
    if (!element) {
      return undefined;
    }

    const handleResize = () => updateScrollState();

    element.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      element.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", handleResize);
    };
  }, [reviews.length]);

  const scrollCarousel = direction => {
    const element = carouselRef.current;
    if (!element) {
      return;
    }

    const firstSlide = element.querySelector("[data-review-slide='true']");
    const computedStyle = window.getComputedStyle(element);
    const gap = Number.parseFloat(computedStyle.columnGap || computedStyle.gap || "0");
    const scrollAmount = firstSlide
      ? firstSlide.getBoundingClientRect().width + gap
      : Math.max(element.clientWidth * 0.82, 280);

    element.scrollBy({
      left: direction * scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="reviews"
      className="relative isolate overflow-hidden bg-(--color-background) px-4 py-16 sm:px-6 lg:px-10 lg:py-20"
    >
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -left-20 top-8 h-48 w-48 rounded-full bg-(--color-text-highlight)/25 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-(--color-text-highlight) sm:text-base">
            {Restaurant_Name} {t("reviews.eyebrow")}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("reviews.heading")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-(--color-text-main)/78 sm:text-lg">
            {t("reviews.description")}
          </p>
        </header>

        <div className="mt-10 flex justify-center">
          <div className="relative overflow-hidden rounded-full border border-(--color-highlight)/18 bg-white/84 px-6 py-4 shadow-[0_18px_32px_rgba(87,16,32,0.12)] backdrop-blur-sm sm:px-8">
            <div className="absolute -left-4 top-0 h-20 w-20 rounded-full bg-(--color-text-highlight)/10 blur-3xl" />
            <div className="relative flex flex-wrap items-center justify-center gap-4 text-center sm:gap-5">
              <ReviewStars rating={MAX_STARS} size={20} />
              <span className="text-4xl font-bold tracking-tight text-(--color-text-main) sm:text-[2.7rem]">
                {t("reviews.summary.avgRating")}
              </span>
              <span className="hidden h-9 w-px bg-(--color-highlight)/16 sm:block" />
              <span className="text-base font-medium text-(--color-text-main)/68 sm:text-[1.65rem]">
                {t("reviews.summary.totalReviews")}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <div className="relative px-2 py-4 sm:px-4">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-linear-to-r from-(--color-background) via-(--color-background)/88 to-transparent sm:w-24" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-linear-to-l from-(--color-background) via-(--color-background)/88 to-transparent sm:w-24" />

            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              disabled={!canScrollLeft}
              aria-label={t("reviews.controls.previous", { defaultValue: "Previous reviews" })}
              className="absolute left-2 top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-(--color-highlight)/14 bg-white/92 text-(--color-highlight) transition duration-200 hover:scale-[1.04] hover:bg-white disabled:pointer-events-none disabled:opacity-45 sm:left-5 sm:h-11 sm:w-11"
            >
              <LuArrowLeft size={16} className="sm:h-4.5 sm:w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              disabled={!canScrollRight}
              aria-label={t("reviews.controls.next", { defaultValue: "Next reviews" })}
              className="absolute right-2 top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-(--color-highlight)/14 bg-white/92 text-(--color-highlight) transition duration-200 hover:scale-[1.04] hover:bg-white disabled:pointer-events-none disabled:opacity-45 sm:right-5 sm:h-11 sm:w-11"
            >
              <LuArrowRight size={16} className="sm:h-4.5 sm:w-4.5" />
            </button>

            <div
              ref={carouselRef}
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-10 [scrollbar-width:none] scroll-px-10 [&::-webkit-scrollbar]:hidden sm:gap-4 sm:px-20 sm:scroll-px-20"
            >
              {reviews.map((review, reviewIndex) => (
                <div
                  key={`${review.name}-${reviewIndex}`}
                  className="snap-start"
                  data-review-slide="true"
                >
                  <ReviewCard review={review} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
