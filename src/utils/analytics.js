import { Currency_Code } from "./constants";

function toGaItem(item) {
  return {
    item_id: item.variant_id || item.product_id,
    item_name: item.title,
    price: Number(item.unit_price) || 0,
    quantity: Number(item.quantity) || 1,
  };
}

/** Sends a GA4 event through the gtag in index.html. Tracking must never break an order. */
function track(eventName, params) {
  try {
    window.gtag?.("event", eventName, {
      ...params,
      currency: Currency_Code,
      // No query string: on the payment page it can hold Stripe's client secret
      page_location: window.location.origin + window.location.pathname,
    });
  } catch {
    // ignore
  }
}

/** @param {{ variant_id: string, title: string, unit_price: number, quantity: number }} item */
export function trackAddToCart(item) {
  const gaItem = toGaItem(item);
  track("add_to_cart", { value: gaItem.price * gaItem.quantity, items: [gaItem] });
}

/**
 * The cart id is the transaction id: it is known even when the order response never arrives,
 * and GA4 ignores a repeat of the same id.
 * @param {{ cartId: string, value: number, items: Array<object> }} purchase
 */
export function trackPurchase({ cartId, value, items }) {
  track("purchase", {
    transaction_id: cartId,
    value: Number(value) || 0,
    items: (items || []).map(toGaItem),
  });
}
