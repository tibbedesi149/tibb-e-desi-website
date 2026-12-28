'use client';

import Form from 'next/form';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Search } from 'lucide-react';
import { CartSheet } from '@/components/cart/CartSheet';
import { LogoMark } from '@/components/Logo';
import { phoneDigits } from '@/lib/format';
import { PAY_ONLINE } from '@/lib/pay';

const links = [
  { label: 'Shop', href: '/shop' },
  { label: 'Journal', href: '/journal' },
  { label: 'About', href: '/about' },
  { label: 'Track order', href: '/track' },
  { label: 'Contact', href: '/contact' },
];

// On phones the pages are in the bar at the bottom of the screen (BottomNav).
export function Navbar({ phone, delivery }: { phone: string | null; delivery: string | null }) {
  const pathname = usePathname();

  return (
    <>
      <p className="bg-haldi px-4 py-1 text-center text-xs font-semibold leading-snug text-velvet md:text-sm">
        {PAY_ONLINE ? 'Pay online or cash on delivery' : 'Cash on delivery'}{delivery && <span className="font-medium">. {delivery}</span>}
      </p>
      <header className="sticky top-0 z-40 bg-velvet text-paper">
        <div className="wrap flex h-13 items-center justify-between gap-3 md:h-17 md:gap-5">
          <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap md:gap-2.5">
            <LogoMark className="h-8 w-auto text-haldi md:h-10" />
            <span className="font-display text-lg leading-none md:text-2xl">Tibb-e-Desi</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-5 text-[15px] md:flex xl:gap-7">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname.startsWith(link.href) ? 'page' : undefined}
                className="whitespace-nowrap border-b-2 border-transparent py-1 transition-colors hover:border-haldi/60 aria-[current=page]:border-haldi"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 md:gap-1">
            {/* The shop page has its own search. */}
            {pathname !== '/shop' && (
              <>
                <Form action="/shop" role="search" className="relative hidden xl:block">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-paper/70" />
                  <input
                    name="q"
                    type="search"
                    required
                    aria-label="Search a remedy or herb"
                    placeholder="Search a remedy or herb"
                    className="h-11 w-66 rounded-full border border-paper/20 bg-paper/10 pl-10 pr-4 text-[15px] placeholder:text-paper/70 focus:border-haldi focus:outline-none"
                  />
                </Form>
                <Link
                  href="/shop#search"
                  aria-label="Search remedies"
                  className="grid size-11 place-items-center rounded-full hover:text-haldi xl:hidden"
                >
                  <Search className="size-5" />
                </Link>
              </>
            )}
            {phone && (
              <a
                href={`tel:+${phoneDigits(phone)}`}
                aria-label={`Call ${phone}`}
                className="grid size-11 place-items-center rounded-full hover:text-haldi"
              >
                <Phone className="size-5" />
              </a>
            )}
            <CartSheet />
          </div>
        </div>
      </header>
    </>
  );
}
