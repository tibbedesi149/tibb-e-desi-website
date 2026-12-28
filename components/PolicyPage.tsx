import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';
import { phoneDigits } from '@/lib/format';
import { getSettings } from '@/lib/store';

export interface PolicySection { title: string; text: React.ReactNode[] }

/** A policy in short sections, ending with how to reach the shop. */
export async function PolicyPage({ title, updated, sections }: { title: string; updated: string; sections: PolicySection[] }) {
  const s = await getSettings();
  return (
    <>
      <PageHeader title={title}>Last changed on {updated}.</PageHeader>
      <div className="mx-auto max-w-[68ch] space-y-7 px-4 py-6 md:space-y-9 md:py-14 md:text-[17px]">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-lg md:text-2xl">{section.title}</h2>
            {section.text.map((paragraph, i) => <p key={i} className="mt-2">{paragraph}</p>)}
          </section>
        ))}
        <section className="panel p-4 md:p-7">
          <h2 className="font-display text-lg md:text-2xl">Contact and complaints</h2>
          <address className="mt-2 space-y-1.5 not-italic">
            <p>Tibb-e-Desi</p>
            {s.address && <p>{s.address}</p>}
            {s.phone && <p>Call: <a href={`tel:+${phoneDigits(s.phone)}`} className="link">{s.phone}</a></p>}
            {s.whatsapp && <p>WhatsApp: <a href={`https://wa.me/${phoneDigits(s.whatsapp)}`} target="_blank" rel="noreferrer" className="link">{s.whatsapp}</a></p>}
            {s.email && <p>Email: <a href={`mailto:${s.email}`} className="link break-all">{s.email}</a></p>}
            {s.hours && <p>{s.hours}</p>}
          </address>
          <p className="mt-3">
            You can also use the <Link href="/contact" className="link">contact page</Link>. We answer a complaint
            within 48 hours and settle it within one month.
          </p>
        </section>
      </div>
    </>
  );
}
