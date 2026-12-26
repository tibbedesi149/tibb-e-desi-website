import Image from 'next/image';

interface Props {
  src: string;
  name: string;
  urduName?: string;
  sizes: string;
  preload?: boolean;
  className?: string;
}

/** Fills its parent. Without a photo it draws a paper label with the name. */
export function ProductImage({ src, name, urduName, sizes, preload, className = '' }: Props) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`absolute inset-0 flex items-center justify-center bg-velvet-light @container ${className}`}
      >
        <div className="flex w-[72%] flex-col items-center border-[0.6cqw] border-double border-haldi-dark bg-[#f4ecd2] px-[4cqw] py-[5cqw] text-center text-velvet outline-[2.5cqw] outline-[#f4ecd2]">
          {urduName && <span className="urdu text-[9cqw]">{urduName}</span>}
          <span className="font-display text-[10cqw] leading-tight">{name}</span>
        </div>
      </div>
    );
  }
  // Only these two sources are set up for resizing in next.config.ts.
  const resizable = src.startsWith('/') || src.includes('/storage/v1/object/public/store-images/');
  return (
    <Image
      src={src}
      alt={name}
      fill
      sizes={sizes}
      preload={preload}
      unoptimized={!resizable}
      className={`object-cover ${className}`}
    />
  );
}
