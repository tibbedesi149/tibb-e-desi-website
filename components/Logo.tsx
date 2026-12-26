/** The Tibb e Desi mark: herbs in a khal-dasta, under a Mughal arch. `ink` is the color of the drawing inside it. */
export function LogoMark({ className = '', ink = 'var(--color-velvet)' }: { className?: string; ink?: string }) {
  return (
    <svg viewBox="0 0 64 80" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M0 80V28.8C0 23.2 1.92 20 5.12 19.2C5.12 13.6 8.32 10.4 12.8 10.4C14.08 5.6 18.56 4 23.04 4C26.88 3.6 30.08 2 32 0C33.92 2 37.12 3.6 40.96 4C45.44 4 49.92 5.6 51.2 10.4C55.68 10.4 58.88 13.6 58.88 19.2C62.08 20 64 23.2 64 28.8V80Z" />
      <path fill={ink} d="M27 43.5C18 37 16.5 25 22 14.5 31 22 33.5 33 27 43.5ZM22.5 43.5C14.5 43 10 38 9.5 30.5 16.5 31.5 21.5 36 22.5 43.5ZM34 43.5 42.6 25.5A5.2 5.2 0 1 1 49.5 28.8L42 43.5ZM12 47H52V51.5H49.5C49.5 60 44.5 65.5 37.5 67V70H43.5V74H20.5V70H26.5V67C19.5 65.5 14.5 60 14.5 51.5H12Z" />
    </svg>
  );
}
