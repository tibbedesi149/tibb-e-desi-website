import { rupees } from '@/lib/format';

export const percentOff = (price: number, originalPrice: number) =>
  originalPrice > price ? Math.floor((1 - price / originalPrice) * 100) : 0;

/** On a card the old price sits under the new one, so the button fits beside them. */
export function Price({ price, originalPrice, large }: { price: number; originalPrice: number; large?: boolean }) {
  const old = originalPrice > price && (
    <s className={large ? 'text-ash md:text-lg' : 'text-[11px] text-ash md:text-sm'}>
      <span className="sr-only">Original price </span>
      {rupees(originalPrice)}
    </s>
  );
  if (!large) {
    return (
      <p className="flex flex-col leading-tight tabular-nums">
        <span className="text-[15px] font-bold md:text-lg">{rupees(price)}</span>
        {old}
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-2 tabular-nums">
      <span className="text-2xl font-extrabold tracking-tight md:text-3xl">{rupees(price)}</span>
      {old}
      {old && (
        <span className="rounded-md bg-kesar/10 px-2 py-0.5 text-xs font-bold text-kesar md:text-sm">
          Save {rupees(originalPrice - price)}
        </span>
      )}
    </p>
  );
}
