import { useState } from "react";
import { Image } from "antd";
import { useTranslation } from "react-i18next";
import MENU_TABS from "../../utils/menuData";
import { Restaurant_Name } from "../../utils/constants";

export default function Menu() {
  const categories = MENU_TABS.map(tab => tab.id);
  const [activeCategory, setActiveCategory] = useState(
    MENU_TABS.find(tab => tab.id === "main_dishes")?.id ?? MENU_TABS[0]?.id ?? ""
  );
  const { t } = useTranslation();

  const selectedCategoryTab = MENU_TABS.find(item => item.id === activeCategory) ??
    MENU_TABS[0] ?? { items: [] };

  return (
    <section
      className="relative min-h-screen overflow-hidden bg-(--color-component-background) px-4 py-10 sm:px-6 sm:py-12 md:px-8 lg:px-10 lg:py-16"
      id="menu"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-14 h-64 w-64 rounded-full bg-(--color-text-highlight)/22 blur-3xl" />
        <div className="absolute -right-20 bottom-16 h-72 w-72 rounded-full bg-(--color-highlight)/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-11 lg:mb-12">
          <h1 className="text-sm font-semibold uppercase tracking-[0.24em] text-(--color-text-highlight) sm:text-base">
            {t("menu.eyebrow", { defaultValue: "Menu" })} {Restaurant_Name}
          </h1>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("menu.title", { defaultValue: "Menu" })}
          </h2>
        </header>

        <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
          <aside className="order-1">
            <div className="flex flex-wrap gap-2.5 sm:gap-3 lg:sticky lg:top-28 lg:flex-col lg:gap-2 justify-center">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`w-fit cursor-pointer rounded-xl border border-transparent px-4 py-2.5 text-left text-sm font-semibold transition-all duration-200 sm:px-5 lg:w-full lg:rounded-2xl lg:px-4 lg:py-3 ${
                    activeCategory === cat
                      ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) shadow-[0_12px_20px_rgba(87,16,32,0.2)]"
                      : "border-(--color-highlight)/14 bg-(--color-background)/55 text-(--color-text-main)/86 hover:border-(--color-highlight)/30 hover:bg-(--color-background) hover:text-(--color-highlight)"
                  }`}
                >
                  {t(`menu.tabs.${cat}`, {
                    defaultValue: cat.replaceAll("_", " "),
                  })}
                </button>
              ))}
            </div>
          </aside>

          <div className="order-2">
            <h3 className="mb-4 border-b border-(--color-highlight)/14 pb-2 text-2xl font-semibold text-(--color-text-main) lg:mb-6">
              {t(`menu.tabs.${activeCategory}`, {
                defaultValue: activeCategory.replaceAll("_", " "),
              })}
            </h3>

            <Image.PreviewGroup>
              <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-2">
                {selectedCategoryTab.items.map((item, index) => (
                  <article
                    key={`${activeCategory}-${item.id}`}
                    className="group relative h-44 overflow-hidden rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/72 shadow-[0_14px_28px_rgba(87,16,32,0.13)] backdrop-blur-sm transition-colors duration-200 hover:border-(--color-highlight)/25 sm:h-48 lg:h-50"
                  >
                    <div className="flex h-full flex-row-reverse items-stretch justify-between">
                      <div className="relative h-full w-32 shrink-0 border-l border-(--color-highlight)/14 sm:w-36 lg:w-44">
                        <Image
                          src={item.image}
                          alt={t(`menu.${activeCategory}.${item.name}`, {
                            defaultValue: item.name,
                          })}
                          preview
                          fallback={`/Images/food${(index % 21) + 1}.jpg`}
                          rootClassName="!block h-full w-full"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                          className="h-full w-full brightness-[0.97] transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="flex flex-1 flex-col gap-1 p-2.5 sm:p-3 lg:p-4">
                        <h4 className="m-0 text-[1.12rem] leading-tight font-semibold text-(--color-text-main) lg:text-[1.2rem]">
                          {t(`menu.${activeCategory}.${item.name}`, { defaultValue: item.name })}
                        </h4>

                        <p className="m-0 text-[1.95rem] leading-none font-bold text-(--color-highlight) lg:text-2xl">
                          &euro; {Number(item.price).toFixed(2)}
                        </p>

                        <p className="mt-0.5 max-w-[32ch] text-[0.95rem] leading-relaxed text-(--color-text-main)/80 lg:text-[0.98rem]">
                          {t(`menu.${activeCategory}.${item.description}`, {
                            defaultValue: item.description,
                          })}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </Image.PreviewGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
