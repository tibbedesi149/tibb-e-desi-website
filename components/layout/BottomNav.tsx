'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Home, Leaf, MessageCircle, Truck } from 'lucide-react';

const items = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Shop', path: '/shop', icon: Leaf },
  { label: 'Journal', path: '/journal', icon: BookOpen },
  { label: 'Track', path: '/track', icon: Truck },
  { label: 'Ask us', path: '/contact', icon: MessageCircle },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-paper/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {items.map(({ label, path, icon: Icon }) => {
        const active = path === '/' ? pathname === '/' : pathname.startsWith(path);
        return (
          <Link
            key={path}
            href={path}
            aria-current={active ? 'page' : undefined}
            className="flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] text-ash aria-[current=page]:font-bold [&[aria-current=page]>svg]:-translate-y-0.5 [&>svg]:transition-transform aria-[current=page]:text-neem"
          >
            <Icon className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
