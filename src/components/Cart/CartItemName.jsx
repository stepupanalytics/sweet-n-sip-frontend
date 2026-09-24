import { useTranslation } from "react-i18next";
import { getCartItemBaseLabel } from "../../utils/cartLine";

/** Bowl base line shown under a cart/order item title. */
export default function CartItemBaseSubtitle({
  item,
  className = "m-0 mt-0.5 block text-xs font-medium text-(--color-text-main)/55",
}) {
  const { t } = useTranslation();
  const baseLabel = getCartItemBaseLabel(item);
  if (!baseLabel) return null;

  return (
    <span className={className}>
      {t("cart.bowl_base", { defaultValue: "Base: {{base}}", base: baseLabel })}
    </span>
  );
}
