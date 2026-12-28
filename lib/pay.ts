// Set in next.config.ts from the Razorpay keys, so the whole site changes its
// wording at the same time. "test" keys never show online payment to customers.
export const PAY_MODE = process.env.NEXT_PUBLIC_PAY_MODE as '' | 'test' | 'live' | undefined;

/** Customers can pay online. */
export const PAY_ONLINE = PAY_MODE === 'live';
