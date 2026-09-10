import { useTranslation } from "react-i18next";
import { LuShoppingBag, LuUtensils, LuArrowLeft } from "react-icons/lu";

export default function CheckoutEmptyCart({ handleGoToMenu, handleReturnHome }) {
  const { t } = useTranslation();

  return (
    <main className="relative isolate flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-(--color-background) px-4 py-12 text-(--color-text-main) sm:py-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(234,140,37,0.1),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(87,16,32,0.1),transparent_40%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-xl px-3 sm:px-6 text-center">
        <div className="rounded-3xl sm:rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/85 p-6 shadow-[0_20px_40px_rgba(27,56,43,0.07)] backdrop-blur-xs sm:p-10 md:p-12">
          <div className="mx-auto flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuShoppingBag className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>

          <h1 className="mt-5 sm:mt-6 text-xl font-bold tracking-tight text-(--color-text-main) sm:text-2xl md:text-3xl">
            {t("checkout.emptyCartTitle", { defaultValue: "Your cart is empty" })}
          </h1>

          <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm md:text-base leading-relaxed text-(--color-text-main)/70">
            {t("checkout.emptyCartDesc", {
              defaultValue:
                "You don't have any items in your cart yet. Explore our authentic Mediterranean menu and add your favorite dishes to start checking out.",
            })}
          </p>

          <div className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-2.5 sm:gap-3 sm:flex-row">
            <button
              id="empty-cart-explore-menu-btn"
              type="button"
              onClick={handleGoToMenu}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3 sm:py-3.5 text-sm font-bold text-(--color-background) shadow-[0_8px_20px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(27,56,43,0.3)] sm:w-auto"
            >
              <LuUtensils className="h-4 w-4" />
              {t("checkout.exploreMenu", { defaultValue: "Explore Menu" })}
            </button>
            <button
              id="empty-cart-return-home-btn"
              type="button"
              onClick={handleReturnHome}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-component-background)/60 px-6 py-3 sm:py-3.5 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-highlight)/10 sm:w-auto"
            >
              <LuArrowLeft className="h-4 w-4" />
              {t("checkout.backToHome", { defaultValue: "Return to Home" })}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
