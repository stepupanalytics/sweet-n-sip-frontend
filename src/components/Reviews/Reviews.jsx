import { useEffect, useRef, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUpRight,
  LuCheck,
  LuMapPin,
  LuQuote,
  LuSparkles,
  LuStar,
  LuUtensils,
} from "react-icons/lu";

import { useTranslation } from "react-i18next";
import { Mima_Locations, Restaurant_Name } from "../../utils/constants";

const MAX_STARS = 5;
const REVIEW_WORD_LIMIT = 70;

const reviewVisuals = [
  {
    image: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    dish: "Signature Hummus & Warm Pita",
  },
  {
    image: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    dish: "Golden Herb Falafel Feast",
  },
  {
    image: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
    dish: "Mediterranean Mezze Bowl",
  },
  {
    image: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    dish: "Evening Dining & Cocktails",
  },
  {
    image: "/mima-images/642d2925480f67381d40c6fe_Mima-173_crop_websafe-p-1080.jpg",
    dish: "Grilled Delicacies & Sumac",
  },
  {
    image: "/mima-images/642d2648a355e81c6d988176_Mima-256_websafe-p-800.jpg",
    dish: "Artisanal Spreads & Dips",
  },
  {
    image: "/mima-images/d03e52b3c8af19d8fa8222e23efd9cfa.jpeg",
    dish: "Weekend Shared Brunch",
  },
];

const getRatingValue = rating => {
  const parsedRating = Number.parseInt(rating, 10);
  if (Number.isNaN(parsedRating)) return 5;
  return Math.min(MAX_STARS, Math.max(0, parsedRating));
};

const truncateReviewMessage = message => {
  const words = message.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length <= REVIEW_WORD_LIMIT) return message.trim();
  return `${words.slice(0, REVIEW_WORD_LIMIT).join(" ")}...`;
};

function ReviewStars({ rating }) {
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <LuStar
          key={index}
          size={13}
          className={index < rating ? "fill-[#cd792d] text-[#cd792d]" : "text-[#1b382b]/20"}
        />
      ))}
    </div>
  );
}

