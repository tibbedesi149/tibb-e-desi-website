/** Kept short, so what people came for is on the first screen of a phone. */
export function PageHeader({ title, urdu, children }: { title: string; urdu?: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-line bg-leaf">
      <div className="wrap flex items-center justify-between gap-6 py-3.5 md:py-9">
        <div>
          <h1 className="font-display text-[clamp(1.35rem,3.6vw,2.6rem)] leading-tight">{title}</h1>
          {children && <p className="mt-0.5 max-w-xl text-[13px] leading-snug text-ash md:mt-2 md:text-lg">{children}</p>}
        </div>
        {urdu && <p className="urdu shrink-0 text-lg text-neem md:text-4xl" lang="ur">{urdu}</p>}
      </div>
    </div>
  );
}
