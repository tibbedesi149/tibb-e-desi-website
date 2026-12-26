import type { Metadata } from 'next';
import { MessageCircle } from 'lucide-react';
import { ContactForm } from '@/components/ContactForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { phoneDigits } from '@/lib/format';
import { getSettings } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Ask privately which remedy suits you, or get help with an order.',
};

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Ask us privately" urdu="مشورہ">
        Tell us what is troubling you, or ask about an order.
      </PageHeader>
      <div className="wrap grid gap-8 py-4 md:grid-cols-[1.5fr_1fr] md:gap-20 md:py-14">
        <div>
          {s.whatsapp && (
            <a
              href={`https://wa.me/${phoneDigits(s.whatsapp)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-green mb-5 w-full"
            >
              <MessageCircle className="size-5" /> Chat on WhatsApp
            </a>
          )}
          <ContactForm />
        </div>
        <div>
          <dl className="space-y-3 border-t border-line pt-5 md:space-y-6 md:text-lg md:border-l md:border-t-0 md:pl-10 md:pt-0">
            {s.phone && (
              <div>
                <dt className="text-sm text-ash">Call</dt>
                <dd><a href={`tel:+${phoneDigits(s.phone)}`} className="link">{s.phone}</a></dd>
              </div>
            )}
            {s.whatsapp && (
              <div>
                <dt className="text-sm text-ash">WhatsApp</dt>
                <dd>
                  <a href={`https://wa.me/${phoneDigits(s.whatsapp)}`} target="_blank" rel="noreferrer" className="link">
                    {s.whatsapp}
                  </a>
                </dd>
              </div>
            )}
            {s.email && (
              <div>
                <dt className="text-sm text-ash">Email</dt>
                <dd><a href={`mailto:${s.email}`} className="link break-all">{s.email}</a></dd>
              </div>
            )}
            {s.hours && (<div><dt className="text-sm text-ash">Hours</dt><dd>{s.hours}</dd></div>)}
            {s.address && (<div><dt className="text-sm text-ash">Address</dt><dd>{s.address}</dd></div>)}
          </dl>
          <p className="mt-5 rounded-xl bg-leaf p-4 text-sm md:mt-8 md:p-5 md:text-base">
            In an emergency, do not wait for our reply. Call 112 or go to the nearest hospital.
          </p>
        </div>
      </div>
    </>
  );
}
