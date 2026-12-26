export const rupees = (amount: number) => `₹${Number(amount).toLocaleString('en-IN')}`;

/** Digits for a tel: or wa.me link. Ten-digit numbers are taken as Indian. */
export function phoneDigits(phone: string) {
  const digits = phone.replace(/\D/g, '').replace(/^0(?=\d{10}$)/, '');
  return digits.length === 10 ? `91${digits}` : digits;
}
