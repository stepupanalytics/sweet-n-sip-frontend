import { useTranslation } from "react-i18next";
import { LuShoppingBag, LuUtensils, LuArrowLeft } from "react-icons/lu";

export default function CheckoutEmptyCart({ handleGoToMenu, handleReturnHome }) {
  const { t } = useTranslation();

  return (
    <main className="relative isolate min-h-[70vh] overflow-hidden bg-(--color-background) py-16 text-(--color-text-main) sm:py-20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(234,140,37,0.12),transparent_32%),radial-gradient(circle_at_88%_78%,rgba(87,16,32,0.12),transparent_42%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-xl px-4 text-center sm:px-6">
        <div className="rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/85 p-8 shadow-[0_20px_40px_rgba(87,16,32,0.09)] backdrop-blur-xs sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuShoppingBag className="h-10 w-10" />
          </div>

          <h1 className="mt-6 text-2xl font-bold tracking-tight text-(--color-text-main) sm:text-3xl">
            {t("checkout.emptyCartTitle", { defaultValue: "Your cart is empty" })}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/70 sm:text-base">
            {t("checkout.emptyCartDesc", {
              defaultValue:
                "You don't have any items in your cart yet. Explore our authentic Yemeni menu and add your favorite dishes to start checking out.",
            })}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              id="empty-cart-explore-menu-btn"
              type="button"
              onClick={handleGoToMenu}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm font-bold text-(--color-background) shadow-[0_8px_20px_rgba(87,16,32,0.25)] transition hover:-translate-y-0.5 sm:w-auto"
            >
              <LuUtensils className="h-4 w-4" />
              {t("checkout.exploreMenu", { defaultValue: "Explore Menu" })}
            </button>
            <button
              id="empty-cart-return-home-btn"
              type="button"
              onClick={handleReturnHome}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-component-background)/60 px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-highlight)/10 sm:w-auto"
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
