/** RetailLens logo and name. The tile takes the active retailer theme's primary color. */
export function Wordmark({ href = '/' }: { href?: string }) {
  return (
    <a className="wordmark" href={href} aria-label="RetailLens home">
      <span className="logo-tile">
        <svg className="mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="m16 3 13 13-13 13L3 16 16 3Z" stroke="currentColor" strokeWidth="2" />
          <path d="m16 10 6 6-6 6-6-6 6-6Z" fill="currentColor" />
        </svg>
      </span>
      <span className="wordmark-type">
        Retail<span>Lens</span>
      </span>
    </a>
  );
}