function ReviewCard({ review, index }) {
  const numericRating = getRatingValue(review.rating);
  const previewMessage = truncateReviewMessage(review.message);
  const visual = reviewVisuals[index % reviewVisuals.length];
  const dishName = review.dish || visual.dish;

  return (
    <article
      data-review-slide="true"
      className="group flex h-[350px] sm:h-[330px] w-[290px] sm:w-[350px] lg:w-[370px] shrink-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#1b382b]/10 bg-white/85 p-5 sm:p-6 backdrop-blur-xs shadow-xs transition-all duration-400 hover:bg-white hover:shadow-xl hover:-translate-y-1"
    >
      <div>
        {/* User Info & Dish Thumbnail Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#1b382b]/8 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-white shadow-xs shrink-0">
              <img
                src={visual.image}
                alt={dishName}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <p className="font-editorial text-lg font-normal text-[#1b382b] leading-tight">
                  {review.name}
                </p>
                <LuCheck size={13} className="text-emerald-600 shrink-0" title="Verified Diner" />
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <ReviewStars rating={numericRating} />
                <span className="text-[10px] font-semibold text-[#19201c]/50">
                  {numericRating}.0
                </span>
              </div>
            </div>
          </div>

          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1b382b]/5 text-[#c96d53] group-hover:bg-[#1b382b] group-hover:text-white transition-colors">
            <LuQuote size={14} />
          </span>
        </div>

        {/* Dish Ordered & Location Tag */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] font-medium text-[#c96d53]">
          <div className="flex items-center gap-1 truncate">
            <LuUtensils size={10} className="shrink-0" />
            <span className="truncate">{dishName}</span>
          </div>
          {review.location && (
            <span className="shrink-0 flex items-center gap-0.5 text-[#1b382b]/50">
              <LuMapPin size={9} />
              {review.location}
            </span>
          )}
        </div>

        {/* Review Quote Text */}
        <blockquote className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#19201c]/80 font-light line-clamp-4">
          "{previewMessage}"
        </blockquote>
      </div>

      {/* Card Footer Badge */}
      <div className="pt-3 border-t border-[#1b382b]/6 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-[#1b382b]/40">
        <span className="text-emerald-700 font-semibold flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Verified Diner
        </span>
        <a
          href={Mima_Locations[0]?.mapsUrl || "https://maps.google.com/?q=Mima+Amsterdam"}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#c96d53] hover:underline flex items-center gap-0.5"
        >
          <span>Google Review</span>
          <LuArrowUpRight size={10} />
        </a>
      </div>
    </article>
  );
}

export default function Reviews() {
  const { t } = useTranslation();
  const carouselRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const translatedReviews = t("reviews.data", { returnObjects: true });

  const reviews = Array.isArray(translatedReviews)
    ? translatedReviews.filter(review => review?.name && review?.message)
    : [];

  const updateScrollState = () => {
    const element = carouselRef.current;
    if (!element) return;
    const maxScrollLeft = element.scrollWidth - element.clientWidth;
    setCanScrollLeft(element.scrollLeft > 4);
    setCanScrollRight(element.scrollLeft < maxScrollLeft - 4);
  };

  useEffect(() => {
    updateScrollState();
    const element = carouselRef.current;
    if (!element) return undefined;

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
    if (!element) return;
    const scrollAmount = 360;
    element.scrollBy({
      left: direction * scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="reviews"
      className="relative overflow-hidden bg-[#f7f3ec] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 border-t border-[#1b382b]/8"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-12 border-b border-[#1b382b]/10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1b382b]/15 bg-[#1b382b]/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1b382b]">
              <LuSparkles size={12} className="text-[#c96d53]" />
              {t("reviews.eyebrow")} • {Restaurant_Name}
            </span>

            <h2 className="mt-3.5 font-editorial text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#1b382b] leading-[1.08]">
              {t("reviews.heading")}
            </h2>

            <p className="mt-2.5 text-sm sm:text-base text-[#19201c]/75 font-light">
              {t("reviews.description")}
            </p>
          </div>

          {/* Google 4.9★ Trust Badge & Carousel Arrows */}
          <div className="flex items-center gap-3 self-start md:self-end">
            <a
              href={Mima_Locations[0]?.mapsUrl || "https://maps.google.com/?q=Mima+Amsterdam"}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-[#1b382b]/10 bg-white/80 px-4 py-2.5 backdrop-blur-xs flex items-center gap-3 shadow-2xs hover:bg-white hover:border-[#1b382b]/20 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1 text-[#cd792d]">
                <LuStar size={16} className="fill-[#cd792d]" />
                <span className="text-base font-bold text-[#1b382b]">4.9</span>
              </div>
              <div className="text-[10px] text-[#19201c]/60 leading-tight">
                <span className="font-semibold text-[#1b382b] block group-hover:text-[#c96d53] transition-colors">
                  1,200+ Reviews
                </span>
                <span className="flex items-center gap-0.5">
                  Google Maps <LuArrowUpRight size={9} />
                </span>
              </div>
            </a>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                disabled={!canScrollLeft}
                aria-label="Previous review"
                className="cursor-pointer h-10 w-10 rounded-full border border-[#1b382b]/15 bg-white flex items-center justify-center text-[#1b382b] transition hover:bg-[#1b382b] hover:text-[#f7f3ec] disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs"
              >
                <LuArrowLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                disabled={!canScrollRight}
                aria-label="Next review"
                className="cursor-pointer h-10 w-10 rounded-full border border-[#1b382b]/15 bg-white flex items-center justify-center text-[#1b382b] transition hover:bg-[#1b382b] hover:text-[#f7f3ec] disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs"
              >
                <LuArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Horizontal Scroll Carousel */}
        <div
          ref={carouselRef}
          className="mt-8 flex gap-4 sm:gap-6 overflow-x-auto pb-4 scroll-smooth no-scrollbar"
        >
          {reviews.map((review, index) => (
            <ReviewCard key={`${review.name}-${index}`} review={review} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
