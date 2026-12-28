// What the checkout sends, cleaned before it reaches the database. The database
// functions set the prices and check the stock, so no amount from the browser is used.

export type Result<T> =
  | { ok: true; data: T }
  // `uncertain` means the request may have gone through without us hearing back.
  | { ok: false; error: string; uncertain?: boolean };

export interface BagItem {
  id: string;
  /** The choice, empty for a product without choices */
  variant: string;
  quantity: number;
}

export interface CheckoutDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  notes: string;
}

export const text = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);

export const cleanBag = (items: unknown) =>
  (Array.isArray(items) ? items : []).slice(0, 50).map((i) => ({
    id: text(i?.id, 100),
    variant: text(i?.variant, 100),
    quantity: Math.trunc(Number(i?.quantity)) || 0,
  }));

export const cleanOrder = (requestId: string, details: CheckoutDetails, items: BagItem[], coupon: string) => ({
  p_request_id: text(requestId, 36),
  p_customer: {
    name: text(details?.name, 120),
    phone: text(details?.phone, 20),
    email: text(details?.email, 200),
    address: text(details?.address, 500),
    city: text(details?.city, 100),
    state: text(details?.state, 100),
    postal_code: text(details?.postal_code, 6),
    notes: text(details?.notes, 500),
  },
  p_items: cleanBag(items),
  p_coupon: text(coupon, 20),
});

export function dbError(name: string, error: { code?: string; message: string }, failure: string) {
  // P0001 marks messages our own database functions wrote for the customer.
  if (error.code === 'P0001') return { ok: false as const, error: error.message };
  console.error(`${name} failed:`, error);
  return { ok: false as const, error: failure, uncertain: true };
}
