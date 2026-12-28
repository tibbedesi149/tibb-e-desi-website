import { LogoMark } from '@/components/Logo';
import Link from 'next/link';
import { categories } from '@/lib/categories';
import { phoneDigits } from '@/lib/format';
import { PAY_ONLINE } from '@/lib/pay';
import { policies } from '@/lib/policies';
import { getProducts, type StoreSettings } from '@/lib/store';

export async function Footer({ settings }: { settings: StoreSettings }) {
  const products = await getProducts();
  const inUse = categories.filter((c) => products.some((p) => p.category === c.id));
  return (
    <footer className="bg-velvet text-paper">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-6 py-8 md:gap-y-10 md:py-14 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div className="col-span-2 lg:col-span-1">
          <LogoMark className="mb-4 hidden h-20 w-auto text-haldi md:block" />
          <p className="font-display text-xl md:text-2xl">Tibb-e-Desi</p>
          <p className="urdu text-base text-haldi md:text-xl" lang="ur">
            طبِ دیسی دواخانہ
          </p>
          <p className="max-w-xs text-sm text-paper/80 md:mt-2 md:text-[15px]">
            Ayurvedic and Unani remedies for the home, {PAY_ONLINE ? 'paid online or in cash on delivery' : 'with cash on delivery'}.
          </p>
        </div>
        <nav aria-label="Remedies">
          <h2 className="mb-2 font-bold md:mb-3">Remedies</h2>
          <ul className="space-y-2 text-sm md:space-y-2.5 md:text-[15px] text-paper/80">
            <li><Link href="/shop" className="hover:text-haldi">All remedies</Link></li>
            {inUse.map((c) => (
              <li key={c.id}>
                <Link href={`/shop?category=${encodeURIComponent(c.id)}`} className="hover:text-haldi">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Dawakhana">
          <h2 className="mb-2 font-bold md:mb-3">Dawakhana</h2>
          <ul className="space-y-2 text-sm md:space-y-2.5 md:text-[15px] text-paper/80">
            <li><Link href="/about" className="hover:text-haldi">About us</Link></li>
            <li><Link href="/journal" className="hover:text-haldi">Journal</Link></li>
            <li><Link href="/track" className="hover:text-haldi">Track your order</Link></li>
            <li><Link href="/contact" className="hover:text-haldi">Contact</Link></li>
          </ul>
        </nav>
        <div className="col-span-2 lg:col-span-1">
          <h2 className="mb-2 font-bold md:mb-3">Talk to us</h2>
          <address className="space-y-1.5 not-italic text-paper/80">
            {settings.phone && (
              <a href={`tel:+${phoneDigits(settings.phone)}`} className="block text-lg text-haldi">
                {settings.phone}
              </a>
            )}
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="block break-all hover:text-haldi">
                {settings.email}
              </a>
            )}
            {settings.address && <p>{settings.address}</p>}
            {settings.hours && <p>{settings.hours}</p>}
          </address>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <div className="wrap space-y-2 py-4 text-xs md:py-6 md:text-sm text-paper/70">
          <nav aria-label="Policies">
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-paper">
              {policies.map((p) => (
                <li key={p.href}><Link href={p.href} className="inline-block py-1.5 hover:text-haldi">{p.label}</Link></li>
              ))}
            </ul>
          </nav>
          <p className="max-w-3xl">
            These are traditional remedies and do not replace medical treatment. Ask your doctor first if
            you are pregnant, breastfeeding, have a health condition or take other medicine.
          </p>
          <p>© {new Date().getFullYear()} Tibb-e-Desi</p>
        </div>
      </div>
    </footer>
  );
}
